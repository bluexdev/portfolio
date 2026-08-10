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
}) => boolean;

type TouchDecision = (input: {
  locked: boolean;
  axis: "x" | "y";
}) => "native" | "track" | "block";

type ResizeOffset = (input: {
  activeIndex: number;
  offsets: number[];
  max: number;
}) => number;

const navigationModule = utilsModule as unknown as {
  shouldRouteWheelToTrack?: WheelDecision;
  getTouchNavigationAction?: TouchDecision;
  getResizedSectionOffset?: ResizeOffset;
};

describe("track navigation gestures", () => {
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
      name: "routes downward wheel to the track at the bottom limit",
      input: {
        locked: false,
        deltaX: 0,
        deltaY: 120,
        scrollContainers: [{ scrollTop: 600, scrollHeight: 1000, clientHeight: 400 }],
      },
      expected: true,
    },
    {
      name: "routes upward wheel to the track at the top limit",
      input: {
        locked: false,
        deltaX: 0,
        deltaY: -120,
        scrollContainers: [{ scrollTop: 0, scrollHeight: 1000, clientHeight: 400 }],
      },
      expected: true,
    },
    {
      name: "routes a predominantly horizontal wheel to the track",
      input: {
        locked: false,
        deltaX: 120,
        deltaY: 20,
        scrollContainers: [{ scrollTop: 100, scrollHeight: 1000, clientHeight: 400 }],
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

  it("repositions the active section to its new offset after a viewport resize", () => {
    expect(navigationModule.getResizedSectionOffset).toBeTypeOf("function");
    expect(
      navigationModule.getResizedSectionOffset!({
        activeIndex: 4,
        offsets: [0, 320, 640, 960, 1280, 1600, 1920],
        max: 1920,
      })
    ).toBe(1280);
  });
});
