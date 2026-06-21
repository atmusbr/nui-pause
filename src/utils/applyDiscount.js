/**
 * Aplica desconto multiplicativo (0–1) sobre o preço; retorna o preço original
 * quando o desconto está fora do intervalo.
 * @param {number} price
 * @param {number} discount
 */
export function applyDiscount(price, discount) {
  return typeof discount === "number" && discount >= 0 && discount <= 1
    ? price * discount
    : price;
}
