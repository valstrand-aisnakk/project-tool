const CHAR_MAP: Record<string, string> = {
  å: "a",
  ø: "o",
  æ: "ae",
  Å: "a",
  Ø: "o",
  Æ: "ae",
}

export function slugify(input: string): string {
  return input
    .replace(/[åøæÅØÆ]/g, (ch) => CHAR_MAP[ch] ?? ch)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
}

export function randomSuffix(length = 4): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let out = ""
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}
