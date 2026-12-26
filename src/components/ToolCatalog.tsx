import { ToolCard } from './ToolCard'
import type { Category, Tool, ToolId } from '../lib/tool-catalog'

type ToolCatalogProps = {
  search: string
  onSearchChange: (value: string) => void
  activeCategory: Category
  activeTool: ToolId
  favoriteIds: readonly string[]
  filteredTools: readonly Tool[]
  onSelectTool: (id: ToolId) => void
  onToggleFavorite: (id: ToolId) => void
}

export function ToolCatalog({
  search,
  onSearchChange,
  activeCategory,
  activeTool,
  favoriteIds,
  filteredTools,
  onSelectTool,
  onToggleFavorite,
}: ToolCatalogProps) {
  return (
    <>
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
            onChange={(event) => onSearchChange(event.target.value)}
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
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              selected={activeTool === tool.id}
              favorite={favoriteIds.includes(tool.id)}
              onSelect={onSelectTool}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
        {filteredTools.length === 0 && (
          <div className="empty-state" role="status">
            No tools found. Try another search or category.
          </div>
        )}
      </section>
    </>
  )
}
