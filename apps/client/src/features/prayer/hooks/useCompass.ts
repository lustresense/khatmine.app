import { useState, useCallback, useRef, useEffect } from "preact/hooks";

export type CompassStatus = "idle" | "granted" | "denied" | "unavailable";

export interface UseCompassOptions {
  initialManualHeading?: number;
}

export interface UseCompassReturn {
  heading: number | null;
  manualHeading: number;
  displayHeading: number;
  status: CompassStatus;
  enableCompass: () => Promise<void>;
  setManualHeading: (heading: number) => void;
  cleanup: () => void;
}

// Pure compass controller - no Preact, no DOM, fully testable
export interface CompassController {
  heading: number | null;
  manualHeading: number;
  status: CompassStatus;
  enableCompass: () => Promise<void>;
  setManualHeading: (heading: number) => void;
  cleanup: () => void;
  displayHeading: number;
}

// Extend DeviceOrientationEvent with iOS-specific properties
interface DeviceOrientationEventWithCompass extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  requestPermission?: () => Promise<PermissionState>;
}

type DOEventConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>;
  prototype: DeviceOrientationEventWithCompass;
};

export interface CompassDeps {
  getDeviceOrientationEvent: () => DOEventConstructor | undefined;
  requestPermission: (event: DOEventConstructor) => Promise<PermissionState>;
  addEventListener: (type: string, listener: (event: DeviceOrientationEventWithCompass) => void) => void;
  removeEventListener: (type: string, listener: (event: DeviceOrientationEventWithCompass) => void) => void;
  isMounted: () => boolean;
  onHeadingChange: (heading: number | null) => void;
  onStatusChange: (status: CompassStatus) => void;
}

export function computeHeading(event: DeviceOrientationEventWithCompass): number | null {
  if (typeof event.webkitCompassHeading === "number" && isFinite(event.webkitCompassHeading)) {
    const raw = event.webkitCompassHeading;
    return ((raw % 360) + 360) % 360;
  }
  if (event.absolute && event.alpha !== null && isFinite(event.alpha)) {
    return ((360 - event.alpha) % 360 + 360) % 360;
  }
  return null;
}

export function createCompassController(deps: CompassDeps): CompassController {
  let heading: number | null = null;
  let manualHeading = 0;
  let status: CompassStatus = "idle";
  let enabled = false;
  let permissionPending = false;
  let generation = 0;
  let listener: ((event: DeviceOrientationEventWithCompass) => void) | null = null;

  const notifyHeading = (h: number | null) => {
    if (!deps.isMounted()) return;
    heading = h;
    deps.onHeadingChange(h);
  };

  const notifyStatus = (s: CompassStatus) => {
    if (!deps.isMounted()) return;
    status = s;
    deps.onStatusChange(s);
  };

  const handleOrientation = (event: DeviceOrientationEventWithCompass) => {
    if (!deps.isMounted()) return;
    const h = computeHeading(event);
    if (h !== null) notifyHeading(h);
  };

  const enableCompass = async () => {
    if (enabled || permissionPending || !deps.isMounted()) return;
    
    const DOEvent = deps.getDeviceOrientationEvent();
    if (!DOEvent) {
      notifyStatus("unavailable");
      return;
    }

    if (typeof DOEvent.requestPermission === "function") {
      permissionPending = true;
      const requestGeneration = generation;
      try {
        const permission = await deps.requestPermission(DOEvent);
        if (requestGeneration !== generation) return;
        permissionPending = false;
        
        if (!deps.isMounted()) return;
        
        if (permission === "granted") {
          notifyStatus("granted");
          enabled = true;
          if (!listener && deps.isMounted()) {
            listener = handleOrientation;
            deps.addEventListener("deviceorientation", listener);
            deps.addEventListener("deviceorientationabsolute", listener);
          }
        } else {
          notifyStatus("denied");
        }
      } catch {
        if (requestGeneration !== generation) return;
        permissionPending = false;
        if (deps.isMounted()) notifyStatus("denied");
      }
    } else {
      if (!deps.isMounted()) return;
      notifyStatus("granted");
      enabled = true;
      if (!listener && deps.isMounted()) {
        listener = handleOrientation;
        deps.addEventListener("deviceorientation", listener);
        deps.addEventListener("deviceorientationabsolute", listener);
      }
    }
  };

  const setManualHeading = (value: number) => {
    manualHeading = value;
  };

  const cleanup = () => {
    generation += 1;
    permissionPending = false;
    if (listener) {
      deps.removeEventListener("deviceorientation", listener);
      deps.removeEventListener("deviceorientationabsolute", listener);
      listener = null;
    }
    enabled = false;
    if (deps.isMounted()) {
      notifyStatus("idle");
      notifyHeading(null);
    }
    manualHeading = 0;
  };

  // Use getter for dynamic displayHeading
  const controller: CompassController = {
    get heading() { return heading; },
    get manualHeading() { return manualHeading; },
    get status() { return status; },
    get displayHeading() { return heading !== null ? heading : manualHeading; },
    enableCompass,
    setManualHeading,
    cleanup,
  };

  return controller;
}

// Preact hook wrapper - thin integration
export function useCompass(options?: UseCompassReturn | UseCompassOptions): UseCompassReturn {
  const initialManual = (options as UseCompassOptions)?.initialManualHeading ?? 0;
  const [heading, setHeading] = useState<number | null>(null);
  const [manualHeading, setManualHeadingState] = useState<number>(initialManual);
  const [status, setStatus] = useState<CompassStatus>("idle");
  const mountedRef = useRef(true);
  const controllerRef = useRef<CompassController | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    
    controllerRef.current = createCompassController({
      getDeviceOrientationEvent: () => window.DeviceOrientationEvent as DOEventConstructor | undefined,
      requestPermission: async (DOEvent) => DOEvent.requestPermission!(),
      addEventListener: (type, listener) => window.addEventListener(type, listener as EventListener),
      removeEventListener: (type, listener) => window.removeEventListener(type, listener as EventListener),
      isMounted: () => mountedRef.current,
      onHeadingChange: (h) => {
        if (mountedRef.current) setHeading(h);
      },
      onStatusChange: (s) => {
        if (mountedRef.current) setStatus(s);
      },
    });

    controllerRef.current.setManualHeading(initialManual);

    return () => {
      mountedRef.current = false;
      controllerRef.current?.cleanup();
    };
  }, []);

  const enableCompass = useCallback(async () => {
    await controllerRef.current?.enableCompass();
  }, []);

  const setManualHeading = useCallback((value: number) => {
    setManualHeadingState(value);
    controllerRef.current?.setManualHeading(value);
  }, []);

  const cleanup = useCallback(() => {
    controllerRef.current?.cleanup();
  }, []);

  const displayHeading = heading !== null ? heading : manualHeading;

  return {
    heading,
    manualHeading,
    displayHeading,
    status,
    enableCompass,
    setManualHeading,
    cleanup,
  };
}
