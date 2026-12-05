/** Pseudoaleatorio con semilla: el cielo es siempre el mismo (sin saltos entre renders). */
export function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}
