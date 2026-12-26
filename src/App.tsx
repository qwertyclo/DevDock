import { useMemo, useState } from 'react'
import {
  convertTextCase,
  convertTimestamp,
  convertUrl,
  decodeBase64,
  decodeJwt,
  encodeBase64,
  formatJson,
  generateHash,
  generatePassword,
  generateUuids,
  parseFavoriteIds,
} from './lib/tool-utils'
import type { HashAlgorithm, TextCaseMode, TimestampMode } from './lib/tool-utils'
import './App.css'

type Tool = {
  id: string
  name: string
  description: string
  category: string
  icon: string
}

const tools = [
  { id: 'json', name: 'JSON Formatter', description: 'Format, minify and validate JSON', category: 'Formatters', icon: '{ }' },
  { id: 'base64', name: 'Base64 Converter', description: 'Encode and decode UTF-8 text', category: 'Encoders', icon: '64' },
  { id: 'password', name: 'Password Generator', description: 'Generate random passwords with Web Crypto', category: 'Generators', icon: '✳' },
  { id: 'url', name: 'URL Encoder', description: 'Encode and decode URL components', category: 'Encoders', icon: '↗' },
  { id: 'text', name: 'Text Case Converter', description: 'Change text capitalization', category: 'Formatters', icon: 'Aa' },
  { id: 'uuid', name: 'UUID Generator', description: 'Create UUID version 4 identifiers', category: 'Generators', icon: '◇' },
  { id: 'timestamp', name: 'Timestamp Converter', description: 'Convert Unix timestamps and ISO dates', category: 'Converters', icon: '◷' },
  { id: 'hash', name: 'Hash Generator', description: 'Create SHA-256, SHA-384 and SHA-512 hashes', category: 'Security', icon: '#' },
  { id: 'jwt', name: 'JWT Decoder', description: 'Inspect token header and payload locally', category: 'Security', icon: 'JWT' },
] as const satisfies readonly Tool[]

type ToolId = (typeof tools)[number]['id']
type Mode =
  | 'format'
  | 'minify'
  | 'encode'
  | 'decode'
  | TextCaseMode
  | HashAlgorithm
  | TimestampMode

const categories = ['All tools', 'Favorites', 'Formatters', 'Encoders', 'Converters', 'Generators', 'Security']
const categoryIcons: Record<string, string> = {
  Formatters: '{ }',
  Encoders: '↗',
  Converters: '◷',
  Generators: '✳',
  Security: '#',
}
const textModes: { value: TextCaseMode; label: string }[] = [
  { value: 'uppercase', label: 'UPPERCASE' },
  { value: 'lowercase', label: 'lowercase' },
  { value: 'title', label: 'Title Case' },
  { value: 'sentence', label: 'Sentence case' },
]
const hashModes: HashAlgorithm[] = ['SHA-256', 'SHA-384', 'SHA-512']
const timestampModes: { value: TimestampMode; label: string }[] = [
  { value: 'seconds-to-date', label: 'Seconds → date' },
  { value: 'milliseconds-to-date', label: 'Milliseconds → date' },
  { value: 'date-to-seconds', label: 'Date → seconds' },
  { value: 'date-to-milliseconds', label: 'Date → milliseconds' },
]
const defaultModes: Record<ToolId, Mode> = {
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

function App() {
  const [search, setSearch] = useState('')
  const [activeTool, setActiveTool] = useState<ToolId>('json')
  const [activeCategory, setActiveCategory] = useState('All tools')
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return parseFavoriteIds(localStorage.getItem('devdock-favorites'), tools.map((tool) => tool.id))
    } catch {
      return []
    }
  })
  const [input, setInput] = useState('{\n  "name": "DevDock",\n  "version": "1.0.0"\n}')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [passwordLength, setPasswordLength] = useState(16)
  const [includeSymbols, setIncludeSymbols] = useState(true)
  const [uuidCount, setUuidCount] = useState(1)
  const [mode, setMode] = useState<Mode>('format')
  const [copied, setCopied] = useState(false)

  const selectedTool = tools.find((tool) => tool.id === activeTool) ?? tools[0]!

  const filteredTools = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return tools.filter((tool) => {
      const matchesSearch = [tool.name, tool.description, tool.category]
        .join(' ')
        .toLowerCase()
        .includes(normalizedSearch)
      const matchesCategory =
        activeCategory === 'All tools' ||
        (activeCategory === 'Favorites'
          ? favorites.includes(tool.id)
          : tool.category === activeCategory)
      return matchesSearch && matchesCategory
    })
  }, [search, activeCategory, favorites])

  function toggleFavorite(id: string) {
    const updated = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id]
    setFavorites(updated)
    try {
      localStorage.setItem('devdock-favorites', JSON.stringify(updated))
    } catch {
      // Keep this session usable when browser storage is unavailable.
    }
  }

  function selectTool(id: ToolId) {
    setActiveTool(id)
    setOutput('')
    setError('')
    setSuccess('')
    setCopied(false)
    setMode(defaultModes[id])
  }

  async function processTool() {
    setError('')
    setSuccess('')
    setOutput('')
    setCopied(false)

    try {
      switch (activeTool) {
        case 'json':
          setOutput(formatJson(input, mode === 'minify'))
          setSuccess(mode === 'minify' ? 'JSON successfully minified.' : 'Valid JSON. Formatting successful.')
          break
        case 'base64':
          setOutput(mode === 'decode' ? decodeBase64(input) : encodeBase64(input))
          setSuccess('Conversion completed.')
          break
        case 'password':
          setOutput(generatePassword(passwordLength, includeSymbols))
          setSuccess('Password generated in this browser.')
          break
        case 'url':
          setOutput(convertUrl(input, mode === 'decode'))
          setSuccess('URL conversion completed.')
          break
        case 'text':
          setOutput(convertTextCase(input, mode as TextCaseMode))
          setSuccess('Text converted.')
          break
        case 'uuid':
          setOutput(generateUuids(uuidCount).join('\n'))
          setSuccess(uuidCount + (uuidCount === 1 ? ' UUID generated.' : ' UUIDs generated.'))
          break
        case 'timestamp':
          setOutput(convertTimestamp(input, mode as TimestampMode))
          setSuccess('Timestamp converted.')
          break
        case 'hash':
          setOutput(await generateHash(input, mode as HashAlgorithm))
          setSuccess(mode + ' hash computed locally.')
          break
        case 'jwt': {
          const decoded = decodeJwt(input)
          setOutput(JSON.stringify(decoded, null, 2))
          setSuccess('Decoded locally. The signature was not verified.')
          break
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Please check your input and try again.'
      if (activeTool === 'json') {
        setError('Invalid JSON: ' + message)
      } else if (activeTool === 'base64') {
        setError('Invalid Base64 or UTF-8 input. ' + message)
      } else if (activeTool === 'url') {
        setError('Invalid URL encoding. ' + message)
      } else if (activeTool === 'password' || activeTool === 'uuid' || activeTool === 'hash') {
        setError('This browser could not complete the secure operation. ' + message)
      } else {
        setError(message)
      }
    }
  }

  async function copyOutput() {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Could not copy. Check browser permissions.')
    }
  }

  function clearAll() {
    setInput('')
    setOutput('')
    setError('')
    setSuccess('')
    setCopied(false)
  }

  const dateInputMode = mode === 'date-to-seconds' || mode === 'date-to-milliseconds'
  const inputPlaceholder =
    activeTool === 'jwt'
      ? 'Paste a three-part compact JWT here...'
      : activeTool === 'timestamp'
        ? dateInputMode ? 'Enter an ISO 8601 date, for example 2024-01-31T12:00:00Z' : 'Enter a Unix timestamp in seconds or milliseconds...'
        : 'Enter your data here...'

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">D</div>
          <span>dev<span className="brand-light">dock</span></span>
          <span className="version">BETA</span>
        </div>
        <div className="nav-label">WORKSPACE</div>
        {categories.slice(0, 2).map((category) => (
          <button
            key={category}
            type="button"
            className={'nav-item' + (activeCategory === category ? ' active' : '')}
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
          >
            <span aria-hidden="true">{category === 'All tools' ? '⌘' : '☆'}</span>
            {category}
          </button>
        ))}
        <div className="nav-label category-label">CATEGORIES</div>
        {categories.slice(2).map((category) => (
          <button
            key={category}
            type="button"
            className={'nav-item' + (activeCategory === category ? ' active' : '')}
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
          >
            <span aria-hidden="true">{categoryIcons[category]}</span>
            {category}
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="github-card">
            <div className="github-icon" aria-hidden="true">⌘</div>
            <strong>Open source</strong>
            <p>Built for developers, by developers.</p>
            <a href="https://github.com/qwertyclo/DevDock" target="_blank" rel="noreferrer">
              View project on GitHub ↗
            </a>
          </div>
          <div className="profile">
            <div className="avatar" aria-hidden="true">D</div>
            <div><strong>Developer</strong><p>Local workspace</p></div>
            <span className="profile-dots" aria-hidden="true">•••</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumbs">Workspace <span>/</span> <strong>{activeCategory}</strong></div>
          <div className="top-right">
            <span className="status-dot" aria-hidden="true" />
            All tools run in your browser
            <div className="top-avatar" aria-hidden="true">D</div>
          </div>
        </header>

        <nav className="mobile-categories" aria-label="Tool categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={activeCategory === category ? 'active' : ''}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </nav>

        <div className="content">
          <section className="hero">
            <div className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />YOUR DEVELOPER WORKSPACE</div>
            <h1>Everything you need.<br /><span>One workspace.</span></h1>
            <p className="hero-description">
              A practical toolkit for everyday development tasks. Your input stays in this browser.
            </p>
            <div className="search-box">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                aria-label="Search developer tools"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search developer tools..."
              />
              <kbd aria-hidden="true">SEARCH</kbd>
            </div>
          </section>

          <section className="tools-section" aria-labelledby="tools-heading">
            <div className="section-heading">
              <div>
                <div className="section-overline">YOUR TOOLKIT</div>
                <h2 id="tools-heading">{activeCategory}</h2>
              </div>
              <span className="tool-count">{filteredTools.length} tools available</span>
            </div>
            <div className="tool-grid">
              {filteredTools.map((tool) => {
                const isFavorite = favorites.includes(tool.id)
                return (
                  <div key={tool.id} className={'tool-card' + (activeTool === tool.id ? ' selected' : '')}>
                    <button
                      type="button"
                      className="favorite-button"
                      aria-label={(isFavorite ? 'Remove ' : 'Add ') + tool.name + (isFavorite ? ' from favorites' : ' to favorites')}
                      aria-pressed={isFavorite}
                      onClick={() => toggleFavorite(tool.id)}
                    >
                      {isFavorite ? '★' : '☆'}
                    </button>
                    <button
                      type="button"
                      className="tool-card-main"
                      aria-pressed={activeTool === tool.id}
                      onClick={() => selectTool(tool.id)}
                    >
                      <div className="tool-icon" aria-hidden="true">{tool.icon}</div>
                      <h3>{tool.name}</h3>
                      <p>{tool.description}</p>
                      <div className="tool-category">{tool.category}</div>
                    </button>
                  </div>
                )
              })}
            </div>
            {filteredTools.length === 0 && (
              <div className="empty-state" role="status">
                No tools found. Try another search or category.
              </div>
            )}
          </section>

          <section className="workspace" aria-labelledby="workspace-heading">
            <div className="workspace-heading">
              <div>
                <div className="section-overline">TOOL WORKSPACE</div>
                <h2 id="workspace-heading">{selectedTool.name}</h2>
                <p>{selectedTool.description}</p>
              </div>
              <span className="ready-badge"><span aria-hidden="true" />Ready to use</span>
            </div>

            {activeTool === 'json' && (
              <div className="mode-buttons" role="group" aria-label="JSON mode">
                <button type="button" className={mode === 'format' ? 'mode-active' : ''} aria-pressed={mode === 'format'} onClick={() => setMode('format')}>Format</button>
                <button type="button" className={mode === 'minify' ? 'mode-active' : ''} aria-pressed={mode === 'minify'} onClick={() => setMode('minify')}>Minify</button>
              </div>
            )}
            {(activeTool === 'base64' || activeTool === 'url') && (
              <div className="mode-buttons" role="group" aria-label="Encode or decode">
                <button type="button" className={mode === 'encode' ? 'mode-active' : ''} aria-pressed={mode === 'encode'} onClick={() => setMode('encode')}>Encode</button>
                <button type="button" className={mode === 'decode' ? 'mode-active' : ''} aria-pressed={mode === 'decode'} onClick={() => setMode('decode')}>Decode</button>
              </div>
            )}
            {activeTool === 'text' && (
              <div className="mode-buttons" role="group" aria-label="Text case">
                {textModes.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    className={mode === value ? 'mode-active' : ''}
                    aria-pressed={mode === value}
                    onClick={() => setMode(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {activeTool === 'hash' && (
              <div className="mode-buttons" role="group" aria-label="Hash algorithm">
                {hashModes.map((algorithm) => (
                  <button
                    key={algorithm}
                    type="button"
                    className={mode === algorithm ? 'mode-active' : ''}
                    aria-pressed={mode === algorithm}
                    onClick={() => setMode(algorithm)}
                  >
                    {algorithm}
                  </button>
                ))}
              </div>
            )}
            {activeTool === 'timestamp' && (
              <div className="mode-buttons timestamp-modes" role="group" aria-label="Timestamp conversion">
                {timestampModes.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    className={mode === value ? 'mode-active' : ''}
                    aria-pressed={mode === value}
                    onClick={() => setMode(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {activeTool === 'password' && (
              <div className="password-settings">
                <label htmlFor="password-length">Password length: <strong>{passwordLength}</strong></label>
                <input
                  id="password-length"
                  type="range"
                  min="8"
                  max="64"
                  value={passwordLength}
                  onChange={(event) => setPasswordLength(Number(event.target.value))}
                />
                <label className="symbol-option">
                  <input
                    type="checkbox"
                    checked={includeSymbols}
                    onChange={(event) => setIncludeSymbols(event.target.checked)}
                  />
                  Include special characters
                </label>
              </div>
            )}
            {activeTool === 'uuid' && (
              <div className="password-settings uuid-settings">
                <label htmlFor="uuid-count">Number of UUIDs</label>
                <input
                  id="uuid-count"
                  type="number"
                  min="1"
                  max="100"
                  step="1"
                  value={uuidCount}
                  onChange={(event) => setUuidCount(Number(event.target.value))}
                />
                <span>Generate between 1 and 100 identifiers.</span>
              </div>
            )}
            {activeTool === 'jwt' && (
              <p className="security-note" role="note">
                Decodes the header and payload locally. The signature is not verified, so this does not establish that a token is authentic.
              </p>
            )}

            <div className="editor-grid">
              <div className="editor-panel">
                <div className="panel-header">
                  <label htmlFor="tool-input">INPUT</label>
                  <span className="panel-language">TEXT</span>
                </div>
                <textarea
                  id="tool-input"
                  aria-label="Tool input"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={inputPlaceholder}
                  disabled={activeTool === 'password' || activeTool === 'uuid'}
                  spellCheck={false}
                />
              </div>
              <div className="editor-panel">
                <div className="panel-header">
                  <label htmlFor="tool-output">OUTPUT</label>
                  <button type="button" className="copy-button" onClick={copyOutput} disabled={!output}>
                    {copied ? '✓ Copied' : 'Copy result'}
                  </button>
                </div>
                <textarea
                  id="tool-output"
                  aria-label="Tool output"
                  value={output}
                  readOnly
                  placeholder="Your result will appear here..."
                  spellCheck={false}
                />
              </div>
            </div>

            {error && <div className="error-message" role="alert">{error}</div>}
            {success && <div className="success-message" role="status">{success}</div>}
            <div className="workspace-actions">
              <button type="button" className="run-button" onClick={() => void processTool()}>
                Run tool <span aria-hidden="true">→</span>
              </button>
              <button type="button" className="secondary-button" onClick={clearAll}>Clear all</button>
            </div>
          </section>

          <footer>
            <span>© 2026 DevDock</span>
            <span>Made for developers <span className="footer-heart" aria-hidden="true">♥</span></span>
            <span>Open source project</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
