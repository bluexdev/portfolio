"use client";

import { useLayoutEffect } from "react";

export default function DocumentLanguage({ language }: { language: string }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousLanguage = root.lang;
    root.lang = language;

    return () => {
      root.lang = previousLanguage;
    };
  }, [language]);

  return null;
}
