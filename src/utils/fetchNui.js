/**
 * Chamada NUI via fetch. Resolve o resource automaticamente
 * (`GetParentResourceName`) quando não informado.
 * @param {string} method
 * @param {any} [data]
 * @param {string} [resource]
 */
export async function fetchNui(method, data, resource) {
  const res =
    resource ??
    (typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback");
  const response = await fetch(`https://${res}/${String(method)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data ?? {}),
  });
  if (!response.ok)
    throw new Error(`HTTP error on ${String(method)}: ${response.status}`);
  return await response.json();
}
