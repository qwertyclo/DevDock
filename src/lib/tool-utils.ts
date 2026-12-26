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
  let password: string

  do {
    let candidate = ''
    for (let index = 0; index < length; index += 1) {
      candidate += alphabet[randomIndex(alphabet.length, cryptoSource)]
    }
    password = candidate
  } while (includeSymbols && !Array.from(password).some((character) => symbols.includes(character)))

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

export type HashAlgorithm = 'SHA-256' | 'SHA-384' | 'SHA-512'

export async function generateHash(
  input: string,
  algorithm: HashAlgorithm,
  cryptoSource: Pick<Crypto, 'subtle'> = globalThis.crypto,
): Promise<string> {
  const digest = await cryptoSource.subtle.digest(algorithm, new TextEncoder().encode(input))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function generateUuid(cryptoSource: Pick<Crypto, 'getRandomValues'>): string {
  const bytes = cryptoSource.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-')
}

export function generateUuids(
  count = 1,
  cryptoSource: Pick<Crypto, 'getRandomValues'> = globalThis.crypto,
): string[] {
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new RangeError('UUID count must be an integer between 1 and 100.')
  }

  return Array.from({ length: count }, () => generateUuid(cryptoSource))
}

export type TimestampMode =
  | 'seconds-to-date'
  | 'milliseconds-to-date'
  | 'date-to-seconds'
  | 'date-to-milliseconds'

export function convertTimestamp(input: string, mode: TimestampMode): string {
  const value = input.trim()
  if (!value) throw new Error('Enter a timestamp or ISO 8601 date.')

  if (mode === 'seconds-to-date' || mode === 'milliseconds-to-date') {
    if (!/^-?\d+(?:\.\d+)?$/.test(value)) {
      throw new Error('Enter a valid numeric timestamp.')
    }

    const numericValue = Number(value)
    const milliseconds = mode === 'seconds-to-date' ? numericValue * 1000 : numericValue
    return new Date(milliseconds).toISOString()
  }

  const isoDate = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:\d{2}))?$/i.exec(value)
  if (!isoDate) throw new Error('Enter a valid ISO 8601 date or a datetime with an explicit timezone.')

  const year = Number(isoDate[1])
  const month = Number(isoDate[2])
  const day = Number(isoDate[3])
  const monthEnd = new Date(0)
  monthEnd.setUTCFullYear(year, month, 0)
  if (month < 1 || month > 12 || day < 1 || day > monthEnd.getUTCDate()) {
    throw new Error('Enter a valid ISO 8601 date.')
  }

  const hour = isoDate[4] === undefined ? undefined : Number(isoDate[4])
  const minute = Number(isoDate[5] ?? '0')
  const second = Number(isoDate[6] ?? '0')
  if (hour !== undefined && (hour > 23 || minute > 59 || second > 59)) {
    throw new Error('Enter a valid ISO 8601 time.')
  }

  const timezone = isoDate[8]
  if (timezone && timezone.toUpperCase() !== 'Z') {
    const offset = timezone.slice(1).split(':')
    if (Number(offset[0]) > 23 || Number(offset[1]) > 59) {
      throw new Error('Enter a valid ISO 8601 timezone offset.')
    }
  }

  const milliseconds = Date.parse(value)
  if (!Number.isFinite(milliseconds)) throw new Error('Enter a valid ISO 8601 date.')
  return mode === 'date-to-seconds' ? String(Math.floor(milliseconds / 1000)) : String(milliseconds)
}
export type DecodedJwt = {
  header: Record<string, unknown>
  payload: Record<string, unknown>
}

function decodeBase64UrlJson(segment: string): Record<string, unknown> {
  if (!segment || !/^[A-Za-z0-9_-]+$/.test(segment)) {
    throw new Error('JWT header and payload must use Base64URL encoding.')
  }
  if (segment.length % 4 === 1) throw new Error('JWT contains an invalid Base64URL segment.')

  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const parsed: unknown = JSON.parse(decodeBase64(base64 + padding))

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('JWT header and payload must be JSON objects.')
  }
  return parsed as Record<string, unknown>
}

export function decodeJwt(token: string): DecodedJwt {
  const segments = token.trim().split('.')
  if (segments.length !== 3) {
    throw new Error('A compact JWT must contain three dot-separated segments.')
  }

  return {
    header: decodeBase64UrlJson(segments[0]!),
    payload: decodeBase64UrlJson(segments[1]!),
  }
}
