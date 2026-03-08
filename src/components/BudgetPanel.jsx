import React, { useState } from 'react'

export function BudgetPanel({
  budget,
  monthlyTotal,
  onChangeBudget,
  currency,
  currencies,
  onChangeCurrency,
  formatMoney,
}) {
  const [draft, setDraft] = useState(budget ? String(budget) : '')

  const handleSave = () => {
    const value = parseFloat(draft.replace(/[^0-9.]/g, ''))
    if (!Number.isNaN(value) && value >= 0) {
      onChangeBudget(value)
    }
  }

  const remaining = budget - monthlyTotal
  const percent = budget > 0 ? Math.min(100, (monthlyTotal / budget) * 100) : 0

  return (
    <section className="panel budget-panel">
      <h2>Monthly Budget</h2>
      <div className="budget-row">
        <label>
          Monthly budget
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="0"
            inputMode="decimal"
          />
        </label>
        <label>
          Currency
          <select value={currency} onChange={(e) => onChangeCurrency(e.target.value)}>
            {currencies.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={handleSave} disabled={draft.trim().length === 0}>
          Save
        </button>
      </div>

      <div className="budget-summary">
        <div className="budget-item">
          <span>Spent</span>
          <strong>{formatMoney(monthlyTotal)}</strong>
        </div>
        <div className="budget-item">
          <span>Remaining</span>
          <strong>{formatMoney(Math.max(0, remaining))}</strong>
        </div>
        <div className="budget-item">
          <span>Usage</span>
          <strong>{budget > 0 ? `${percent.toFixed(0)}%` : '-'}</strong>
        </div>
      </div>

      <div className="budget-bar">
        <div className="budget-bar-fill" style={{ width: `${percent}%` }} />
      </div>
    </section>
  )
}
