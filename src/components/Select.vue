<script setup>
import {
  ref,
  computed,
  watch,
  inject,
  nextTick,
  onMounted,
  onBeforeUnmount,
  useTemplateRef,
} from "vue";
import { useWindowSize, useElementBounding } from "@vueuse/core";
import { theme } from "@stores/theme";
import Spinner from "@icons/Spinner.vue";
import Selector from "@icons/Selector.vue";

const props = defineProps({
  disabled: { type: Boolean, default: false },
  options: { default: () => [] },
  placeholder: { default: "Selecione uma opção" },
  searchPlaceholder: {},
  params: { default: () => [] },
  hideSearch: { type: Boolean },
  modelValue: {},
  sort: { type: Function, default: (a, b) => a.Label.localeCompare(b.Label) },
  required: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const inputSearch = useTemplateRef("inputSearch");
const selectRef = useTemplateRef("selectRef");
const dropdownRef = useTemplateRef("dropdownRef");

const loadingState = ref(false);
const local = ref(props.options || []);
const query = ref("");
const selected = ref(null);
const open = ref(false);
const dialogIgnore = inject("dialogIgnore", []);
const dropdownStyle = ref({});

const setSelected = (value) => {
  if (value === undefined) {
    selected.value = null;
    return;
  }
  const found = local.value.find((o) => o.Value === value);
  selected.value = found || null;
};

watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) setSelected(value);
  },
  { immediate: true },
);
watch(
  () => props.options,
  (value) => {
    local.value = [...value];
  },
);

const isSelected = (option) =>
  selected.value && selected.value.Value == option.Value;
const filtered = computed(() =>
  local.value.filter((o) => o.Label.toLowerCase().includes(query.value)),
);

// Cópia ordenada — não muta `local`/`filtered` nem re-ordena a cada render.
const sortedOptions = computed(() =>
  [...(props.options ? filtered.value : local.value)].sort(props.sort),
);

const { width, height } = useWindowSize();
const { top, bottom, left, width: refWidth } = useElementBounding(selectRef);

const updatePosition = () => {
  if (selectRef.value) {
    const rect = selectRef.value.getBoundingClientRect();
    dropdownStyle.value = {
      top: `${rect.bottom}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
    };
  }
};

const toggle = async (event) => {
  if (
    !props.disabled &&
    event.currentTarget instanceof HTMLElement &&
    event.currentTarget.id != "remove-item"
  ) {
    open.value = !open.value;
    if (open.value) {
      await nextTick();
      updatePosition();
    }
  }
};

const onOutside = (event) => {
  if (
    event.target instanceof Node &&
    selectRef.value &&
    dropdownRef.value &&
    !selectRef.value.contains(event.target) &&
    !dropdownRef.value.contains(event.target)
  )
    open.value = false;
};

const select = (option) => {
  selected.value = option;
  open.value = false;
  emit("update:modelValue", option.Value);
};

onMounted(() => {
  if (props.modelValue !== undefined) setSelected(props.modelValue);
  document.addEventListener("mousedown", onOutside);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onOutside);
  const el = dropdownRef.value;
  if (el) {
    const idx = dialogIgnore.indexOf(el);
    if (idx !== -1) dialogIgnore.splice(idx, 1);
  }
});

watch([width, height, top, bottom, left, refWidth], () => {
  if (open.value) updatePosition();
});
watch(open, async (value) => {
  await nextTick();
  const el = dropdownRef.value;
  if (el) {
    if (value) {
      dialogIgnore.push(el);
      updatePosition();
      if (!props.hideSearch && inputSearch.value) inputSearch.value.focus();
    } else {
      const idx = dialogIgnore.indexOf(el);
      if (idx !== -1) dialogIgnore.splice(idx, 1);
    }
    query.value = "";
  }
});
</script>

<template>
  <div ref="selectRef" class="w-full relative">
    <div
      :class="[
        'relative z-0 w-full ring-1 ring-white/5 rounded-sm pl-3 h-12 transition-colors flex items-center',
        [
          open ? 'bg-white/10' : 'bg-white/[0.025]',
          disabled ? '' : 'cursor-pointer',
        ],
      ]"
      @click="toggle"
    >
      <div
        :class="[
          'w-full pr-10 rounded truncate',
          {
            'text-white/50':
              !selected || Array.isArray(selected) || !selected.Label,
          },
        ]"
      >
        {{
          selected && !Array.isArray(selected) && selected.Label
            ? selected.Label
            : placeholder
        }}
      </div>
      <div class="absolute inset-y-0 right-0 flex items-center pl-2 pr-4">
        <Selector class="size-4 text-white/50" aria-hidden="true" />
      </div>
    </div>
    <Transition name="fade-down" mode="out-in">
      <Teleport v-if="open" to="body">
        <div
          :style="dropdownStyle"
          class="absolute z-[9999] bg-from ring-1 p-2 ring-white/5 border-l-2 border-main/60 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 space-y-1 animate-fade-in rounded-sm mt-2 flex flex-col items-stretch max-h-64"
          ref="dropdownRef"
        >
          <div v-if="(!hideSearch && filtered.length > 7) || query">
            <input
              ref="inputSearch"
              type="text"
              class="relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded py-1.5 px-3 placeholder:text-white/50"
              :placeholder="searchPlaceholder"
              v-model="query"
            />
          </div>
          <div
            v-if="loadingState"
            class="w-full h-24 flex items-center justify-center text-center gap-4 text-white/50"
          >
            <Spinner class="w-6 h-6 min-w-6" />
            <p>Buscando</p>
          </div>
          <div
            v-else-if="query && (options ? filtered : local).length <= 0"
            class="w-full h-24 flex items-center justify-center text-center text-white/50"
          >
            Nada encontrado
          </div>
          <div
            v-else
            class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-0.5"
          >
            <div
              v-for="(option, index) in sortedOptions"
              :key="index"
              @click="select(option)"
              :class="[
                'relative z-10 rounded py-1.5 px-3 cursor-pointer ring-1 transition truncate',
                isSelected(option)
                  ? theme.grayscale
                    ? 'bg-white text-from ring-white'
                    : 'bg-main ring-main text-mainText'
                  : theme.grayscale
                    ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                    : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
              ]"
            >
              {{ option.Label }}
            </div>
          </div>
        </div>
      </Teleport>
    </Transition>
  </div>
</template>
