import { describe, expect, mock, test } from "bun:test";
import React from "react";

// `next/font` is transformed by Next.js at build time. The lightweight stub
// lets this contract test inspect RootLayout directly in Bun.
mock.module("next/font/google", () => ({
  Hanken_Grotesk: () => ({ variable: "--font-hanken" }),
  JetBrains_Mono: () => ({ variable: "--font-jetbrains" }),
  Space_Grotesk: () => ({ variable: "--font-space" }),
}));

const [{ default: RootLayout }, { default: RootRedirectPage }, i18n] =
  await Promise.all([
    import("../src/app/layout.tsx"),
    import("../src/app/page.tsx"),
    import("../src/lib/i18n.ts"),
  ]);

function withBrowserLocale({ saved = null, language }, assertion) {
  const storageDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage"
  );
  const languageDescriptor = Object.getOwnPropertyDescriptor(
    globalThis.navigator,
    "language"
  );

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => saved },
  });
  Object.defineProperty(globalThis.navigator, "language", {
    configurable: true,
    value: language,
  });

  try {
    assertion();
  } finally {
    if (storageDescriptor) {
      Object.defineProperty(globalThis, "localStorage", storageDescriptor);
    } else {
      delete globalThis.localStorage;
    }

    if (languageDescriptor) {
      Object.defineProperty(
        globalThis.navigator,
        "language",
        languageDescriptor
      );
    } else {
      delete globalThis.navigator.language;
    }
  }
}

function treeContains(root, target) {
  if (root === target) return true;
  if (Array.isArray(root)) return root.some((node) => treeContains(node, target));
  if (!React.isValidElement(root)) return false;
  return treeContains(root.props.children, target);
}

describe("initial locale", () => {
  test("selects Portuguese on a first visit from a pt-BR browser", () => {
    withBrowserLocale({ language: "pt-BR" }, () => {
      expect(i18n.pickInitialLocale()).toBe("pt");
    });
  });

  test("falls back to English for a non-Portuguese browser", () => {
    withBrowserLocale({ language: "en-US" }, () => {
      expect(i18n.pickInitialLocale()).toBe("en");
    });
  });

  test("keeps an explicit saved choice ahead of the browser language", () => {
    withBrowserLocale({ saved: "en", language: "pt-BR" }, () => {
      expect(i18n.pickInitialLocale()).toBe("en");
    });
  });

  test("mounts the root redirect inside the global layout", () => {
    const redirectPage = RootRedirectPage();
    const layout = RootLayout({ children: redirectPage });

    expect(treeContains(layout, redirectPage)).toBe(true);
  });
});
