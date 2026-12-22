import { useEffect } from "react";

import { A11Y_TOGGLES, FONT_SIZES } from "@/lib/core/accessibility";
import { AppConst } from "@/lib/core/types/types";

const DEFAULT_SIZE = 100;
const sizeClass = (size: number) => `font-size-${size}`;

const A11Y_CLASSES: string[] = [
  ...A11Y_TOGGLES.map(({ htmlClass }) => htmlClass),
  ...FONT_SIZES.map(sizeClass),
];

const html = () => document.documentElement;
const currentSize = () =>
  FONT_SIZES.find((size) => html().classList.contains(sizeClass(size))) ??
  DEFAULT_SIZE;

const save = () => {
  const on = A11Y_CLASSES.filter((name) => html().classList.contains(name));
  try {
    localStorage.setItem(AppConst.A11Y_KEY, JSON.stringify(on));
  } catch {
    // Storage is blocked: the settings apply, but are not remembered.
  }
};

/** Shows the classes on <html> in the panel: pressed tiles, the size, the limits and the "changed" dot. */
const syncPanel = () => {
  const size = currentSize();
  const index = FONT_SIZES.indexOf(size);
  const changed = A11Y_CLASSES.some(
    (name) =>
      name !== sizeClass(DEFAULT_SIZE) && html().classList.contains(name),
  );

  for (const tile of document.querySelectorAll("[data-a11y-toggle]")) {
    const name = tile.getAttribute("data-a11y-toggle") ?? "";
    tile.setAttribute("aria-pressed", String(html().classList.contains(name)));
  }
  for (const label of document.querySelectorAll("[data-a11y-size-value]")) {
    label.textContent = `${size}%`;
  }
  const limits: [string, boolean][] = [
    ["[data-a11y-size='-1']", index <= 0],
    ["[data-a11y-size='1']", index >= FONT_SIZES.length - 1],
    ["[data-a11y-reset]", !changed],
  ];
  for (const [selector, off] of limits) {
    // aria-disabled, not disabled: a focused button that hits the limit keeps the keyboard focus.
    document
      .querySelector(selector)
      ?.setAttribute("aria-disabled", String(off));
  }
  document
    .querySelector("[data-a11y-dot]")
    ?.toggleAttribute("hidden", !changed);
};

/**
 * Makes the server-rendered accessibility panel work: opening and closing it, and every setting.
 * The settings are classes on <html>; head.tsx restores them before the first paint.
 */
export default function useAccessibility() {
  useEffect(() => {
    const root = document.getElementById("accessibility");
    const panel = document.getElementById("accessibility-panel");
    const opener = root?.querySelector<HTMLElement>("[data-a11y-open]");
    if (!root || !panel || !opener) return;

    const setOpen = (open: boolean) => {
      panel.hidden = !open;
      opener.setAttribute("aria-expanded", String(open));
    };

    const onClick = ({ target }: MouseEvent) => {
      if (!(target instanceof Element)) return;
      if (!root.contains(target)) return setOpen(false);

      const button = target.closest("button");
      if (!button || button.getAttribute("aria-disabled") === "true") return;

      if (button.hasAttribute("data-a11y-open"))
        return setOpen(panel.hasAttribute("hidden"));
      if (button.hasAttribute("data-a11y-close")) {
        setOpen(false);
        return opener.focus();
      }

      const toggle = button.getAttribute("data-a11y-toggle");
      const step = Number(button.getAttribute("data-a11y-size"));
      if (toggle) {
        html().classList.toggle(toggle);
      } else if (step) {
        const next = FONT_SIZES[FONT_SIZES.indexOf(currentSize()) + step];
        if (!next) return;
        html().classList.remove(...FONT_SIZES.map(sizeClass));
        if (next !== DEFAULT_SIZE) html().classList.add(sizeClass(next));
      } else if (button.hasAttribute("data-a11y-reset")) {
        html().classList.remove(...A11Y_CLASSES);
      } else {
        return;
      }
      save();
      syncPanel();
    };

    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key !== "Escape" || panel.hidden) return;
      setOpen(false);
      opener.focus();
    };

    syncPanel();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);
}
