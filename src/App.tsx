
import { useMemo, useState } from 'react'
import './App.css'

type Tool = {
  id: string
  name: string
  description: string
  category: string
  icon: string
}

const tools: Tool[] = [
  { id: 'json', name: 'JSON Formatter', description: 'Format, minify and validate JSON', category: 'Formatters', icon: '{ }' },
  { id: 'base64', name: 'Base64 Converter', description: 'Encode and decode Base64 text', category: 'Encoders', icon: '64' },
  { id: 'password', name: 'Password Generator', description: 'Generate secure random passwords', category: 'Generators', icon: '✳' },
  { id: 'url', name: 'URL Encoder', description: 'Encode and decode URL components', category: 'Encoders', icon: '↗' },
  { id: 'text', name: 'Text Case Converter', description: 'Change text capitalization', category: 'Formatters', icon: 'Aa' },
]

const categories = ['All tools', 'Favorites', 'Formatters', 'Encoders', 'Generators']

function App() {
  const [search, setSearch] = useState('')
  const [activeTool, setActiveTool] = useState('json')
  const [activeCategory, setActiveCategory] = useState('All tools')
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('devdock-favorites') || '[]')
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
  const [mode, setMode] = useState('format')
  const [copied, setCopied] = useState(false)

  const selectedTool = tools.find((tool) => tool.id === activeTool)!

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesSearch = `${tool.name} ${tool.description} ${tool.category}`
        .toLowerCase()
        .includes(search.toLowerCase())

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
    localStorage.setItem('devdock-favorites', JSON.stringify(updated))
  }

  function selectTool(id: string) {
    setActiveTool(id)
    setOutput('')
    setError('')
    setSuccess('')
    setMode(id === 'json' ? 'format' : 'encode')
  }

  function processTool() {
    setError('')
    setSuccess('')
    setOutput('')
    setCopied(false)

    try {
      switch (activeTool) {
        case 'json': {
          const parsed = JSON.parse(input)

          if (mode === 'minify') {
            setOutput(JSON.stringify(parsed))
            setSuccess('JSON successfully minified.')
          } else {
            setOutput(JSON.stringify(parsed, null, 2))
            setSuccess('Valid JSON. Formatting successful.')
          }
          break
        }

        case 'base64': {
          if (mode === 'decode') {
            const binary = atob(input.trim())
            const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
            setOutput(new TextDecoder().decode(bytes))
          } else {
            const bytes = new TextEncoder().encode(input)
            let binary = ''
            bytes.forEach((byte) => binary += String.fromCharCode(byte))
            setOutput(btoa(binary))
          }
          setSuccess('Conversion completed.')
          break
        }

        case 'password': {
          const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
          const symbols = '!@#$%^&*()-_=+[]{}'
          const chars = includeSymbols ? letters + symbols : letters
          const random = new Uint32Array(passwordLength)
          crypto.getRandomValues(random)

          const password = Array.from(random)
            .map((number) => chars[number % chars.length])
            .join('')

          setOutput(password)
          setSuccess('Password generated.')
          break
        }

        case 'url': {
          setOutput(
            mode === 'decode'
              ? decodeURIComponent(input)
              : encodeURIComponent(input),
          )
          setSuccess('URL conversion completed.')
          break
        }

        case 'text': {
          let result = input

          if (mode === 'uppercase') result = input.toUpperCase()
          if (mode === 'lowercase') result = input.toLowerCase()
          if (mode === 'title') {
            result = input.replace(/\b\w/g, (letter) => letter.toUpperCase())
          }
          if (mode === 'sentence') {
            result = input.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (letter) => letter.toUpperCase())
          }

          setOutput(result)
          setSuccess('Text converted.')
          break
        }
      }
    } catch (err) {
      if (activeTool === 'json') {
        setError(err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON.')
      } else if (activeTool === 'base64') {
        setError('Invalid Base64 input. Check the text and try again.')
      } else if (activeTool === 'url') {
        setError('Invalid URL encoding. Check your input.')
      } else {
        setError('Something went wrong. Please try again.')
      }
    }
  }

  async function copyOutput() {
    if (!output) return

    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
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
            className={`nav-item ${activeCategory === category ? 'active' : ''}`}
            onClick={() => setActiveCategory(category)}
          >
            <span>{category === 'All tools' ? '⌘' : '☆'}</span>
            {category}
          </button>
        ))}

        <div className="nav-label category-label">CATEGORIES</div>

        {categories.slice(2).map((category, index) => (
          <button
            key={category}
            className={`nav-item ${activeCategory === category ? 'active' : ''}`}
            onClick={() => setActiveCategory(category)}
          >
            <span>{['{ }', '↗', '✳'][index]}</span>
            {category}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="github-card">
            <div className="github-icon">⌘</div>
            <strong>Open source</strong>
            <p>Built for developers, by developers.</p>
            <a href="https://github.com" target="_blank" rel="noreferrer">
              Visit GitHub ↗
            </a>
          </div>

          <div className="profile">
            <div className="avatar">D</div>
            <div>
              <strong>Developer</strong>
              <p>Local workspace</p>
            </div>
            <span className="profile-dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumbs">
            Workspace <span>/</span> <strong>{activeCategory}</strong>
          </div>
          <div className="top-right">
            <span className="status-dot" />
            All systems operational
            <div className="top-avatar">D</div>
          </div>
        </header>

        <div className="content">
          <section className="hero">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              YOUR DEVELOPER WORKSPACE
            </div>

            <h1>Everything you need.<br /><span>One workspace.</span></h1>

            <p className="hero-description">
              A collection of simple, powerful tools designed to make your
              development workflow faster.
            </p>

            <div className="search-box">
              <span className="search-icon">⌕</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search developer tools..."
              />
              <kbd>SEARCH</kbd>
            </div>
          </section>

          <section className="tools-section">
            <div className="section-heading">
              <div>
                <div className="section-overline">YOUR TOOLKIT</div>
                <h2>{activeCategory}</h2>
              </div>
              <span className="tool-count">{filteredTools.length} tools available</span>
            </div>

            <div className="tool-grid">
              {filteredTools.map((tool) => (
                <div
                  key={tool.id}
                  className={`tool-card ${activeTool === tool.id ? 'selected' : ''}`}
                >
                  <button
                    className="favorite-button"
                    title="Toggle favorite"
                    onClick={() => toggleFavorite(tool.id)}
                  >
                    {favorites.includes(tool.id) ? '★' : '☆'}
                  </button>

                  <button className="tool-card-main" onClick={() => selectTool(tool.id)}>
                    <div className="tool-icon">{tool.icon}</div>
                    <h3>{tool.name}</h3>
                    <p>{tool.description}</p>
                    <div className="tool-category">{tool.category}</div>
                  </button>
                </div>
              ))}
            </div>

            {filteredTools.length === 0 && (
              <div className="empty-state">
                No tools found. Try another search or category.
              </div>
            )}
          </section>

          <section className="workspace">
            <div className="workspace-heading">
              <div>
                <div className="section-overline">TOOL WORKSPACE</div>
                <h2>{selectedTool.name}</h2>
                <p>{selectedTool.description}</p>
              </div>
              <span className="ready-badge"><span /> Ready to use</span>
            </div>

            {activeTool === 'json' && (
              <div className="mode-buttons">
                <button className={mode === 'format' ? 'mode-active' : ''} onClick={() => setMode('format')}>
                  Format
                </button>
                <button className={mode === 'minify' ? 'mode-active' : ''} onClick={() => setMode('minify')}>
                  Minify
                </button>
              </div>
            )}

            {(activeTool === 'base64' || activeTool === 'url') && (
              <div className="mode-buttons">
                <button className={mode === 'encode' ? 'mode-active' : ''} onClick={() => setMode('encode')}>
                  Encode
                </button>
                <button className={mode === 'decode' ? 'mode-active' : ''} onClick={() => setMode('decode')}>
                  Decode
                </button>
              </div>
            )}

            {activeTool === 'text' && (
              <div className="mode-buttons">
                {[
                  ['uppercase', 'UPPERCASE'],
                  ['lowercase', 'lowercase'],
                  ['title', 'Title Case'],
                  ['sentence', 'Sentence case'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    className={mode === value ? 'mode-active' : ''}
                    onClick={() => setMode(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {activeTool === 'password' && (
              <div className="password-settings">
                <label htmlFor="length">
                  Password length: <strong>{passwordLength}</strong>
                </label>
                <input
                  id="length"
                  type="range"
                  min="8"
                  max="64"
                  value={passwordLength}
                  onChange={(e) => setPasswordLength(Number(e.target.value))}
                />
                <label className="symbol-option">
                  <input
                    type="checkbox"
                    checked={includeSymbols}
                    onChange={(e) => setIncludeSymbols(e.target.checked)}
                  />
                  Include special characters
                </label>
              </div>
            )}

            <div className="editor-grid">
              <div className="editor-panel">
                <div className="panel-header">
                  <span>INPUT</span>
                  <span className="panel-language">TEXT</span>
                </div>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter your data here..."
                  disabled={activeTool === 'password'}
                  spellCheck={false}
                />
              </div>

              <div className="editor-panel">
                <div className="panel-header">
                  <span>OUTPUT</span>
                  <button className="copy-button" onClick={copyOutput}>
                    {copied ? '✓ Copied' : 'Copy result'}
                  </button>
                </div>
                <textarea
                  value={output}
                  readOnly
                  placeholder="Your result will appear here..."
                  spellCheck={false}
                />
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">✓ {success}</div>}

            <div className="workspace-actions">
              <button className="run-button" onClick={processTool}>
                Run tool <span>→</span>
              </button>
              <button className="secondary-button" onClick={clearAll}>
                Clear all
              </button>
            </div>
          </section>

          <footer>
            <span>© 2026 DevDock</span>
            <span>Made for developers <span className="footer-heart">♥</span></span>
            <span>Open source project</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
