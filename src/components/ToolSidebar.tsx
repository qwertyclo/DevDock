import { categoryIcons, toolCategories, workspaceCategories } from '../lib/tool-catalog'
import type { Category } from '../lib/tool-catalog'

type ToolSidebarProps = {
  activeCategory: Category
  onCategoryChange: (category: Category) => void
}

function CategoryButton({
  category,
  active,
  icon,
  onClick,
}: {
  category: Category
  active: boolean
  icon: string
  onClick: (category: Category) => void
}) {
  return (
    <button
      type="button"
      className={'nav-item' + (active ? ' active' : '')}
      aria-pressed={active}
      onClick={() => onClick(category)}
    >
      <span aria-hidden="true">{icon}</span>
      {category}
    </button>
  )
}

export function ToolSidebar({ activeCategory, onCategoryChange }: ToolSidebarProps) {
  return (
    <>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">D</div>
          <span>dev<span className="brand-light">dock</span></span>
          <span className="version">BETA</span>
        </div>
        <div className="nav-label">WORKSPACE</div>
        {workspaceCategories.map((category) => (
          <CategoryButton
            key={category}
            category={category}
            active={activeCategory === category}
            icon={category === 'All tools' ? '⌘' : '☆'}
            onClick={onCategoryChange}
          />
        ))}
        <div className="nav-label category-label">CATEGORIES</div>
        {toolCategories.map((category) => (
          <CategoryButton
            key={category}
            category={category}
            active={activeCategory === category}
            icon={categoryIcons[category]}
            onClick={onCategoryChange}
          />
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

      <nav className="mobile-categories" aria-label="Tool categories">
        {[...workspaceCategories, ...toolCategories].map((category) => (
          <button
            key={category}
            type="button"
            className={activeCategory === category ? 'active' : ''}
            aria-pressed={activeCategory === category}
            onClick={() => onCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </nav>
    </>
  )
}
