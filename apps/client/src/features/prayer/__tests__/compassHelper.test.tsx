import { describe, it, expect, vi, beforeEach } from "bun:test";
import { createCompassController, computeHeading, CompassController } from "../hooks/useCompass";

// Mock DeviceOrientationEvent constructor
const MockDOEvent = class MockDeviceOrientationEvent {
  static requestPermission = vi.fn();
} as unknown as typeof DeviceOrientationEvent;

describe("computeHeading pure function", () => {
  it("returns webkitCompassHeading when finite", () => {
    const event = { webkitCompassHeading: 125.5, absolute: true, alpha: null } as DeviceOrientationEvent;
    expect(computeHeading(event)).toBe(125.5);
  });

  it("uses absolute alpha when webkitCompassHeading not available", () => {
    const event = { webkitCompassHeading: null, absolute: true, alpha: 90 } as DeviceOrientationEvent;
    expect(computeHeading(event)).toBe(270); // (360 - 90) % 360
  });

  it("returns null for relative alpha (absolute=false)", () => {
    const event = { webkitCompassHeading: null, absolute: false, alpha: 45 } as DeviceOrientationEvent;
    expect(computeHeading(event)).toBeNull();
  });

  it("returns null when alpha is null", () => {
    const event = { webkitCompassHeading: null, absolute: true, alpha: null } as DeviceOrientationEvent;
    expect(computeHeading(event)).toBeNull();
  });

  it("returns null when webkitCompassHeading is NaN", () => {
    const event = { webkitCompassHeading: NaN, absolute: true, alpha: 90 } as DeviceOrientationEvent;
    expect(computeHeading(event)).toBe(270); // Falls back to alpha
  });
});

describe("createCompassController", () => {
  let deps: any;
  let controller: CompassController;

  beforeEach(() => {
    vi.clearAllMocks();
    
    deps = {
      getDeviceOrientationEvent: vi.fn(() => MockDOEvent),
      requestPermission: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      isMounted: vi.fn(() => true),
      onHeadingChange: vi.fn(),
      onStatusChange: vi.fn(),
    };
    
    MockDOEvent.requestPermission = vi.fn();
    
    controller = createCompassController(deps);
  });

  it("cleanup cancels a pending permission while still mounted", async () => {
    let resolvePermission!: (value: PermissionState) => void;
    deps.requestPermission.mockReturnValue(new Promise<PermissionState>(resolve => { resolvePermission = resolve; }));
    const pending = controller.enableCompass();
    controller.cleanup();
    resolvePermission("granted");
    await pending;
    expect(deps.addEventListener).not.toHaveBeenCalled();
    expect(controller.status).toBe("idle");
  });

  it("receives absolute-orientation events and removes both listeners", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    await controller.enableCompass();
    const absoluteListener = deps.addEventListener.mock.calls.find((call: any[]) => call[0] === "deviceorientationabsolute")?.[1];
    expect(absoluteListener).toBeDefined();
    absoluteListener({ absolute: true, alpha: 90 });
    expect(controller.displayHeading).toBe(270);
    controller.cleanup();
    expect(deps.removeEventListener).toHaveBeenCalledWith("deviceorientationabsolute", absoluteListener);
    expect(deps.removeEventListener).toHaveBeenCalledWith("deviceorientation", absoluteListener);
  });

  it("returns denied status when permission is denied", async () => {
    deps.requestPermission.mockResolvedValue("denied");
    
    await controller.enableCompass();

    expect(controller.status).toBe("denied");
    expect(controller.heading).toBeNull();
  });

  it("returns granted status and sets up listener when permission granted", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();

    expect(controller.status).toBe("granted");
    expect(deps.addEventListener).toHaveBeenCalledWith("deviceorientation", expect.any(Function));
  });

  it("handles unavailable permission (no requestPermission)", async () => {
    deps.getDeviceOrientationEvent.mockReturnValueOnce(undefined);
    
    await controller.enableCompass();

    expect(controller.status).toBe("unavailable");
  });

  it("handles DeviceOrientationEvent without requestPermission (older iOS/Android)", async () => {
    // Create a mock without requestPermission
    const OldDOEvent = {} as typeof DeviceOrientationEvent;
    deps.getDeviceOrientationEvent.mockReturnValueOnce(OldDOEvent);
    
    await controller.enableCompass();

    expect(controller.status).toBe("granted");
    expect(deps.addEventListener).toHaveBeenCalledWith("deviceorientation", expect.any(Function));
  });

  it("prefers webkitCompassHeading when finite via event listener", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();

    // Get the listener that was registered
    const listener = (deps.addEventListener as vi.Mock).mock.calls.find(
      (call: any[]) => call[0] === "deviceorientation"
    )?.[1];

    expect(listener).toBeDefined();

    // Fire event with webkitCompassHeading
    listener({ webkitCompassHeading: 125.5, absolute: true, alpha: null } as DeviceOrientationEvent);

    expect(controller.heading).toBe(125.5);
  });

  it("uses absolute alpha when webkitCompassHeading not available", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();

    const listener = (deps.addEventListener as vi.Mock).mock.calls.find(
      (call: any[]) => call[0] === "deviceorientation"
    )?.[1];

    listener({ webkitCompassHeading: null, absolute: true, alpha: 90 } as DeviceOrientationEvent);

    expect(controller.heading).toBe(270);
  });

  it("ignores relative alpha (does not pretend north)", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();

    const listener = (deps.addEventListener as vi.Mock).mock.calls.find(
      (call: any[]) => call[0] === "deviceorientation"
    )?.[1];

    listener({ webkitCompassHeading: null, absolute: false, alpha: 45 } as DeviceOrientationEvent);

    expect(controller.heading).toBeNull();
  });

  it("cleans up listener on cleanup", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();

    expect(deps.addEventListener).toHaveBeenCalled();

    controller.cleanup();

    expect(deps.removeEventListener).toHaveBeenCalledWith("deviceorientation", expect.any(Function));
    expect(controller.status).toBe("idle");
    expect(controller.heading).toBeNull();
  });

  it("prevents double-click race (idempotent enable)", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();
    await controller.enableCompass();

    const addCalls = (deps.addEventListener as vi.Mock).mock.calls.filter(
      (call: any[]) => call[0] === "deviceorientation"
    );
    expect(addCalls.length).toBe(1);
  });

  it("handles late permission after unmount", async () => {
    let resolvePermission: (value: PermissionState) => void;
    const permissionPromise = new Promise<PermissionState>((resolve) => {
      resolvePermission = resolve;
    });
    deps.requestPermission.mockReturnValue(permissionPromise);
    
    const enablePromise = controller.enableCompass();

    // Unmount before permission resolves
    deps.isMounted.mockReturnValue(false);

    // Now resolve permission
    resolvePermission!("granted");

    await enablePromise;

    // Should not have added listener since unmounted
    expect(deps.addEventListener).not.toHaveBeenCalled();
  });

  it("keeps manual slider working (heading state controllable)", () => {
    controller.setManualHeading(180);

    expect(controller.manualHeading).toBe(180);
    expect(controller.displayHeading).toBe(180);
  });

  it("falls back to manual heading when compass not active", () => {
    controller.setManualHeading(45);

    expect(controller.displayHeading).toBe(45);
  });

  it("compass heading takes priority over manual when active", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();

    const listener = (deps.addEventListener as vi.Mock).mock.calls.find(
      (call: any[]) => call[0] === "deviceorientation"
    )?.[1];

    // Set manual heading first
    controller.setManualHeading(90);

    // Then compass gives different heading
    listener({ webkitCompassHeading: 200, absolute: true, alpha: null } as DeviceOrientationEvent);

    // Display heading should be compass heading (200), not manual (90)
    expect(controller.displayHeading).toBe(200);
  });

  it("cleanup resets manual heading to 0", async () => {
    deps.requestPermission.mockResolvedValue("granted");
    
    await controller.enableCompass();
    controller.setManualHeading(180);
    
    controller.cleanup();

    expect(controller.manualHeading).toBe(0);
    expect(controller.displayHeading).toBe(0);
  });
});
