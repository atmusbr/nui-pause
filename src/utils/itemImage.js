import isBrowser from "@utils/isBrowser";

/**
 * Caminho da imagem de um item do inventário (servido pelo resource `vrp`).
 * @param {string|number} index
 */
export function itemImage(index) {
  if (import.meta.env.DEV && isBrowser())
    return `https://atmusbr.github.io/inventory/${index}.webp`;
  return `nui://vrp/config/inventory/${index}.webp`;
}
