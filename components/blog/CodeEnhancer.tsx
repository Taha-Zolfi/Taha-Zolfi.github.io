"use client";

import { useEffect } from "react";

/**
 * Adds a copy button to every code block after hydration.
 *
 * One delegated mount instead of a client component per block — the
 * article stays a server component and ships no extra markup.
 */
export function CodeEnhancer() {
  useEffect(() => {
    const blocks = Array.from(document.querySelectorAll<HTMLElement>(".code-block"));
    const cleanups: (() => void)[] = [];

    for (const block of blocks) {
      const pre = block.querySelector("pre");
      const head = block.querySelector(".code-head");
      if (!pre || !head || head.querySelector(".code-copy")) continue;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-copy";
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy code to clipboard");

      const onClick = async () => {
        try {
          await navigator.clipboard.writeText(pre.innerText);
          button.textContent = "Copied";
        } catch {
          button.textContent = "Failed";
        }
        window.setTimeout(() => {
          button.textContent = "Copy";
        }, 1600);
      };

      button.addEventListener("click", onClick);
      head.appendChild(button);
      cleanups.push(() => button.removeEventListener("click", onClick));
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
