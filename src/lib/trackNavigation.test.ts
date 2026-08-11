import { describe, expect, it } from "vitest";
import * as utilsModule from "./utils";

type ScrollState = {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
};

type WheelDecision = (input: {
  locked: boolean;
  deltaX: number;
  deltaY: number;
  scrollContainers: ScrollState[];
  ctrlKey?: boolean;
  metaKey?: boolean;
}) => boolean;

type TouchDecision = (input: {
  locked: boolean;
  axis: "x" | "y";
}) => "native" | "track" | "block";

type ResizeState = (input: {
  activeIndex: number;
  offsets: number[];
  max: number;
  target: number;
  current: number;
}) => { target: number; current: number; offset: number };

type WheelIntentState = {
  accumulated: number;
  lastEventAt: number;
  navigated: boolean;
};

type WheelIntentResult = WheelIntentState & { direction: -1 | 0 | 1 };

type WheelIntent = (input: {
  state: WheelIntentState;
  delta: number;
  now: number;
}) => WheelIntentResult;

type TouchEndSection = (input: {
  startIndex: number;
  deltaX: number;
  currentOffset: number;
  offsets: number[];
}) => number;

const navigationModule = utilsModule as unknown as {
  shouldRouteWheelToTrack?: WheelDecision;
  getTouchNavigationAction?: TouchDecision;
  getResizedTrackState?: ResizeState;
  getNearestSectionIndex?: (offset: number, offsets: number[]) => number;
  getWheelIntent?: WheelIntent;
  getTouchEndSectionIndex?: TouchEndSection;
  getDeepLinkSectionIndex?: (names: string[], hash: string) => number;
  normalizeWheelDelta?: (input: {
    delta: number;
    deltaMode: number;
    pageSize: number;
  }) => number;
};

describe("track navigation gestures", () => {
  it("resolves localized deep links after a client-side locale transition", () => {
    expect(navigationModule.getDeepLinkSectionIndex).toBeTypeOf("function");
    expect(
      navigationModule.getDeepLinkSectionIndex!(
        ["HOME", "PROFILE", "JOURNEY", "STACK", "SERVICES", "PROJECTS", "ARCADE", "CONTACT"],
        "#services"
      )
    ).toBe(4);
    expect(
      navigationModule.getDeepLinkSectionIndex!(
        ["INICIO", "PERFIL", "TRAYECTO", "STACK", "SERVICIOS", "PROYECTOS", "ARCADE", "CONTACTO"],
        "#servicios"
      )
    ).toBe(4);
  });

  const wheelCases: Array<{
    name: string;
    input: Parameters<WheelDecision>[0];
    expected: boolean;
  }> = [
    {
      name: "leaves downward wheel native when a vertical container has space",
      input: {
        locked: false,
        deltaX: 0,
        deltaY: 120,
        scrollContainers: [{ scrollTop: 100, scrollHeight: 1000, clientHeight: 400 }],
      },
      expected: false,
    },
    {
      name: "leaves upward wheel native when a vertical container has space",
      input: {
        locked: false,
        deltaX: 0,
        deltaY: -120,
        scrollContainers: [{ scrollTop: 100, scrollHeight: 1000, clientHeight: 400 }],
      },
      expected: false,
    },
    {
      name: "leaves downward wheel native at a vertical container's bottom limit",
      input: {
        locked: false,
        deltaX: 0,
        deltaY: 120,
        scrollContainers: [{ scrollTop: 600, scrollHeight: 1000, clientHeight: 400 }],
      },
      expected: false,
    },
    {
      name: "leaves upward wheel native at a vertical container's top limit",
      input: {
        locked: false,
        deltaX: 0,
        deltaY: -120,
        scrollContainers: [{ scrollTop: 0, scrollHeight: 1000, clientHeight: 400 }],
      },
      expected: false,
    },
    {
      name: "routes a predominantly horizontal wheel on non-scrollable background to the track",
      input: {
        locked: false,
        deltaX: 120,
        deltaY: 20,
        scrollContainers: [],
      },
      expected: true,
    },
    {
      name: "never routes wheel to the track while navigation is locked",
      input: {
        locked: true,
        deltaX: 120,
        deltaY: 20,
        scrollContainers: [],
      },
      expected: false,
    },
  ];

  for (const { name, input, expected } of wheelCases) {
    it(name, () => {
      expect(navigationModule.shouldRouteWheelToTrack).toBeTypeOf("function");
      expect(navigationModule.shouldRouteWheelToTrack!(input)).toBe(expected);
    });
  }

  it("keeps vertical touch native and blocks horizontal touch only while locked", () => {
    expect(navigationModule.getTouchNavigationAction).toBeTypeOf("function");
    expect(navigationModule.getTouchNavigationAction!({ locked: false, axis: "y" })).toBe(
      "native"
    );
    expect(navigationModule.getTouchNavigationAction!({ locked: false, axis: "x" })).toBe(
      "track"
    );
    expect(navigationModule.getTouchNavigationAction!({ locked: true, axis: "y" })).toBe(
      "native"
    );
    expect(navigationModule.getTouchNavigationAction!({ locked: true, axis: "x" })).toBe(
      "block"
    );
  });

  it("synchronizes target, current, and transform offset to the active section after resize", () => {
    expect(navigationModule.getResizedTrackState).toBeTypeOf("function");
    expect(
      navigationModule.getResizedTrackState!({
        activeIndex: 4,
        offsets: [0, 320, 640, 960, 1280, 1600, 1920],
        max: 1920,
        target: 390,
        current: 374,
      })
    ).toEqual({ target: 1280, current: 1280, offset: 1280 });
  });

  it("resolves a free pixel offset to the nearest measured section", () => {
    expect(navigationModule.getNearestSectionIndex).toBeTypeOf("function");
    expect(navigationModule.getNearestSectionIndex!(2100, [0, 1366, 2732, 4098])).toBe(2);
    expect(navigationModule.getNearestSectionIndex!(-40, [0, 1366, 2732])).toBe(0);
  });

  it("accumulates wheel intent once per momentum burst and resets after cooldown", () => {
    expect(navigationModule.getWheelIntent).toBeTypeOf("function");
    const initial: WheelIntentState = {
      accumulated: 0,
      lastEventAt: Number.NEGATIVE_INFINITY,
      navigated: false,
    };

    const belowThreshold = navigationModule.getWheelIntent!({
      state: initial,
      delta: 24,
      now: 0,
    });
    expect(belowThreshold).toEqual({
      accumulated: 24,
      lastEventAt: 0,
      navigated: false,
      direction: 0,
    });

    const navigated = navigationModule.getWheelIntent!({
      state: belowThreshold,
      delta: 40,
      now: 40,
    });
    expect(navigated.direction).toBe(1);

    const momentum = navigationModule.getWheelIntent!({
      state: navigated,
      delta: 140,
      now: 80,
    });
    expect(momentum.direction).toBe(0);

    const nextGesture = navigationModule.getWheelIntent!({
      state: momentum,
      delta: -70,
      now: 320,
    });
    expect(nextGesture.direction).toBe(-1);
  });

  it("normalizes pixel, line, and page wheel units before intent accumulation", () => {
    expect(navigationModule.normalizeWheelDelta).toBeTypeOf("function");
    expect(
      navigationModule.normalizeWheelDelta!({ delta: 24, deltaMode: 0, pageSize: 768 })
    ).toBe(24);
    expect(
      navigationModule.normalizeWheelDelta!({ delta: 3, deltaMode: 1, pageSize: 768 })
    ).toBe(48);
    expect(
      navigationModule.normalizeWheelDelta!({ delta: 0.1, deltaMode: 2, pageSize: 768 })
    ).toBeCloseTo(76.8);
  });

  it("leaves ctrl- and meta-modified wheel gestures native for browser zoom", () => {
    const base = {
      locked: false,
      deltaX: 120,
      deltaY: 0,
      scrollContainers: [],
    };

    expect(navigationModule.shouldRouteWheelToTrack!({ ...base, ctrlKey: true })).toBe(false);
    expect(navigationModule.shouldRouteWheelToTrack!({ ...base, metaKey: true })).toBe(false);
  });

  it("snaps horizontal touch to at most one adjacent section when the gesture ends", () => {
    expect(navigationModule.getTouchEndSectionIndex).toBeTypeOf("function");
    const offsets = [0, 390, 780, 1170];

    expect(
      navigationModule.getTouchEndSectionIndex!({
        startIndex: 1,
        deltaX: -180,
        currentOffset: 720,
        offsets,
      })
    ).toBe(2);
    expect(
      navigationModule.getTouchEndSectionIndex!({
        startIndex: 2,
        deltaX: 180,
        currentOffset: 420,
        offsets,
      })
    ).toBe(1);
    expect(
      navigationModule.getTouchEndSectionIndex!({
        startIndex: 1,
        deltaX: -20,
        currentOffset: 410,
        offsets,
      })
    ).toBe(1);
    expect(
      navigationModule.getTouchEndSectionIndex!({
        startIndex: offsets.length - 1,
        deltaX: -180,
        currentOffset: offsets.at(-1)!,
        offsets,
      })
    ).toBe(offsets.length - 1);
  });
});
