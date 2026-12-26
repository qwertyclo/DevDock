import assert from 'node:assert/strict'
import test from 'node:test'
import {
  convertTextCase,
  convertUrl,
  decodeBase64,
  encodeBase64,
  formatJson,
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
  assert.match(withSymbols, /^[a-zA-Z0-9!@#$%^&*()\-_=+\[\]{}]+$/)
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
