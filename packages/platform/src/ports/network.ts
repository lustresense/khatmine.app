export type NetworkType = 'wifi' | 'cellular' | 'ethernet' | 'unknown' | 'none';

export interface NetworkCapabilities {
  readonly online: boolean;
  readonly type: NetworkType;
  readonly isMetered: boolean;
  readonly downlinkMbps?: number;
  readonly effectiveType?: 'slow-2g' | '2g' | '3g' | '4g';
}

export interface NetworkCapabilityPort {
  getCapabilities(): NetworkCapabilities;
  onCapabilitiesChanged(listener: (capabilities: NetworkCapabilities) => void): () => void;
  canSyncNow(): boolean;
}
