import { cache } from "react";
import { cookies } from "next/headers";
import { createAnonClient } from "@/lib/supabase/server";
import {
  FRONTEND_THEMES,
  THEME_COOKIE_NAME,
  THEME_OPTIONS,
  isValidTheme,
  type FrontendTheme,
  type ThemeMeta,
} from "./theme-config";

export {
  FRONTEND_THEMES,
  THEME_COOKIE_NAME,
  THEME_OPTIONS,
  isValidTheme,
  type FrontendTheme,
  type ThemeMeta,
};

export const getDefaultSiteTheme = cache(async (): Promise<FrontendTheme> => {
  const supabase = createAnonClient();
  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "frontend_theme")
    .maybeSingle();

  return isValidTheme(data?.value) ? data.value : "vscode";
});

export const getActiveTheme = cache(async (): Promise<FrontendTheme> => {
  try {
    const cookieStore = await cookies();
    const override = cookieStore.get(THEME_COOKIE_NAME)?.value;
    if (isValidTheme(override)) {
      return override;
    }
  } catch {
    // Fallback when cookies() is called outside a request context (e.g. build time)
  }

  return getDefaultSiteTheme();
});
