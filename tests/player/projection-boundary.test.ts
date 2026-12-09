import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generatePlayer } from '../../src/data/generators/player';
import { projectPlayerCard } from '../../src/store/projections/playerCard';

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : path.endsWith('.ts') ? [path] : [];
  });
}

describe('projeksiyon sınırı', () => {
  it('UI katmanı engine bridge projeksiyonunu içe aktarmaz', () => {
    const files = sourceFiles(join(process.cwd(), 'src/ui'));
    const forbiddenImport = /(?:from\s*|import\s*\()\s*['"][^'"]*engine-bridge/;
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(forbiddenImport);
    }
  });

  it('UI kart ve rapor projeksiyonlarında gizli motor anahtarları bulunmaz', () => {
    const player = generatePlayer(90210, 'country');
    const projection = projectPlayerCard(player, 20);
    const serialized = JSON.stringify(projection).toLowerCase();
    for (const key of ['hiddentraits', 'ca', 'pa']) {
      expect(Object.keys(projection).map((item) => item.toLowerCase())).not.toContain(key);
      expect(serialized).not.toMatch(new RegExp(`"${key}"\\s*:`));
    }
  });
});
