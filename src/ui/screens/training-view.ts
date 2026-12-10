import type { Player } from '../../data/generators/player';
import { ageFromBirthDay } from '../../data/generators/player/age';

export interface DevelopmentSummary {
  up: number;
  down: number;
  hint: 'hızlı gelişiyor' | 'gelişiyor' | 'zirvede' | 'düşüşte';
}

export function developmentSummary(player: Player, season: number, week: number): DevelopmentSummary {
  const ordinal = season * 46 + week;
  const recent = (player.developmentHistory ?? []).filter((entry) =>
    ordinal - (entry.season * 46 + entry.week) >= 0
      && ordinal - (entry.season * 46 + entry.week) < 4);
  const up = recent.filter((entry) => entry.change > 0).length;
  const down = recent.filter((entry) => entry.change < 0).length;
  const age = ageFromBirthDay(player.birthDay) + season - 1;
  const hint = down >= 2 || age >= 32 ? 'düşüşte'
    : age <= 21 && up >= 2 ? 'hızlı gelişiyor'
      : age >= 26 && age <= 30 ? 'zirvede' : 'gelişiyor';
  return { up, down, hint };
}

export function directionMarkup(player: Player, attribute: string, season: number, week: number): string {
  const ordinal = season * 46 + week;
  const change = (player.developmentHistory ?? []).filter((entry) =>
    entry.attribute === attribute && ordinal - (entry.season * 46 + entry.week) >= 0
      && ordinal - (entry.season * 46 + entry.week) < 4)
    .reduce((sum, entry) => sum + entry.change, 0);
  if (!change) return '';
  const direction = change > 0 ? '↑' : '↓';
  const label = change > 0 ? 'son 4 haftada yükseldi' : 'son 4 haftada düştü';
  return `<span class="attribute-change" title="${label}" aria-label="${label}">${direction}</span>`;
}

