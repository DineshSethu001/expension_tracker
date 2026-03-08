import React from 'react'

export function SearchFilter({ filter, onChange, categories, subcategories }) {
  const { query, category, subcategory } = filter

  const categoryOptions = ['All', ...(categories || [])]
  const subcategoryOptions = ['All', ...(subcategories || [])]

  const update = (key) => (event) => {
    const value = event.target.value
    onChange({ ...filter, [key]: value })
  }

  return (
    <section className="panel">
      <h2>Search & Filter</h2>
      <div className="filter-grid">
        <label>
          Search
          <input
            value={query}
            onChange={update('query')}
            placeholder="Search by description, category, or subcategory"
          />
        </label>
        <label>
          Category
          <select value={category} onChange={update('category')}>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat === 'All' ? '' : cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>
        <label>
          Subcategory
          <select value={subcategory} onChange={update('subcategory')}>
            {subcategoryOptions.map((sub) => (
              <option key={sub} value={sub === 'All' ? '' : sub}>
                {sub}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
