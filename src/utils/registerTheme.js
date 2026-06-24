import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import useColors from "@utils/useColors";
const { hexToRgb, rgbToHsl, hslToRgb, darkenColor } = useColors;

/**
 * Busca o tema no server (`vrp`) e aplica as CSS vars + variáveis do store
 * `theme`. Deriva `--from`/`--to` a partir do tom da cor principal, escreve
 * `--<key>` (rgb), `--<key>Hover` (escurecido 20%) e marca grayscale.
 * @param {Record<string, any>} config
 */
export async function registerTheme(config) {
  let data = await fetchNui("Theme", {}, "vrp");
  if (!data)
    data = {
      main: "#5865f2",
      mainText: "#ffffff",
      ...Object.fromEntries(
        Object.entries(config).map(([key, entry]) => [key, entry.default]),
      ),
    };

  const toHsl = rgbToHsl(31, 6, 3);
  const fromHsl = rgbToHsl(18, 4, 2);
  const resource =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";

  const dig = (obj, path) =>
    path.reduce(
      (acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined),
      obj,
    );

  for (const key in config) {
    const entry = config[key];
    if (!entry) continue;

    const path = key.split("-");
    let value = dig(data, path);

    if (entry.rgb && path[0] && data.scripts?.[resource]?.[path[0]]) {
      const override = dig(data.scripts[resource], path);
      if (typeof override === "string") value = override;
    }

    if (value === null || value === undefined || value === "")
      value = entry.default;

    if (entry.variable) theme.value[entry.variable] = value;

    if (typeof value === "string") {
      const rgb = hexToRgb(value);
      if (!rgb) continue;
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

      if (entry.rgb)
        document.documentElement.style.setProperty(
          `--${key}`,
          `${rgb.r} ${rgb.g} ${rgb.b}`,
        );

      if (entry.fromTo) {
        const from = hslToRgb(
          hsl.h,
          hsl.s === 0 ? hsl.s : fromHsl.s,
          fromHsl.l,
        );
        const to = hslToRgb(hsl.h, hsl.s === 0 ? hsl.s : toHsl.s, toHsl.l);
        document.documentElement.style.setProperty(
          "--from",
          `${from.r} ${from.g} ${from.b}`,
        );
        document.documentElement.style.setProperty(
          "--to",
          `${to.r} ${to.g} ${to.b}`,
        );
      }

      if (entry.grayscaleCheck && hsl.s === 0) theme.value.grayscale = true;

      if (entry.hover) {
        const hover = darkenColor(rgb.r, rgb.g, rgb.b, 20);
        if (hover)
          document.documentElement.style.setProperty(
            `--${key}Hover`,
            `${hover.r} ${hover.g} ${hover.b}`,
          );
      }
    }
  }
}
