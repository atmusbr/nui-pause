/**
 * Formata um timestamp (segundos) ou Date em "dd/mm/yyyy hh:mm:ss".
 * @param {number|Date} value
 */
export function formatDate(value) {
  if (!value) return "";
  let date;
  if (typeof value === "number") date = new Date(1000 * value);
  else if (value instanceof Date) date = value;
  else throw new Error("O argumento deve ser um timestamp ou um objeto Date.");

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${String(date.getDate()).padStart(2, "0")}/${month}/${year} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
}
