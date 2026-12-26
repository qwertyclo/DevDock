export type TextCaseMode = 'uppercase' | 'lowercase' | 'title' | 'sentence'

const lettersAndDigits = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const symbols = '!@#$%^&*()-_=+[]{}'
const randomRange = 0x1_0000_0000

export function formatJson(input: string, minify = false): string {
  const parsed: unknown = JSON.parse(input)
  return JSON.stringify(parsed, null, minify ? undefined : 2)
}

export function encodeBase64(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export function decodeBase64(input: string): string {
  const binary = atob(input.trim())
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

export function convertUrl(input: string, decode = false): string {
  return decode ? decodeURIComponent(input) : encodeURIComponent(input)
}

export function convertTextCase(input: string, mode: TextCaseMode): string {
  switch (mode) {
    case 'uppercase':
      return input.toUpperCase()
    case 'lowercase':
      return input.toLowerCase()
    case 'title':
      return input.toLowerCase().replace(
        /(^|[\s\-–—/([{“"'’])(\p{L})/gu,
        (_match, prefix: string, letter: string) => prefix + letter.toUpperCase(),
      )
    case 'sentence':
      return input.toLowerCase().replace(
        /(^\s*|[.!?]\s+)(\p{L})/gu,
        (_match, prefix: string, letter: string) => prefix + letter.toUpperCase(),
      )
  }
}

function randomIndex(maxExclusive: number, cryptoSource: Pick<Crypto, 'getRandomValues'>): number {
  const limit = randomRange - (randomRange % maxExclusive)
  const sample = new Uint32Array(1)
  do {
    cryptoSource.getRandomValues(sample)
  } while (sample[0]! >= limit)
  return sample[0]! % maxExclusive
}

export function generatePassword(
  length: number,
  includeSymbols: boolean,
  cryptoSource: Pick<Crypto, 'getRandomValues'> = globalThis.crypto,
): string {
  if (!Number.isInteger(length) || length < 8 || length > 64) {
    throw new RangeError('Password length must be an integer between 8 and 64.')
  }

  const alphabet = includeSymbols ? lettersAndDigits + symbols : lettersAndDigits
  let password = ''
  for (let index = 0; index < length; index += 1) {
    password += alphabet[randomIndex(alphabet.length, cryptoSource)]
  }
  return password
}

export function parseFavoriteIds(storedValue: string | null, validIds: readonly string[]): string[] {
  if (!storedValue) return []
  try {
    const parsed: unknown = JSON.parse(storedValue)
    if (!Array.isArray(parsed)) return []
    const allowedIds = new Set(validIds)
    return [...new Set(parsed.filter(
      (value): value is string => typeof value === 'string' && allowedIds.has(value),
    ))]
  } catch {
    return []
  }
}
