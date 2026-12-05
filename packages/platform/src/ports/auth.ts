import type { AuthPrincipal, AuthSession } from '../../../contracts/src/identity';

export interface AuthPrincipalPort {
  getPrincipal(): Promise<AuthPrincipal | null>;
  getSession(): Promise<AuthSession | null>;
  onPrincipalChanged(listener: (principal: AuthPrincipal | null) => void): () => void;
  getAccessToken(): Promise<string | null>;
  signOut(): Promise<void>;
}
