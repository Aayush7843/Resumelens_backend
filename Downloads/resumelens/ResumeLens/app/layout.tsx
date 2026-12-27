import type { Metadata } from "next";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/instrument-sans/700.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import { AmbientBackground } from "@/components/AmbientBackground";
import { WorkspaceProvider } from "@/hooks/useWorkspace";
import "./globals.css";

export const metadata: Metadata = {
  title: "ResumeLens — AI Resume Analyzer & ATS Readiness Workspace",
  description:
    "Structured resume evaluation, ATS compatibility checks, skill gap detection, job description matching, and shareable resume previews.",
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var raw = window.localStorage.getItem("ara_user_settings_v1");
    var theme = "light";
    var palette = "indigo";
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && (parsed.theme === "light" || parsed.theme === "dark" || parsed.theme === "system")) {
        theme = parsed.theme;
        if (["indigo","sage","ocean"].includes(parsed.colorPalette)) palette = parsed.colorPalette;
      }
    }
    var isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.dataset.palette = palette;
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen text-ink antialiased">
        <AmbientBackground />
        <WorkspaceProvider>{children}</WorkspaceProvider>
      </body>
    </html>
  );
}
