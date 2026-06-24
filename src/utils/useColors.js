function hexToRgb(hex) {
  hex = hex.replace("#", "");
  if (hex.length === 3)
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  if (hex.length !== 6) return null;
  const match = hex.match(/([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})/i);
  if (!match) return null;
  const [, r, g, b] = match;
  return { r: parseInt(r, 16), g: parseInt(g, 16), b: parseInt(b, 16) };
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    h =
      max === r
        ? ((g - b) / delta) % 6
        : max === g
          ? (b - r) / delta + 2
          : (r - g) / delta + 4;
    h = Math.round((60 * h + 360) % 360);
  }
  const l = (max + min) / 2;
  return {
    h,
    s: +(100 * (delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1)))).toFixed(
      1,
    ),
    l: +(100 * l).toFixed(1),
  };
}

function hslToRgb(h, s, l) {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return {
    r: Math.round(255 * (r + m)),
    g: Math.round(255 * (g + m)),
    b: Math.round(255 * (b + m)),
  };
}

function darkenColor(r, g, b, percent) {
  const factor = 1 - percent / 100;
  const darken = (value) =>
    Math.max(0, Math.min(255, Math.floor(value * factor)));
  return { r: darken(r), g: darken(g), b: darken(b) };
}

export default { hexToRgb, rgbToHsl, hslToRgb, darkenColor };
