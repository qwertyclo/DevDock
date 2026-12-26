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
import { defaultModes, tools } from './lib/tool-catalog'
import type { Category, ToolId, ToolMode } from './lib/tool-catalog'
import type { HashAlgorithm, TextCaseMode, TimestampMode } from './lib/tool-utils'
import { ToolCatalog } from './components/ToolCatalog'
import { ToolSidebar } from './components/ToolSidebar'
import { ToolWorkspace } from './components/ToolWorkspace'
import './App.css'

function App() {
  const [search, setSearch] = useState('')
  const [activeTool, setActiveTool] = useState<ToolId>('json')
  const [activeCategory, setActiveCategory] = useState<Category>('All tools')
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
  const [mode, setMode] = useState<ToolMode>('format')
  const [copied, setCopied] = useState(false)

  const selectedTool = tools.find((tool) => tool.id === activeTool) ?? tools[0]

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

  function toggleFavorite(id: ToolId) {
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

  return (
    <div className="app">
      <ToolSidebar activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      <main className="main">
        <header className="topbar">
          <div className="breadcrumbs">Workspace <span>/</span> <strong>{activeCategory}</strong></div>
          <div className="top-right">
            <span className="status-dot" aria-hidden="true" />
            All tools run in your browser
            <div className="top-avatar" aria-hidden="true">D</div>
          </div>
        </header>
        <div className="content">
          <ToolCatalog
            search={search}
            onSearchChange={setSearch}
            activeCategory={activeCategory}
            activeTool={activeTool}
            favoriteIds={favorites}
            filteredTools={filteredTools}
            onSelectTool={selectTool}
            onToggleFavorite={toggleFavorite}
          />
          <ToolWorkspace
            state={{
              tool: selectedTool,
              mode,
              input,
              output,
              error,
              success,
              passwordLength,
              includeSymbols,
              uuidCount,
              copied,
            }}
            actions={{
              onModeChange: setMode,
              onInputChange: setInput,
              onPasswordLengthChange: setPasswordLength,
              onIncludeSymbolsChange: setIncludeSymbols,
              onUuidCountChange: setUuidCount,
              onRun: () => void processTool(),
              onCopy: () => void copyOutput(),
              onClear: clearAll,
            }}
          />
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
