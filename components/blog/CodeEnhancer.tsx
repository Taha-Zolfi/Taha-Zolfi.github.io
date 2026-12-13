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
    const fa = document.documentElement.lang === "fa";
    const blocks = Array.from(document.querySelectorAll<HTMLElement>(".code-block"));
    const cleanups: (() => void)[] = [];

    for (const block of blocks) {
      const pre = block.querySelector("pre");
      const head = block.querySelector(".code-head");
      if (!pre || !head || head.querySelector(".code-copy")) continue;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-copy";
      button.textContent = fa ? "کپی" : "Copy";
      button.setAttribute("aria-label", fa ? "کپی کد" : "Copy code to clipboard");

      const onClick = async () => {
        try {
          await navigator.clipboard.writeText(pre.innerText);
          button.textContent = fa ? "کپی شد" : "Copied";
        } catch {
          button.textContent = fa ? "خطا" : "Failed";
        }
        window.setTimeout(() => {
          button.textContent = fa ? "کپی" : "Copy";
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
