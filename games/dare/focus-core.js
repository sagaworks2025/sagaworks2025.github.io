// lib/growth.dart의 SeededRandom, lib/models/stroop_item.dart의 draw와 같은 순서로 뽑아야 한다.
function seeded(seed) {
  let a = seed >>> 0;
  return (n) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), a | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) % n;
  };
}
function draw(below, mixed) {
  const word = below(6), ink = (word + 1 + below(5)) % 6, ask = mixed && below(2) === 1;
  const rest = [0, 1, 2, 3, 4, 5].filter((i) => i !== word && i !== ink);
  const c = [word, ink, rest.splice(below(4), 1)[0], rest.splice(below(3), 1)[0]];
  for (let i = 3; i > 0; i--) { const j = below(i + 1); [c[i], c[j]] = [c[j], c[i]]; }
  return { word, ink, ask, choices: c, answer: ask ? word : ink };
}
if (typeof module !== 'undefined') module.exports = { seeded, draw };
