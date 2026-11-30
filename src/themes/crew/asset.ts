/** A file in public/, with the site's base path in front (NEXT_PUBLIC_BASE_PATH, empty by default). */
export const BASE = "https://smartduke.studio/demo/crew";
export const asset = (path: string) => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) return path;
  return BASE && path.startsWith(`${BASE}/`) ? path : `${BASE}/${path.replace(/^\//, "")}`;
};
