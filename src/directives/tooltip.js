import { nextTick } from "vue";

const position = (el, tooltip) => {
  const rect = el.getBoundingClientRect();
  const box = tooltip.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - box.width / 2;
  let top = rect.top - box.height - 8;
  if (left < 8) left = 8;
  if (left + box.width > window.innerWidth - 8)
    left = window.innerWidth - box.width - 8;
  if (top < 8) top = rect.bottom + 8;
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
};

const show = async (el) => {
  if (!el._tooltipInstance) return;
  const { tooltip } = el._tooltipInstance;
  tooltip.style.opacity = "1";
  await nextTick();
  position(el, tooltip);
};

const hide = (el) => {
  if (!el._tooltipInstance) return;
  const { tooltip, timeoutId } = el._tooltipInstance;
  if (timeoutId) {
    clearTimeout(timeoutId);
    el._tooltipInstance.timeoutId = null;
  }
  tooltip.style.opacity = "0";
};

const createTooltip = (text) => {
  const el = document.createElement("div");
  el.className =
    "fixed z-[9999] px-3 py-1 text-sm text-white bg-from/90 ring-1 ring-white/10 rounded-md whitespace-nowrap pointer-events-none opacity-0 transition-opacity duration-200";
  el.textContent = text;
  document.body.appendChild(el);
  return el;
};

export const tooltip = {
  mounted(el, binding) {
    const options =
      typeof binding.value === "string"
        ? { text: binding.value, delay: 50 }
        : { delay: 50, ...binding.value };
    if (!options.text) return;

    const tooltipEl = createTooltip(options.text);

    const onEnter = () => {
      if (el._tooltipInstance?.timeoutId)
        clearTimeout(el._tooltipInstance.timeoutId);
      el._tooltipInstance.timeoutId = window.setTimeout(() => {
        show(el);
      }, options.delay);
    };
    const onLeave = () => hide(el);

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);

    el._tooltipInstance = {
      tooltip: tooltipEl,
      timeoutId: null,
      cleanup: () => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
        if (tooltipEl.parentNode) document.body.removeChild(tooltipEl);
        if (el._tooltipInstance?.timeoutId)
          clearTimeout(el._tooltipInstance.timeoutId);
      },
    };
  },
  updated(el, binding) {
    if (!el._tooltipInstance) return;
    const options =
      typeof binding.value === "string"
        ? { text: binding.value }
        : { ...binding.value };
    el._tooltipInstance.tooltip.textContent = options.text;
  },
  unmounted(el) {
    if (el._tooltipInstance) {
      el._tooltipInstance.cleanup();
      delete el._tooltipInstance;
    }
  },
};
