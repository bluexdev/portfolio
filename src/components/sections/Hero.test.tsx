// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

vi.mock("../fx/GoButton", () => ({
  default: ({ children, section }: React.PropsWithChildren<{ section: string }>) => (
    <button type="button" data-section={section}>{children}</button>
  ),
}));
vi.mock("../fx/Scramble", () => ({
  default: ({ text }: { text: string }) => text,
}));

describe("Hero service positioning", () => {
  const containers: HTMLDivElement[] = [];

  afterEach(() => {
    containers.splice(0).forEach((container) => container.remove());
  });

  it.each([
    ["es", "SERVICIOS", "Lima, Perú", "trabajo remoto"],
    ["en", "SERVICES", "Lima, Peru", "remote work"],
  ] as const)("keeps the H1 and exposes crawlable %s service positioning", async (locale, serviceName, location, remote) => {
    const [{ getDict }, { default: Hero }] = await Promise.all([
      import("../../lib/i18n"),
      import("./Hero"),
    ]);
    const container = document.createElement("div");
    containers.push(container);
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(<Hero dict={getDict(locale)} />));

    expect(container.querySelector("h1")?.textContent).toBe("CARLXSDEV_");
    const positioning = container.querySelector("p");
    expect(positioning?.textContent).toContain(location);
    expect(positioning?.textContent).toContain(remote);
    expect(container.querySelector(`button[data-section='${serviceName}']`)).not.toBeNull();

    act(() => root.unmount());
  });
});
