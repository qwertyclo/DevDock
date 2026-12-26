import type { Tool, ToolId } from '../lib/tool-catalog'

type ToolCardProps = {
  tool: Tool
  selected: boolean
  favorite: boolean
  onSelect: (id: ToolId) => void
  onToggleFavorite: (id: ToolId) => void
}

export function ToolCard({ tool, selected, favorite, onSelect, onToggleFavorite }: ToolCardProps) {
  return (
    <div className={'tool-card' + (selected ? ' selected' : '')}>
      <button
        type="button"
        className="favorite-button"
        aria-label={(favorite ? 'Remove ' : 'Add ') + tool.name + (favorite ? ' from favorites' : ' to favorites')}
        aria-pressed={favorite}
        onClick={() => onToggleFavorite(tool.id)}
      >
        {favorite ? '★' : '☆'}
      </button>
      <button
        type="button"
        className="tool-card-main"
        aria-pressed={selected}
        onClick={() => onSelect(tool.id)}
      >
        <div className="tool-icon" aria-hidden="true">{tool.icon}</div>
        <h3>{tool.name}</h3>
        <p>{tool.description}</p>
        <div className="tool-category">{tool.category}</div>
      </button>
    </div>
  )
}
