import React from 'react'
import { FaFolderPlus, FaFolder } from 'react-icons/fa'

export function CategorySidebar({
  categories,
  totalsByCategory,
  newCategory,
  onNewCategoryChange,
  onAddCategory,
  formatMoney,
}) {
  return (
    <aside className="sidebar" aria-label="Categories">
      <h2>
        <FaFolder /> Monthly usage
      </h2>
      <ul className="category-list">
        {categories.map((category) => (
          <li key={category} className="category-item">
            <span className="category-title">{category}</span>
            <span className="category-total">
              {formatMoney(totalsByCategory[category] || 0)}
            </span>
          </li>
        ))}
      </ul>

      <div className="add-category">
        <h3>
          <FaFolderPlus /> New category
        </h3>
        <div className="category-form">
          <input
            value={newCategory}
            onChange={(e) => onNewCategoryChange(e.target.value)}
            placeholder="New category"
          />
          <button type="button" onClick={onAddCategory}>
            Add
          </button>
        </div>
      </div>
    </aside>
  )
}
