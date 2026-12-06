export interface NationalityPair { nationality: string; secondNationality?: string }
/** A player is local when either registered nationality matches the competition host. */
export function isLocalPlayer(player: NationalityPair, homeNationality = 'VEY'): boolean {
  return player.nationality === homeNationality || player.secondNationality === homeNationality;
}
