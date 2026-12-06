/** Birthdays are stored as completed weeks before the player's 40th birthday. */
export function birthDayFromAge(age: number): number {
  return (40 - age) * 52;
}

/** Exact inverse of birthDayFromAge for stored whole-year player ages. */
export function ageFromBirthDay(birthDay: number): number {
  return Math.floor(40 - birthDay / 52);
}
