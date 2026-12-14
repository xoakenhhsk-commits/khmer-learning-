"use client";
import { useEffect } from "react";
import { useStore } from "@/store/useStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, uiFont, fontScale } = useStore();

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0C1722" : "#F3F8F6");
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("font-mode-jakarta", "font-mode-be-vietnam", "font-mode-itim", "font-mode-nunito");
    root.classList.add(`font-mode-${uiFont || "be-vietnam"}`);
  }, [uiFont]);

  useEffect(() => {
    window.document.documentElement.style.fontSize = `${fontScale || 100}%`;
  }, [fontScale]);

  return <>{children}</>;
}
