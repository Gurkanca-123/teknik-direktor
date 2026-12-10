import './home-form.css';
import type { PersistedWorld } from '../../store/persistence';
import type { Player } from '../../data/generators/player';
import type { StoredResult } from '../../sim/world/match-day/types';
import { formations } from '../../sim/world/squad/formations';

export type FormLetter = 'G' | 'B' | 'M';
const names: Record<FormLetter, string> = { G: 'Galibiyet', B: 'Beraberlik', M: 'Mağlubiyet' };

/** Kullanıcı kulübünün oynanmış son maçları (arşiv sırasıyla, en eskiden en yeniye). */
export function recentForm(data: PersistedWorld, clubId: string, count = 5): FormLetter[] {
  const archive = (data.career?.archive ?? []) as Array<Record<string, unknown>>;
  return archive
    .filter((entry) => entry.homeClubId === clubId || entry.awayClubId === clubId)
    .sort((a, b) => Number(a.season) - Number(b.season) || Number(a.week) - Number(b.week))
    .flatMap((entry) => {
      const result = data.career?.results[String(entry.fixtureId)] as StoredResult | undefined;
      if (!result) return [];
      const own = result.homeClubId === clubId ? result.homeGoals : result.awayGoals;
      const other = result.homeClubId === clubId ? result.awayGoals : result.homeGoals;
      return [own > other ? 'G' as const : own === other ? 'B' as const : 'M' as const];
    }).slice(-count);
}

export interface Chemistry { score: number; morale: number; fit: number; fitness: number }

/** Takım kimyası: ilk 11'in moral (%45), mevki uyumu (%35) ve kondisyon (%20) ortalaması. */
export function teamChemistry(data: PersistedWorld, clubId: string, roster: readonly Player[]): Chemistry | null {
  const selection = data.squadSelections?.[clubId];
  if (!selection) return null;
  const slots = formations[selection.formation].slots;
  const byId = new Map(roster.map((player) => [player.id, player]));
  const starters = slots.flatMap((slot) => {
    const player = byId.get(selection.lineup[slot.id] ?? '');
    return player ? [{ player, position: slot.position }] : [];
  });
  if (!starters.length) return null;
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const morale = mean(starters.map((item) => item.player.morale));
  const fit = mean(starters.map((item) => Math.min(100, item.player.positions[item.position] ?? 0)));
  const fitness = mean(starters.map((item) => item.player.condition));
  const missing = (slots.length - starters.length) / slots.length;
  const score = Math.round((morale * 0.45 + fit * 0.35 + fitness * 0.2) * (1 - missing));
  return { score, morale: Math.round(morale), fit: Math.round(fit), fitness: Math.round(fitness) };
}

/** Ana sayfada küçük şerit: son 5 maç formu + takım kimyası çubuğu. */
export function formStrip(data: PersistedWorld, clubId: string, roster: readonly Player[]): string {
  const form = recentForm(data, clubId);
  const chemistry = teamChemistry(data, clubId, roster);
  const dots = form.length
    ? form.map((letter) => `<i class="form-dot form-${letter}" title="${names[letter]}">${letter}</i>`).join('')
    : '<span class="muted">Henüz maç yok</span>';
  const tone = !chemistry ? '' : chemistry.score >= 70 ? 'good' : chemistry.score >= 50 ? 'mid' : 'bad';
  const bar = chemistry
    ? `<b class="chem-track"><i class="chem-${tone}" style="width:${chemistry.score}%"></i></b>`
      + `<strong>${chemistry.score}</strong>`
    : '<span class="muted">İlk 11 kurulmadı</span>';
  const title = chemistry
    ? `Moral ${chemistry.morale} · Mevki uyumu ${chemistry.fit} · Kondisyon ${chemistry.fitness}` : '';
  return `<section class="home-pulse" data-home-pulse aria-label="Form ve takım kimyası">`
    + `<div class="pulse-form" data-form-count="${form.length}"><small>Son 5 maç</small>`
    + `<span class="form-dots">${dots}</span></div>`
    + `<div class="pulse-chem" data-chemistry="${chemistry?.score ?? ''}" title="${title}">`
    + `<small>Takım kimyası</small><span class="chem-line">${bar}</span></div></section>`;
}
