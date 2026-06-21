import { onMounted, onBeforeUnmount } from "vue";

const keydownHandlers = new Map();
const keyupHandlers = new Map();
let keydownCount = 0;
let keyupCount = 0;

function onKeydown(event) {
  const set = keydownHandlers.get(event.key.toLowerCase());
  if (set) set.forEach((cb) => cb(event));
}

function onKeyup(event) {
  const set = keyupHandlers.get(event.key.toLowerCase());
  if (set) set.forEach((cb) => cb(event));
}

/**
 * Atalho global de teclado. Por padrão escuta `keydown`; passe `keyup=true`
 * para o evento de soltura. Auto-remove no unmount.
 * @param {string} key
 * @param {(event: KeyboardEvent) => void} callback
 * @param {boolean} [keyup]
 */
export function useKeyboard(key, callback, keyup = false) {
  const map = keyup ? keyupHandlers : keydownHandlers;
  const eventName = keyup ? "keyup" : "keydown";
  const handler = keyup ? onKeyup : onKeydown;
  let registered = false;

  onMounted(() => {
    if (!map.has(key.toLowerCase())) map.set(key.toLowerCase(), []);
    map.get(key.toLowerCase()).push(callback);
    registered = true;
    if (keyup) {
      keyupCount++;
      if (keyupCount === 1) window.addEventListener(eventName, handler);
    } else {
      keydownCount++;
      if (keydownCount === 1) window.addEventListener(eventName, handler);
    }
  });

  onBeforeUnmount(() => {
    if (!registered) return;
    const set = map.get(key.toLowerCase());
    if (!set) return;
    const idx = set.indexOf(callback);
    if (idx !== -1) set.splice(idx, 1);
    if (set.length === 0) map.delete(key.toLowerCase());
    if (keyup) {
      keyupCount--;
      if (keyupCount <= 0) {
        window.removeEventListener(eventName, handler);
        keyupCount = 0;
      }
    } else {
      keydownCount--;
      if (keydownCount <= 0) {
        window.removeEventListener(eventName, handler);
        keydownCount = 0;
      }
    }
    registered = false;
  });
}
