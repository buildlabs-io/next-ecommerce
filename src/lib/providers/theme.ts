import { useEffect, useSyncExternalStore } from "react";

import { AppConst } from "@/lib/core/types/types";

export type Theme = "dark" | "light";

const html = () => document.documentElement;
const currentTheme = (): Theme =>
  html().dataset.theme === "dark" ? "dark" : "light";

const applyTheme = (theme: Theme) => {
  html().dataset.theme = theme;
};

const toggleTheme = () => {
  const next = currentTheme() === "dark" ? "light" : "dark";

  applyTheme(next);
  try {
    localStorage.setItem(AppConst.THEME_KEY, next);
  } catch {
    // Storage is blocked: the theme changes, but is not remembered.
  }
};

const onThemeChange = (callback: () => void) => {
  const observer = new MutationObserver(callback);
  observer.observe(html(), { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};

/** The current theme, for code that has to pass it on (such as the toast colors). */
export const useCurrentTheme = () =>
  useSyncExternalStore(onThemeChange, currentTheme, () => "light" as Theme);

/** Makes every `[data-theme-toggle]` button switch between light and dark, and follows a switch made in another tab. */
export default function useThemeToggle() {
  useEffect(() => {
    const onClick = ({ target }: MouseEvent) => {
      if (target instanceof Element && target.closest("[data-theme-toggle]"))
        toggleTheme();
    };
    const onStorage = ({ key, newValue }: StorageEvent) => {
      if (key === AppConst.THEME_KEY)
        applyTheme(newValue === "dark" ? "dark" : "light");
    };

    document.addEventListener("click", onClick);
    window.addEventListener("storage", onStorage);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
}
