import { DecodeError, EncodeError } from './errors';
export interface Codec<T> { encode(value: T): string; decode(json: string): T; }
export function jsonCodec<T>(validate: (value: unknown) => value is T, name: string): Codec<T> {
 return {
  encode(value) { try { const json=JSON.stringify(value); if(json===undefined) throw new Error('Value is not serializable'); return json; } catch(cause) { throw new EncodeError(`Unable to encode ${name}`,cause); } },
  decode(json) { let value:unknown; try { value=JSON.parse(json) as unknown; } catch(cause) { throw new DecodeError(`Invalid JSON for ${name}`,cause); } if(!validate(value)) throw new DecodeError(`Invalid ${name} structure`); return value; }
 };
}
export function encodeJson<T>(value:T):string { try { const json=JSON.stringify(value); if(json===undefined) throw new Error('Value is not serializable'); return json; } catch(cause) { throw new EncodeError('Unable to encode JSON value',cause); } }
export function decodeJson<T>(json:string):T { try { return JSON.parse(json) as T; } catch(cause) { throw new DecodeError('Invalid JSON',cause); } }
