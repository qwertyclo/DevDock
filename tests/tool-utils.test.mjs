import assert from 'node:assert/strict'
import test from 'node:test'
import { categories, defaultModes, tools } from '../src/lib/tool-catalog.ts'
import {
  convertTextCase,
  convertUrl,
  convertTimestamp,
  decodeBase64,
  decodeJwt,
  encodeBase64,
  formatJson,
  generateHash,
  generateUuids,
  generatePassword,
  parseFavoriteIds,
} from '../src/lib/tool-utils.ts'

test('formats and minifies valid JSON', () => {
  assert.equal(formatJson('{"name":"DevDock","items":[1,2]}'), '{\n  "name": "DevDock",\n  "items": [\n    1,\n    2\n  ]\n}')
  assert.equal(formatJson('{"name":"DevDock","items":[1,2]}', true), '{"name":"DevDock","items":[1,2]}')
})

test('rejects invalid JSON', () => {
  assert.throws(() => formatJson('{"unfinished":'), SyntaxError)
})

test('Base64 round-trips UTF-8 text', () => {
  const original = 'DevDock — café 🌱'
  assert.equal(decodeBase64(encodeBase64(original)), original)
})

test('Base64 decoding rejects invalid UTF-8 bytes', () => {
  assert.throws(() => decodeBase64('/w=='), TypeError)
})

test('URL components encode and decode punctuation and spaces', () => {
  const original = 'hello world? value=100%'
  assert.equal(decodeURIComponent(convertUrl(original)), original)
  assert.equal(convertUrl('hello%20world', true), 'hello world')
  assert.throws(() => convertUrl('%', true), URIError)
})

test('text case conversion handles Unicode letters and sentence starts', () => {
  assert.equal(convertTextCase('élan vital - déjà vu', 'title'), 'Élan Vital - Déjà Vu')
  assert.equal(convertTextCase('hELLO. wORLD! café', 'sentence'), 'Hello. World! Café')
  assert.equal(convertTextCase('DevDock', 'lowercase'), 'devdock')
})

test('passwords follow the requested length and character set', () => {
  const password = generatePassword(32, false)
  assert.equal(password.length, 32)
  assert.match(password, /^[a-zA-Z0-9]+$/)
  const withSymbols = generatePassword(64, true)
  assert.equal(withSymbols.length, 64)
  assert.ok(Array.from(withSymbols).every((character) => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{}'.includes(character)))
})

test('included special characters are guaranteed in generated passwords', () => {
  const values = [...Array(8).fill(0), 62, ...Array(7).fill(0)]
  const cryptoSource = {
    getRandomValues(buffer) {
      buffer[0] = values.shift() ?? 0
      return buffer
    },
  }

  assert.equal(generatePassword(8, true, cryptoSource), '!aaaaaaa')
  assert.equal(values.length, 0)
})

test('password generation rejects invalid lengths', () => {
  assert.throws(() => generatePassword(7, false), RangeError)
  assert.throws(() => generatePassword(65, true), RangeError)
  assert.throws(() => generatePassword(8.5, false), RangeError)
})

test('password selection rejects out-of-range samples instead of using modulo bias', () => {
  const values = [0xffff_ffff, 3, ...Array(7).fill(0)]
  const cryptoSource = {
    getRandomValues(buffer) {
      buffer[0] = values.shift() ?? 0
      return buffer
    },
  }
  assert.equal(generatePassword(8, false, cryptoSource), 'daaaaaaa')
  assert.equal(values.length, 0)
})

test('favorite storage ignores malformed, unknown, and duplicate values', () => {
  assert.deepEqual(parseFavoriteIds('["json","unknown","json",4,"url"]', ['json', 'url']), ['json', 'url'])
  assert.deepEqual(parseFavoriteIds('{"json":true}', ['json']), [])
  assert.deepEqual(parseFavoriteIds('not json', ['json']), [])
  assert.deepEqual(parseFavoriteIds(null, ['json']), [])
})

test('generates valid unique UUID v4 values', () => {
  const values = generateUuids(20)
  assert.equal(values.length, 20)
  assert.equal(new Set(values).size, values.length)
  assert.ok(values.every((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)))
})

test('UUID generation enforces its count bounds', () => {
  assert.throws(() => generateUuids(0), RangeError)
  assert.throws(() => generateUuids(101), RangeError)
  assert.throws(() => generateUuids(1.5), RangeError)
})

test('computes SHA-2 hashes in lowercase hexadecimal', async () => {
  assert.equal(
    await generateHash('hello', 'SHA-256'),
    '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
  )
  assert.equal((await generateHash('DevDock', 'SHA-512')).length, 128)
})

test('converts seconds, milliseconds, and ISO dates', () => {
  assert.equal(convertTimestamp('1700000000', 'seconds-to-date'), '2023-11-14T22:13:20.000Z')
  assert.equal(convertTimestamp('1700000000789', 'milliseconds-to-date'), '2023-11-14T22:13:20.789Z')
  assert.equal(convertTimestamp('2023-11-14T22:13:20.789Z', 'date-to-seconds'), '1700000000')
  assert.equal(convertTimestamp('2023-11-14T22:13:20.789Z', 'date-to-milliseconds'), '1700000000789')
  assert.equal(convertTimestamp('2024-01-31', 'date-to-milliseconds'), '1706659200000')
})

test('timestamp conversion rejects empty and invalid values', () => {
  assert.throws(() => convertTimestamp(' ', 'seconds-to-date'), /Enter a timestamp/)
  assert.throws(() => convertTimestamp('not a date', 'milliseconds-to-date'), /valid numeric timestamp/)
  assert.throws(() => convertTimestamp('not a date', 'date-to-seconds'), /valid ISO 8601/)
  assert.throws(() => convertTimestamp('January 1, 2024', 'date-to-seconds'), /ISO 8601/)
  assert.throws(() => convertTimestamp('2024-02-31', 'date-to-seconds'), /valid ISO 8601 date/)
  assert.throws(() => convertTimestamp('2024-01-31T12:00:00', 'date-to-seconds'), /explicit timezone/)
  assert.throws(() => convertTimestamp('2024-01-31T12:00:00+25:00', 'date-to-seconds'), /timezone offset/)
  assert.throws(() => convertTimestamp('1e3', 'seconds-to-date'), /numeric timestamp/)
})

function base64UrlJson(value) {
  return encodeBase64(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

test('decodes JWT header and payload without depending on the signature', () => {
  const header = { alg: 'HS256', typ: 'JWT' }
  const payload = { sub: 'user-123', name: 'DevDock', admin: false }
  const token = [base64UrlJson(header), base64UrlJson(payload), 'not-verified'].join('.')
  assert.deepEqual(decodeJwt(token), { header, payload })
})

test('JWT decoding rejects malformed compact tokens and non-object payloads', () => {
  assert.throws(() => decodeJwt('only.two'), /three dot-separated/)
  assert.throws(() => decodeJwt('a.b.c'), /invalid Base64URL/)
  const scalarPayload = [base64UrlJson({ alg: 'none' }), base64UrlJson('value'), ''].join('.')
  assert.throws(() => decodeJwt(scalarPayload), /JSON objects/)
})

test('tool registry has unique, categorized tools with a default mode', () => {
  const ids = tools.map((tool) => tool.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(tools.length, 9)
  for (const tool of tools) {
    assert.ok(categories.includes(tool.category), tool.name + ' has a listed category')
    assert.ok(Object.hasOwn(defaultModes, tool.id), tool.name + ' has a default mode')
  }
})
