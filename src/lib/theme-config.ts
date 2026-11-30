export type FrontendTheme = "vscode" | "dimension" | "lume" | "solace" | "crew";

export const FRONTEND_THEMES: FrontendTheme[] = [
  "vscode",
  "dimension",
  "lume",
  "solace",
  "crew",
];

export const THEME_COOKIE_NAME = "jh_portfolio_theme";

export interface ThemeMeta {
  id: FrontendTheme;
  name: string;
  tagline: string;
  description: string;
  badge: string;
  colors: [string, string, string];
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: "crew",
    name: "Blueprint Canvas",
    tagline: "Live Agent Design Tool",
    description:
      "Monochrome Figma-style workspace built live by 24 autonomous agent cursors.",
    badge: "Design Tool",
    colors: ["#050505", "#8b8b88", "#f4f4f2"],
  },
  {
    id: "vscode",
    name: "Developer IDE",
    tagline: "VS Code Workspace",
    description:
      "Interactive code editor experience with file explorer, tabs, and terminal.",
    badge: "Code Editor",
    colors: ["#1e1e1e", "#007acc", "#d4d4d4"],
  },
  {
    id: "dimension",
    name: "Molten Dimension",
    tagline: "Kinetic 3D Showcase",
    description:
      "High-contrast dark stage with molten orange accents and immersive motion.",
    badge: "3D Kinetic",
    colors: ["#08090c", "#ff5a1f", "#f2f1ed"],
  },
  {
    id: "lume",
    name: "Noir Atelier",
    tagline: "Luxury Glass & Light",
    description:
      "Cinematic obsidian glass aesthetic with warm gold and violet luminescence.",
    badge: "Luxury Dark",
    colors: ["#0c0a08", "#c4b5fd", "#d8b25c"],
  },
  {
    id: "solace",
    name: "Editorial Journal",
    tagline: "Warm Paper & Serif",
    description:
      "Calm daylight magazine layout crafted on warm ivory paper with emerald ink.",
    badge: "Light Editorial",
    colors: ["#faf9f4", "#0e6e54", "#1c1b17"],
  },
];

export function isValidTheme(value: unknown): value is FrontendTheme {
  return (
    typeof value === "string" &&
    FRONTEND_THEMES.includes(value as FrontendTheme)
  );
}
