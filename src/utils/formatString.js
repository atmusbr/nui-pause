/**
 * Monta `{ Value, Label }` a partir de templates com placeholders `{{Chave}}`.
 * Quando `isArray` é verdadeiro, mapeia cada item de `data` produzindo a lista.
 * O `Value` é convertido para número quando o resultado é puramente numérico.
 * @param {any} data
 * @param {string} valueTemplate
 * @param {string} labelTemplate
 * @param {boolean} [isArray]
 */
export function formatString(
  data,
  valueTemplate,
  labelTemplate,
  isArray = false,
) {
  const resolve = (template, item, numeric = false) => {
    const result = template.replace(
      /{{(.*?)}}/g,
      (_, key) => item[key.trim()] || "",
    );
    const isNumeric = /^\d+$/.test(result);
    const out = isNumeric ? parseInt(result, 10) : result;
    return numeric && isNumeric ? out : result;
  };

  if (isArray) {
    const list = [];
    for (const item of data)
      list.push({
        Value: resolve(valueTemplate, item, true),
        Label: resolve(labelTemplate, item),
      });
    return list;
  }
  return {
    Value: resolve(valueTemplate, data, true),
    Label: resolve(labelTemplate, data),
  };
}
