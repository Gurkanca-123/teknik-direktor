import type { World } from '../../data/generators/world';
import type { Player } from '../../data/generators/player';

export interface PersistedWorld { world: World; players: Player[]; fixtures: Record<string, unknown>; }
function normalize(value: unknown): unknown {
  if (value instanceof Uint8Array || value instanceof Int8Array) return Array.from(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, normalize(v)]));
  }
  return value;
}
export function stableJson(value: unknown): string { return JSON.stringify(normalize(value)); }
export function checksum(value: string): string {
  let a = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) a = Math.imul(a ^ value.charCodeAt(i), 0x01000193);
  return (a >>> 0).toString(16).padStart(8, '0');
}
export function worldHash(data: PersistedWorld): string { return checksum(stableJson(data)); }
export function encodeWorld(data: PersistedWorld): string { return stableJson(data); }
export function decodeWorld(json: string): PersistedWorld {
  const raw: unknown = JSON.parse(json);
  if (!raw || typeof raw !== 'object' || !('world' in raw) || !('players' in raw) || !Array.isArray((raw as PersistedWorld).players)) throw new Error('Dünya verisi geçersiz.');
  const value = raw as PersistedWorld;
  value.players = value.players.map((player) => ({ ...player,
    attributes: Uint8Array.from(player.attributes as unknown as number[]), hiddenTraits: Uint8Array.from(player.hiddenTraits as unknown as number[]),
    potentialRange: Uint8Array.from(player.potentialRange as unknown as number[]), formHistory: Int8Array.from(player.formHistory as unknown as number[]),
  }));
  return value;
}
