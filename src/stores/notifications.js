import { reactive } from "vue";

const state = reactive({ id: 0, toasts: [] });

export const toasts = state.toasts;

/**
 * Enfileira um toast. Tipos: "amarelo" | "verde" | "vermelho" (padrão amarelo).
 * @param {{type?:string,title?:string,text?:string,timeout?:number}} payload
 */
export function notify({ type, title, text, timeout }) {
  let resolved = "amarelo";
  if (["amarelo", "verde", "vermelho"].includes(type)) resolved = type;
  const item = {
    type: resolved,
    title,
    text,
    timeout: (timeout ?? 5000) + 50,
    id: state.id++,
  };
  state.toasts.push(item);
  setTimeout(() => {
    const i = state.toasts.indexOf(item);
    if (i > -1) state.toasts.splice(i, 1);
  }, timeout ?? 5000);
}
