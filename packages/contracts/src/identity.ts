export interface AuthPrincipal { readonly uid:string; readonly email:string; readonly displayName:string; readonly photoURL?:string; readonly provider:'password'|'google'|'github'|'anonymous'; readonly createdAt:number; readonly lastLoginAt:number; }
export interface AuthSession { readonly principal:AuthPrincipal; readonly accessToken:string; readonly refreshToken?:string; readonly expiresAt:number; }
export type AuthProvider=AuthPrincipal['provider'];
export function createAnonymousPrincipal():AuthPrincipal { return {uid:`anon_${crypto.randomUUID()}`,email:'',displayName:'Guest',provider:'anonymous',createdAt:Date.now(),lastLoginAt:Date.now()}; }
export function isAnonymous(principal:AuthPrincipal):boolean { return principal.provider==='anonymous'; }
export function assertAuthenticated(principal:AuthPrincipal):void { if(isAnonymous(principal)) throw new Error('Authentication required'); }
export interface IdentityPort { getCurrentPrincipal():Promise<AuthPrincipal|null>; getSession():Promise<AuthSession|null>; signIn(provider:AuthProvider,credentials?:Record<string,unknown>):Promise<AuthSession>; signOut():Promise<void>; refreshSession():Promise<AuthSession>; onAuthStateChange(callback:(principal:AuthPrincipal|null)=>void):()=>void; }
