import { hashModes, textModes, timestampModes } from '../lib/tool-catalog'
import type { Tool, ToolMode } from '../lib/tool-catalog'

export type ToolWorkspaceState = {
  tool: Tool
  mode: ToolMode
  input: string
  output: string
  error: string
  success: string
  passwordLength: number
  includeSymbols: boolean
  uuidCount: number
  copied: boolean
}

export type ToolWorkspaceActions = {
  onModeChange: (mode: ToolMode) => void
  onInputChange: (input: string) => void
  onPasswordLengthChange: (length: number) => void
  onIncludeSymbolsChange: (enabled: boolean) => void
  onUuidCountChange: (count: number) => void
  onRun: () => void
  onCopy: () => void
  onClear: () => void
}

type ToolWorkspaceProps = {
  state: ToolWorkspaceState
  actions: ToolWorkspaceActions
}

export function ToolWorkspace({ state, actions }: ToolWorkspaceProps) {
  const {
    tool,
    mode,
    input,
    output,
    error,
    success,
    passwordLength,
    includeSymbols,
    uuidCount,
    copied,
  } = state
  const dateInputMode = mode === 'date-to-seconds' || mode === 'date-to-milliseconds'
  const inputPlaceholder =
    tool.id === 'jwt'
      ? 'Paste a three-part compact JWT here...'
      : tool.id === 'timestamp'
        ? dateInputMode
          ? 'Enter an ISO 8601 date, for example 2024-01-31T12:00:00Z'
          : 'Enter a Unix timestamp in seconds or milliseconds...'
        : 'Enter your data here...'

  return (
    <section className="workspace" aria-labelledby="workspace-heading">
      <div className="workspace-heading">
        <div>
          <div className="section-overline">TOOL WORKSPACE</div>
          <h2 id="workspace-heading">{tool.name}</h2>
          <p>{tool.description}</p>
        </div>
        <span className="ready-badge"><span aria-hidden="true" />Ready to use</span>
      </div>

      {tool.id === 'json' && (
        <div className="mode-buttons" role="group" aria-label="JSON mode">
          <button type="button" className={mode === 'format' ? 'mode-active' : ''} aria-pressed={mode === 'format'} onClick={() => actions.onModeChange('format')}>Format</button>
          <button type="button" className={mode === 'minify' ? 'mode-active' : ''} aria-pressed={mode === 'minify'} onClick={() => actions.onModeChange('minify')}>Minify</button>
        </div>
      )}
      {(tool.id === 'base64' || tool.id === 'url') && (
        <div className="mode-buttons" role="group" aria-label="Encode or decode">
          <button type="button" className={mode === 'encode' ? 'mode-active' : ''} aria-pressed={mode === 'encode'} onClick={() => actions.onModeChange('encode')}>Encode</button>
          <button type="button" className={mode === 'decode' ? 'mode-active' : ''} aria-pressed={mode === 'decode'} onClick={() => actions.onModeChange('decode')}>Decode</button>
        </div>
      )}
      {tool.id === 'text' && (
        <div className="mode-buttons" role="group" aria-label="Text case">
          {textModes.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={mode === value ? 'mode-active' : ''}
              aria-pressed={mode === value}
              onClick={() => actions.onModeChange(value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {tool.id === 'hash' && (
        <div className="mode-buttons" role="group" aria-label="Hash algorithm">
          {hashModes.map((algorithm) => (
            <button
              key={algorithm}
              type="button"
              className={mode === algorithm ? 'mode-active' : ''}
              aria-pressed={mode === algorithm}
              onClick={() => actions.onModeChange(algorithm)}
            >
              {algorithm}
            </button>
          ))}
        </div>
      )}
      {tool.id === 'timestamp' && (
        <div className="mode-buttons timestamp-modes" role="group" aria-label="Timestamp conversion">
          {timestampModes.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={mode === value ? 'mode-active' : ''}
              aria-pressed={mode === value}
              onClick={() => actions.onModeChange(value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {tool.id === 'password' && (
        <div className="password-settings">
          <label htmlFor="password-length">Password length: <strong>{passwordLength}</strong></label>
          <input
            id="password-length"
            type="range"
            min="8"
            max="64"
            value={passwordLength}
            onChange={(event) => actions.onPasswordLengthChange(Number(event.target.value))}
          />
          <label className="symbol-option">
            <input
              type="checkbox"
              checked={includeSymbols}
              onChange={(event) => actions.onIncludeSymbolsChange(event.target.checked)}
            />
            Include special characters
          </label>
        </div>
      )}
      {tool.id === 'uuid' && (
        <div className="password-settings uuid-settings">
          <label htmlFor="uuid-count">Number of UUIDs</label>
          <input
            id="uuid-count"
            type="number"
            min="1"
            max="100"
            step="1"
            value={uuidCount}
            onChange={(event) => actions.onUuidCountChange(Number(event.target.value))}
          />
          <span>Generate between 1 and 100 identifiers.</span>
        </div>
      )}
      {tool.id === 'jwt' && (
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
            onChange={(event) => actions.onInputChange(event.target.value)}
            placeholder={inputPlaceholder}
            disabled={tool.id === 'password' || tool.id === 'uuid'}
            spellCheck={false}
          />
        </div>
        <div className="editor-panel">
          <div className="panel-header">
            <label htmlFor="tool-output">OUTPUT</label>
            <button type="button" className="copy-button" onClick={actions.onCopy} disabled={!output}>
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
        <button type="button" className="run-button" onClick={actions.onRun}>
          Run tool <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="secondary-button" onClick={actions.onClear}>Clear all</button>
      </div>
    </section>
  )
}
