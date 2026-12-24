function foldSearchText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\u0640\u200c\u200d]/g, " ")
    .replace(/[يىۍ]/gu, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ی")
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

/** Canonical text for substring matching: no case, diacritics, spacing or punctuation. */
export function normalizeSearchText(value: string) {
  return foldSearchText(value).replace(/[^\p{L}\p{N}]/gu, "");
}

/** Canonical query words, used to match multi-word queries across labels and titles. */
export function tokenizeSearchQuery(value: string) {
  return foldSearchText(value)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}
