// Carriage: a line as it's written, '[laugh] What did you say?', taken apart: what they do as they say it, and the words.
export const parseLine = (s) => { const m = /^\[(\w+)\]\s*/.exec(s); return m ? { tag: m[1], text: s.slice(m[0].length) } : { tag: null, text: s }; };
