// Design tokens. Colours come from the sunflower painting on the site
// (public/sunflowers.jpg): night-navy ink on a white page, with the
// painting's ochre gold as the single accent for arrows and the active tab.
// The ochre is darker than the painted petals so it stays visible on white.

export const palette = {
  bg: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceAlt: "#F8F9FB",
  border: "#E3E6EE",
  text: "#141B33",
  body: "#2A3150",
  muted: "#6B7088",
  accent: "#A0731B",
  gold: "#C69931",
  goldWash: "#F5E7B8",
  navy: "#1D2C4C",
  highlight: "#3C4A6B",
};

export const fonts = {
  // Headings share the body serif: one serif and one mono across the site.
  display: "'Source Serif 4', Georgia, 'Times New Roman', serif",
  body: "'Source Serif 4', Georgia, 'Times New Roman', serif",
  mono: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
};

export const layout = {
  readingMaxWidth: "780px",
  pagePadding: "0 28px",
};
