// TinyModel uses GPT-2 byte-level BPE followed by its own 10k-token mapping.
export function makeTokenizer(data) {
  const vocabulary = new Map(data.vocabulary.map((token, id) => [token, id]));
  const ranks = new Map(data.merges.map((pair, rank) => [pair, rank]));
  const maxPiece = data.merges.reduce((longest, pair) => Math.max(longest, pair.length - 1), 1);
  const byteChars = [];
  let extra = 256;
  for (let b = 0; b < 256; ++b) {
    const printable = (b >= 33 && b <= 126) || (b >= 161 && b <= 172) || b >= 174;
    byteChars[b] = String.fromCodePoint(printable ? b : extra++);
  }
  const special = new Set(data.special);
  const splitSpecial = new RegExp("(" + data.special.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g");
  const words = /'s|'t|'re|'ve|'m|'ll|'d| ?[a-zA-Z]+| ?[0-9]+| ?[^\sA-Za-z0-9]+|\s+(?!\S)|\s+/g;
  const unknown = vocabulary.get("[UNK]");
  const cache = new Map();

  function pieces(word) {
    if (cache.has(word)) return cache.get(word);
    let parts = Array.from(word, (c) => byteChars[c.charCodeAt(0)]);
    while (parts.length > 1) {
      let best = Infinity,
        left,
        right;
      for (let i = 1; i < parts.length; i++) {
        const rank = ranks.get(parts[i - 1] + " " + parts[i]);
        if (rank < best) {
          best = rank;
          left = parts[i - 1];
          right = parts[i];
        }
      }
      if (best === Infinity) break;
      const merged = [];
      for (let i = 0; i < parts.length; i++) {
        if (parts[i] === left && parts[i + 1] === right) {
          merged.push(left + right);
          i++;
        } else merged.push(parts[i]);
      }
      parts = merged;
    }
    const ids = parts.map((s) => vocabulary.get(s) ?? unknown);
    if (cache.size > 4096) cache.clear();
    cache.set(word, ids);
    return ids;
  }

  function encode(raw, tables, limit) {
    if (/[â€»«]/u.test(raw)) throw Error("TinyModel’s original tokenizer filters out â, €, » and «. Please rephrase that part of the prompt.");
    const ascii = raw.replace(/[^\x00-\x7f]/gu, (c) => {
      const n = c.codePointAt(0);
      return tables[n >>> 8]?.[n & 255] ?? "";
    });
    const clean = ascii
      .replace(/\t/g, "  ")
      .replace(/\s+\n/g, "\n")
      .replace(/\n{2,}/g, "\n")
      .replace(/ +/g, " ");
    if (!clean.length) throw Error("TinyModel’s tokenizer found no input tokens. Enter some text it can represent.");
    const tooLong = () => Error("This prompt exceeds TinyModel’s " + limit + "-token context (including [BEGIN]). Shorten it and run again.");
    if (clean.length > (limit - 1) * maxPiece) throw tooLong();
    const ids = [vocabulary.get("[BEGIN]")];
    for (const part of clean.split(splitSpecial)) {
      if (special.has(part)) ids.push(vocabulary.get(part) ?? unknown);
      else
        for (const word of part.matchAll(words)) {
          ids.push(...pieces(word[0]));
          if (ids.length > limit) break;
        }
      if (ids.length > limit) throw tooLong();
    }
    return ids;
  }
  return { encode, labels: data.labels };
}
