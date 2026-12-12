import type { Player, Position } from '../../data/generators/player';
import type { FormationId, SquadSelection } from '../../sim/world/squad/types';
import { formations } from '../../sim/world/squad/formations';
import { isUnavailable, positionFit } from '../../sim/world/squad/eligibility';
import { visibleOverall } from '../../sim/world/squad/visibleRating';

export type BoardTab = 'squad' | 'formation' | 'instructions' | 'roles';
export interface BoardPick { slot?: string; player?: string }
export interface TacticBoardUi {
  tab: BoardTab; pick: BoardPick | null; message: string;
  /** Kadro tablosu sıralaması. */
  sort?: string;
  /** Diziliş değişimi animasyonu için son çizimdeki kart konumları (saha yüzdesi) ve göstergeler. */
  last?: { formation: string; score: number; fit: number; offsets: Record<string, { x: number; y: number }> };
}
export const defaultBoardUi = (): TacticBoardUi => ({ tab: 'squad', pick: null, message: '' });

/** Kendi mevki kısaltmalarımız (Türkçe). */
export const positionShort: Record<Position, string> = {
  GK: 'KL', DC: 'STP', DL: 'SLB', DR: 'SĞB', DM: 'ÖL', MC: 'OS', ML: 'SLK', MR: 'SĞK', AMC: 'OOS', ST: 'FV',
};

const rowY: Record<Position, number> = { GK: 88, DL: 70, DC: 72, DR: 70, DM: 57, MC: 45, ML: 43, MR: 43,
  AMC: 30, ST: 13 };

/** Yuva → saha üzerindeki yüzde konumu (x soldan, y yukarıdan; hücum yukarı). */
export function slotCoordinates(formation: FormationId): Record<string, { x: number; y: number }> {
  const slots = formations[formation].slots;
  const has = (position: Position) => slots.some((slot) => slot.position === position);
  const wingY = formation === '4-3-3' ? 18 : has('AMC') && !has('MC') ? 30 : rowY.ML;
  const centralX = (count: number, index: number, from: number, to: number) =>
    count === 1 ? 50 : from + (to - from) * index / (count - 1);
  const result: Record<string, { x: number; y: number }> = {};
  for (const position of Object.keys(rowY) as Position[]) {
    const group = slots.filter((slot) => slot.position === position);
    group.forEach((slot, index) => {
      if (position === 'DL' || position === 'ML') result[slot.id] = { x: 13, y: position === 'ML' ? wingY : rowY.DL };
      else if (position === 'DR' || position === 'MR') {
        result[slot.id] = { x: 87, y: position === 'MR' ? wingY : rowY.DR };
      } else {
        const spread = position === 'DC' ? (group.length === 3 ? [28, 72] : [34, 66])
          : position === 'ST' ? [36, 64] : position === 'DM' ? [37, 63] : [34, 66];
        result[slot.id] = { x: centralX(group.length, index, spread[0]!, spread[1]!), y: rowY[position] };
      }
    });
  }
  return result;
}

export function fitTone(rating: number): 'good' | 'partial' | 'bad' {
  return rating >= 75 ? 'good' : rating >= 40 ? 'partial' : 'bad';
}

const fitWords = { good: 'uygun', partial: 'kısmen uygun', bad: 'uygun değil' };

export function formTrend(player: Player): { icon: string; tone: string; label: string } {
  const values = Array.from(player.formHistory).filter((value) => value !== 0).slice(-5);
  const mean = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  if (mean >= 8) return { icon: '▲', tone: 'up', label: 'Form iyi' };
  if (mean <= -8) return { icon: '▼', tone: 'down', label: 'Form düşük' };
  return { icon: '●', tone: 'flat', label: 'Form normal' };
}

function shortName(player: Player): string {
  return `${player.givenName.charAt(0)}. ${player.familyName}`;
}

function bestPosition(player: Player): Position {
  return (Object.entries(player.positions) as [Position, number][])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
}

export function slotScore(player: Player, position: Position): number {
  const fit = positionFit(player, position).rating;
  const factor = fit >= 80 ? 1 : fit >= 60 ? 0.93 : fit >= 40 ? 0.82 : 0.6;
  return visibleOverall(player) * 5 * factor;
}

/** 0–100 takım puanı: ilk 11'in görünür gücü × mevki uyumu; boş yuva 0 sayılır. */
export function teamScore(selection: SquadSelection, players: readonly Player[]): number {
  const lookup = new Map(players.map((player) => [player.id, player]));
  const slots = formations[selection.formation].slots;
  const total = slots.reduce((sum, slot) => {
    const player = lookup.get(selection.lineup[slot.id] ?? '');
    return sum + (player ? slotScore(player, slot.position) : 0);
  }, 0);
  return Math.round(total / slots.length);
}

interface CardOptions { slot?: string; position?: Position; picked: boolean; suggested?: boolean;
  fitFor?: Position; interactive: boolean; sell?: boolean; badge?: string }

export function boardCard(player: Player, options: CardOptions): string {
  const position = options.position ?? bestPosition(player);
  const fit = positionFit(player, options.fitFor ?? position).rating;
  const tone = options.position || options.fitFor ? fitTone(fit) : 'neutral';
  const form = formTrend(player);
  const unavailable = isUnavailable(player);
  const condition = Math.max(0, Math.min(100, Math.round(player.condition)));
  const conditionTone = condition >= 75 ? 'high' : condition >= 50 ? 'mid' : 'low';
  const fitLabel = tone === 'neutral' ? '' : ` · ${positionShort[options.fitFor ?? position]} için ${fitWords[tone]}`;
  const attributes = options.sell ? `data-sell-pick="${player.id}"`
    : [`data-board-player="${player.id}"`, options.slot ? `data-board-slot="${options.slot}"` : '',
      options.interactive ? 'draggable="true"' : 'disabled'].filter(Boolean).join(' ');
  const classes = ['board-card', `fit-${tone}`, options.picked ? 'picked' : '', options.suggested ? 'suggested' : '',
    unavailable ? 'unavailable' : ''].filter(Boolean).join(' ');
  return `<button type="button" class="${classes}" ${attributes} `
    + `aria-label="${player.givenName} ${player.familyName}, güç ${visibleOverall(player)}${fitLabel}, `
    + `kondisyon ${condition}, ${form.label}${unavailable ? ', oynayamaz' : ''}">`
    + `<span class="board-top"><b class="board-overall">${visibleOverall(player)}</b>`
    + `<i class="board-form form-${form.tone}" title="${form.label}">${form.icon}</i></span>`
    + `<span class="board-name">${shortName(player)}</span>`
    + `<span class="board-meta"><em class="board-position">${positionShort[position]}</em>`
    + `${options.fitFor || options.position ? `<small class="board-fit">%${fit}</small>` : ''}`
    + `${unavailable ? '<em class="board-out">Yok</em>' : ''}${options.badge
      ? `<em class="board-badge">${options.badge}</em>` : ''}</span>`
    + `<span class="board-condition cond-${conditionTone}"><i style="width:${condition}%"></i></span></button>`;
}

function emptySlot(slot: string, position: Position, picked: boolean, interactive: boolean): string {
  return `<button type="button" class="board-card board-empty${picked ? ' picked' : ''}" data-board-slot="${slot}" `
    + `${interactive ? '' : 'disabled'} aria-label="${positionShort[position]} boş yuva">`
    + `<span class="board-name">${positionShort[position]}</span>`
    + '<span class="board-meta">Boş</span></button>';
}

export interface SellView { picked: string; listed: ReadonlySet<string> }

export function pitchMarkup(selection: SquadSelection, players: readonly Player[], ui: TacticBoardUi,
  interactive: boolean, sell?: SellView): string {
  const lookup = new Map(players.map((player) => [player.id, player]));
  const coordinates = slotCoordinates(selection.formation);
  const cards = formations[selection.formation].slots.map((slot) => {
    const at = coordinates[slot.id] ?? { x: 50, y: 50 };
    const player = lookup.get(selection.lineup[slot.id] ?? '');
    const picked = sell ? sell.picked === player?.id : ui.pick?.slot === slot.id;
    const inner = player ? boardCard(player, { slot: slot.id, position: slot.position, picked, interactive,
      ...(sell ? { sell: true, ...(sell.listed.has(player.id) ? { badge: 'İlanda' } : {}) } : {}) })
      : emptySlot(slot.id, slot.position, picked, interactive);
    const dropAttr = sell ? 'data-sell-slot' : 'data-drop-slot';
    return `<div class="board-slot" ${dropAttr}="${slot.id}" style="left:${at.x}%;top:${at.y}%">${inner}</div>`;
  }).join('');
  return `<div class="board-pitch" data-testid="tactic-pitch" data-formation="${selection.formation}">`
    + '<div class="pitch-lines" aria-hidden="true">'
    + '<span class="half"></span><span class="circle"></span><span class="box top"></span>'
    + `<span class="box bottom"></span></div>${cards}</div>`
    + '<p class="fit-legend"><span class="fit-good">Uygun ≥75</span><span class="fit-partial">Kısmen 40–74</span>'
    + '<span class="fit-bad">Uygun değil &lt;40</span></p>';
}

/** Seçili yuvanın mevkisine göre kadro dışı oyuncuların en uygun üçü. */
export function suggestedFor(selection: SquadSelection, players: readonly Player[], slot?: string): Set<string> {
  const position = formations[selection.formation].slots.find((item) => item.id === slot)?.position;
  if (!position) return new Set();
  const starters = new Set(Object.values(selection.lineup));
  return new Set(players.filter((player) => !starters.has(player.id) && !isUnavailable(player))
    .sort((a, b) => slotScore(b, position) - slotScore(a, position) || a.id.localeCompare(b.id))
    .slice(0, 3).map((player) => player.id));
}

export function benchMarkup(selection: SquadSelection, players: readonly Player[], ui: TacticBoardUi,
  interactive: boolean): string {
  const position = formations[selection.formation].slots.find((item) => item.id === ui.pick?.slot)?.position;
  const suggested = suggestedFor(selection, players, ui.pick?.slot);
  const starters = new Set(Object.values(selection.lineup));
  const card = (player: Player) => boardCard(player, { picked: ui.pick?.player === player.id && !ui.pick.slot,
    suggested: suggested.has(player.id), ...(position ? { fitFor: position } : {}), interactive });
  const reserves = players
    .filter((player) => !starters.has(player.id) && !selection.substitutes.includes(player.id))
    .sort((a, b) => (position ? slotScore(b, position) - slotScore(a, position) : 0)
      || visibleOverall(b) - visibleOverall(a) || a.id.localeCompare(b.id));
  const hint = position ? `<p class="board-hint">${positionShort[position]} için en uygun oyuncular vurgulandı.</p>`
    : '<p class="board-hint">Bir yuvaya ya da oyuncuya dokun, sonra hedefi seç; '
      + 'masaüstünde sürükleyip bırak.</p>';
  return `${hint}${recommendedMarkup(selection, players, ui)}`
    + `<h3>Diğer oyuncular <small>${reserves.length}</small></h3>`
    + '<div class="board-actions-row"><button type="button" id="auto-select" class="ghost">Otomatik seç</button></div>'
    + `<div class="board-grid" data-drop-zone="reserve">${reserves.map(card).join('')}</div>`;
}

/** Sahanın hemen altında her zaman görünen yedek kulübesi (kartlar; sürükle-bırak ya da dokun-seç). */
export function benchStrip(selection: SquadSelection, players: readonly Player[], ui: TacticBoardUi,
  interactive: boolean): string {
  const position = formations[selection.formation].slots.find((item) => item.id === ui.pick?.slot)?.position;
  const suggested = suggestedFor(selection, players, ui.pick?.slot);
  const bench = selection.substitutes.map((id) => players.find((player) => player.id === id))
    .filter((player): player is Player => Boolean(player));
  const cards = bench.map((player) => boardCard(player, { picked: ui.pick?.player === player.id && !ui.pick.slot,
    suggested: suggested.has(player.id), ...(position ? { fitFor: position } : {}), interactive })).join('');
  return `<section class="bench-strip" aria-label="Yedek kulübesi"><h3>Yedekler <small>${bench.length}/7</small></h3>`
    + `<div class="board-grid bench-grid" data-drop-zone="bench">${cards
      || '<p class="board-empty-note">Yedek yok; buraya bırak.</p>'}</div></section>`;
}

export interface Recommendation { player: Player; position: Position; fit: number; onBench: boolean }

const lineGroups: readonly (readonly Position[])[] = [
  ['GK'], ['DL', 'DC', 'DR'], ['DM', 'MC', 'ML', 'MR', 'AMC'], ['ST'],
];

/** Her hat (kaleci, savunma, orta saha, hücum) için ilk 11 dışındaki en uygun oyuncu + en iyi kalanlar. */
export function recommendedSubs(selection: SquadSelection, players: readonly Player[],
  limit = 5): Recommendation[] {
  const starters = new Set(Object.values(selection.lineup));
  const slotPositions = [...new Set(formations[selection.formation].slots.map((slot) => slot.position))];
  const pool = players.filter((player) => !starters.has(player.id) && !isUnavailable(player));
  // En az "kısmen uygun" (≥40) mevkiler önerilir; uygun olmayan oyuncu yedek önerisine girmez.
  const best = (player: Player, positions: readonly Position[]) => positions
    .filter((position) => positionFit(player, position).rating >= 40)
    .map((position) => ({ position, score: slotScore(player, position) }))
    .sort((a, b) => b.score - a.score || a.position.localeCompare(b.position))[0];
  const chosen: Recommendation[] = [];
  const used = new Set<string>();
  const pick = (positions: readonly Position[]) => {
    const ranked = pool.filter((player) => !used.has(player.id))
      .map((player) => ({ player, top: best(player, positions) }))
      .filter((item): item is { player: Player; top: { position: Position; score: number } } => Boolean(item.top))
      .sort((a, b) => b.top.score - a.top.score || a.player.id.localeCompare(b.player.id))[0];
    if (!ranked) return;
    used.add(ranked.player.id);
    chosen.push({ player: ranked.player, position: ranked.top.position,
      fit: positionFit(ranked.player, ranked.top.position).rating,
      onBench: selection.substitutes.includes(ranked.player.id) });
  };
  for (const group of lineGroups) {
    const positions = group.filter((position) => slotPositions.includes(position));
    if (positions.length) pick(positions);
  }
  while (chosen.length < limit && used.size < pool.length) pick(slotPositions);
  return chosen.slice(0, limit);
}

export function recommendedMarkup(selection: SquadSelection, players: readonly Player[], ui: TacticBoardUi): string {
  const rows = recommendedSubs(selection, players).map((item) => `<li><button type="button" `
    + `class="rec-row fit-${fitTone(item.fit)}${ui.pick?.player === item.player.id ? ' picked' : ''}" `
    + `data-recommend-player="${item.player.id}" aria-label="${item.player.givenName} ${item.player.familyName}, `
    + `${positionShort[item.position]} için uyum yüzde ${item.fit}">`
    + `<b>${positionShort[item.position]}</b><span>${shortName(item.player)}</span>`
    + `<em>%${item.fit}</em>`
    + `<small>Güç ${visibleOverall(item.player)} · ${item.onBench ? 'Yedekte' : 'Kadroda'}</small>`
    + '</button></li>').join('');
  return rows ? `<section class="recommended-subs" data-recommended><h3>Önerilen yedekler</h3>`
    + `<ol>${rows}</ol></section>` : '';
}

/** Diziliş değişince gösterilen kısa geri bildirim metni. */
export function formationChangeText(from: string, to: string, scoreBefore: number, scoreAfter: number,
  fit: number): string {
  const delta = scoreAfter - scoreBefore;
  const sign = delta > 0 ? `+${delta}` : delta < 0 ? `−${Math.abs(delta)}` : '±0';
  return `${from} → ${to}: takım puanı ${scoreAfter} (${sign}) · taktik uyumu ${fit}`;
}

/** Seçili kart için oyuncu detayına geçiş düğmesi (kart dokunuşu yerleştirme için ayrıldığından). */
export function pickDetailMarkup(selection: SquadSelection | undefined, players: readonly Player[],
  ui: TacticBoardUi): string {
  const id = ui.pick?.player ?? (ui.pick?.slot ? selection?.lineup[ui.pick.slot] : undefined);
  const player = id ? players.find((item) => item.id === id) : undefined;
  if (!player) return '';
  return `<button type="button" class="ghost board-detail" data-player="${player.id}" data-board-detail>`
    + `${player.familyName} · oyuncu detayı</button>`;
}
