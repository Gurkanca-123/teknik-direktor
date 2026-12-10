import type { AttributeKey, Player, Position } from '../../data/generators/player';

const positionNames: Record<Position, string> = {
  GK: 'Kaleci', DC: 'Stoper', DL: 'Sol bek', DR: 'Sağ bek', DM: 'Ön libero',
  MC: 'Merkez orta saha', ML: 'Sol kanat', MR: 'Sağ kanat', AMC: 'Ofansif orta saha', ST: 'Forvet',
};

export function naturalPosition(player: Pick<Player, 'positions'>): Position {
  return (Object.entries(player.positions) as [Position, number][])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
}

export function positionLabel(position: Position): string {
  return positionNames[position];
}

type KeyAttribute = readonly [label: string, keys: readonly AttributeKey[]];

/** En önemli 4–5 nitelik; kalecide kaleci karşılıkları. Değer, bileşenlerin ortalamasıdır. */
const outfieldKeys: readonly KeyAttribute[] = [
  ['Hız', ['pace', 'acceleration']],
  ['Şut', ['shooting', 'finishing']],
  ['Pas', ['passing']],
  ['Defans', ['tackling', 'marking']],
  ['Zeka', ['decision_making', 'vision', 'anticipation']],
];
const keeperKeys: readonly KeyAttribute[] = [
  ['Refleks', ['reflexes']],
  ['Çeviklik', ['goalkeeper_agility']],
  ['Top tutma', ['handling']],
  ['Dağıtım', ['distribution']],
  ['Pozisyon alma', ['goalkeeper_positioning']],
];

export function keyAttributes(attributes: Record<AttributeKey, number>, goalkeeper: boolean):
  Array<{ label: string; value: number }> {
  return (goalkeeper ? keeperKeys : outfieldKeys).map(([label, keys]) => ({
    label,
    value: Math.round(keys.reduce((sum, key) => sum + attributes[key], 0) / keys.length * 10) / 10,
  }));
}

export function keyAttributeBars(attributes: Record<AttributeKey, number>, goalkeeper: boolean): string {
  const tone = (value: number) => (value >= 15 ? 'high' : value >= 10 ? 'mid' : 'low');
  return `<section class="key-attributes" data-key-attributes><h2>Öne çıkan nitelikler</h2>`
    + keyAttributes(attributes, goalkeeper).map(({ label, value }) =>
      `<div class="key-attribute" aria-label="${label} ${value}/20"><span>${label}</span>`
      + `<b><i class="${tone(value)}" style="width:${Math.max(2, Math.min(100, value * 5))}%"></i></b>`
      + `<strong>${value}</strong></div>`).join('')
    + '</section>';
}
