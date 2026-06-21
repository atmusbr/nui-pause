/**
 * Formatadores numéricos cacheados.
 *
 * Construir um `Intl.NumberFormat` é caro; criar um por chamada (como
 * `new Intl.NumberFormat("pt-BR").format(v)` espalhado nos componentes) pesa
 * em grids/listas que chamam `format()` em cada célula a cada render. Aqui a
 * instância é criada uma vez e reusada.
 */
const numberFormatter = new Intl.NumberFormat("pt-BR");
const weightFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 3,
});

/** Inteiro/decimal padrão pt-BR (ex.: 1.234). */
export const formatNumber = (value) => numberFormatter.format(value);

/** Peso com até 3 casas (ex.: 1,235). */
export const formatWeight = (value) => weightFormatter.format(value);
