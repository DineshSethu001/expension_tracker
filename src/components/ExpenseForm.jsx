import React, { useState } from 'react'
import { FaPlus, FaTag } from 'react-icons/fa'

export function ExpenseForm({
  categories,
  subcategories,
  form,
  onChangeField,
  onSubmit,
  onClear,
  onAddSubcategory,
}) {
  const [newSub, setNewSub] = useState('')

  const handleAddSub = () => {
    const next = newSub.trim()
    if (!next) return
    onAddSubcategory(next)
    setNewSub('')
  }

  return (
    <section className="panel">
      <h2>Add an Expense</h2>
      <form className="form" onSubmit={onSubmit}>
        <label>
          Date
          <input type="date" value={form.date} onChange={onChangeField('date')} required />
        </label>
        <label>
          Category
          <select value={form.category} onChange={onChangeField('category')}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sub‑category
          <div className="subcat-row">
            <select value={form.subcategory} onChange={onChangeField('subcategory')}>
              <option value="">(none)</option>
              {(subcategories || []).map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
            <div className="subcat-add">
              <input
                value={newSub}
                onChange={(e) => setNewSub(e.target.value)}
                placeholder="Add subcategory"
              />
              <button type="button" onClick={handleAddSub}>
                <FaPlus />
              </button>
            </div>
          </div>
        </label>
        <label>
          Description
          <input
            value={form.description}
            onChange={onChangeField('description')}
            placeholder="e.g. weekly groceries"
            required
          />
        </label>
        <label>
          Amount
          <input
            value={form.amount}
            onChange={onChangeField('amount')}
            placeholder="0.00"
            inputMode="decimal"
            required
          />
        </label>
        <div className="form-actions">
          <button type="submit">
            <FaTag style={{ marginRight: 6 }} />
            Add expense
          </button>
          <button type="button" className="secondary" onClick={onClear}>
            Clear all
          </button>
        </div>
      </form>
    </section>
  )
}
