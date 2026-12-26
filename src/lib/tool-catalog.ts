import type { HashAlgorithm, TextCaseMode, TimestampMode } from './tool-utils'

export const workspaceCategories = ['All tools', 'Favorites'] as const
export const toolCategories = ['Formatters', 'Encoders', 'Converters', 'Generators', 'Security'] as const
export type Category = (typeof workspaceCategories)[number] | (typeof toolCategories)[number]
export type ToolCategory = (typeof toolCategories)[number]

type ToolDefinition = {
  id: string
  name: string
  description: string
  category: ToolCategory
  icon: string
}

export const tools = [
  { id: 'json', name: 'JSON Formatter', description: 'Format, minify and validate JSON', category: 'Formatters', icon: '{ }' },
  { id: 'base64', name: 'Base64 Converter', description: 'Encode and decode UTF-8 text', category: 'Encoders', icon: '64' },
  { id: 'password', name: 'Password Generator', description: 'Generate random passwords with Web Crypto', category: 'Generators', icon: '✳' },
  { id: 'url', name: 'URL Encoder', description: 'Encode and decode URL components', category: 'Encoders', icon: '↗' },
  { id: 'text', name: 'Text Case Converter', description: 'Change text capitalization', category: 'Formatters', icon: 'Aa' },
  { id: 'uuid', name: 'UUID Generator', description: 'Create UUID version 4 identifiers', category: 'Generators', icon: '◇' },
  { id: 'timestamp', name: 'Timestamp Converter', description: 'Convert Unix timestamps and ISO dates', category: 'Converters', icon: '◷' },
  { id: 'hash', name: 'Hash Generator', description: 'Create SHA-256, SHA-384 and SHA-512 hashes', category: 'Security', icon: '#' },
  { id: 'jwt', name: 'JWT Decoder', description: 'Inspect token header and payload locally', category: 'Security', icon: 'JWT' },
] as const satisfies readonly ToolDefinition[]

export type Tool = (typeof tools)[number]
export type ToolId = Tool['id']
export type ToolMode =
  | 'format'
  | 'minify'
  | 'encode'
  | 'decode'
  | TextCaseMode
  | HashAlgorithm
  | TimestampMode

export const categories: readonly Category[] = [...workspaceCategories, ...toolCategories]

export const categoryIcons: Record<ToolCategory, string> = {
  Formatters: '{ }',
  Encoders: '↗',
  Converters: '◷',
  Generators: '✳',
  Security: '#',
}

export const textModes: { value: TextCaseMode; label: string }[] = [
  { value: 'uppercase', label: 'UPPERCASE' },
  { value: 'lowercase', label: 'lowercase' },
  { value: 'title', label: 'Title Case' },
  { value: 'sentence', label: 'Sentence case' },
]

export const hashModes: HashAlgorithm[] = ['SHA-256', 'SHA-384', 'SHA-512']

export const timestampModes: { value: TimestampMode; label: string }[] = [
  { value: 'seconds-to-date', label: 'Seconds → date' },
  { value: 'milliseconds-to-date', label: 'Milliseconds → date' },
  { value: 'date-to-seconds', label: 'Date → seconds' },
  { value: 'date-to-milliseconds', label: 'Date → milliseconds' },
]

export const defaultModes: Record<ToolId, ToolMode> = {
  json: 'format',
  base64: 'encode',
  password: 'encode',
  url: 'encode',
  text: 'uppercase',
  uuid: 'encode',
  timestamp: 'seconds-to-date',
  hash: 'SHA-256',
  jwt: 'decode',
}
