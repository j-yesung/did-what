const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const RIEUL_FINAL = 8;

const getFinalConsonant = (word: string) => {
  const code = word.charCodeAt(word.length - 1);
  return code < HANGUL_START || code > HANGUL_END ? 0 : (code - HANGUL_START) % 28;
};

export const getDirectionParticle = (word: string) => {
  const final = getFinalConsonant(word);
  return final === 0 || final === RIEUL_FINAL ? "로" : "으로";
};

export const getSubjectParticle = (word: string) => (getFinalConsonant(word) ? "이" : "가");
