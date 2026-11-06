export interface Coordinates {
  readonly latitude: number;
  readonly longitude: number;
  readonly accuracyMeters?: number;
}

export interface LocationFix {
  readonly coordinates: Coordinates;
  readonly timestamp: number;
}

export interface LocationOptions {
  readonly highAccuracy?: boolean;
  readonly timeoutMs?: number;
  readonly maximumAgeMs?: number;
}

export interface LocationPort {
  getCurrentLocation(options?: LocationOptions): Promise<LocationFix>;
  watchLocation(listener: (fix: LocationFix) => void, options?: LocationOptions): () => void;
  requestPermission(): Promise<'granted' | 'denied' | 'prompt'>;
}
