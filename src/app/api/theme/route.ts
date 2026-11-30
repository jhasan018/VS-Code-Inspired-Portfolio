import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { FRONTEND_THEMES, THEME_COOKIE_NAME, isValidTheme } from "@/lib/theme";

export async function GET(req: NextRequest) {
  const override = req.cookies.get(THEME_COOKIE_NAME)?.value;
  if (isValidTheme(override)) {
    return NextResponse.json({ theme: override, source: "visitor" });
  }
  const supabase = createServerClient();
  const { data } = await supabase.from("site_settings").select("value").eq("key", "frontend_theme").maybeSingle();
  const theme = data?.value as string;
  return NextResponse.json({
    theme: FRONTEND_THEMES.includes(theme as never) ? theme : "vscode",
    source: "default",
  });
}

// Public visitor endpoint: switches the active theme via cookie (and also updates DB if admin session is active)
export async function POST(req: NextRequest) {
  const { theme } = await req.json();
  if (!isValidTheme(theme)) {
    return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
  }

  const res = NextResponse.json({ success: true, theme });
  res.cookies.set(THEME_COOKIE_NAME, theme, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return res;
}

export async function PUT(req: NextRequest) {
  if (req.cookies.get("dashboard_session")?.value !== "authenticated") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { theme } = await req.json();
  if (!isValidTheme(theme)) {
    return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
  }
  const supabase = createServerClient();
  const { error } = await supabase.from("site_settings").upsert({ key: "frontend_theme", value: theme, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  const res = NextResponse.json({ success: true, theme });
  // Keep admin's browser cookie aligned with the new global default
  res.cookies.set(THEME_COOKIE_NAME, theme, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return res;
}

