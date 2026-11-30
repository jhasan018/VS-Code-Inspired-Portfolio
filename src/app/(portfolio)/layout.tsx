import VSCodeLayout from "@/components/vscode/VSCodeLayout";
import DimensionShell from "@/themes/dimension/DimensionShell";
import LumeShell from "@/themes/lume/LumeShell";
import SolaceShell from "@/themes/solace/SolaceShell";
import CrewShell from "@/themes/crew/CrewShell";
import FloatingThemeSwitcher from "@/components/ui/FloatingThemeSwitcher";
import { getActiveTheme } from "@/lib/theme";

export default async function PortfolioLayout({ children }: { children: React.ReactNode }) {
  const theme = await getActiveTheme();

  const shell =
    theme === "dimension" ? (
      <DimensionShell>{children}</DimensionShell>
    ) : theme === "lume" ? (
      <LumeShell>{children}</LumeShell>
    ) : theme === "solace" ? (
      <SolaceShell>{children}</SolaceShell>
    ) : theme === "crew" ? (
      <CrewShell>{children}</CrewShell>
    ) : (
      <VSCodeLayout>{children}</VSCodeLayout>
    );

  return (
    <>
      {shell}
      <FloatingThemeSwitcher activeTheme={theme} />
    </>
  );
}
