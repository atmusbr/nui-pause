/**
 * Converte segundos numa string compacta de duração: dias/horas/minutos, ou
 * segundos quando abaixo de 1 minuto. Ex.: "02d 05h 30m" / "45s".
 * @param {number} seconds
 */
export function formatDuration(seconds) {
  const parts = [
    Math.floor(seconds / 86400),
    Math.floor((seconds % 86400) / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ];
  return `${parts[0] > 0 ? `${String(parts[0]).padStart(2, "0")}d ` : ""}${parts[1] > 0 ? `${String(parts[1]).padStart(2, "0")}h ` : ""}${parts[2] > 0 ? `${String(parts[2]).padStart(2, "0")}m` : ""}${parts[0] <= 0 && parts[1] <= 0 && parts[2] <= 0 ? `${String(parts[3]).padStart(2, "0")}s` : ""}`;
}
