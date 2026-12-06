import { Random, type Seed } from '../random';

export type EntityKind = 'world' | 'club' | 'player';

export class IdFactory {
  private readonly prefix: string;
  private readonly counters: Record<EntityKind, number> = { world: 0, club: 0, player: 0 };
  private readonly key: number;

  constructor(seed: Seed) {
    this.key = new Random(seed).derive('ids').int(0, 0xffffffff);
    this.prefix = this.key.toString(16).padStart(8, '0');
  }

  next(kind: EntityKind): string {
    const sequence = this.counters[kind];
    this.counters[kind] = sequence + 1;
    const encoded = sequence.toString(36).padStart(6, '0');
    return `${kind}_${this.prefix}_${encoded}`;
  }
}
