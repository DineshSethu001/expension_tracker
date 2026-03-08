import React, { useMemo, useState } from 'react'

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function YearlyDashboard({ expenses, formatMoney }) {
  const years = useMemo(() => {
    const set = new Set()
    expenses.forEach((expense) => set.add(expense.date.slice(0, 4)))
    const array = Array.from(set).sort((a, b) => Number(b) - Number(a))
    if (array.length === 0) return [new Date().getFullYear().toString()]
    return array
  }, [expenses])

  const [year, setYear] = useState(years[0])

  const monthlyTotals = useMemo(() => {
    const totals = Array(12).fill(0)
    expenses.forEach((expense) => {
      if (expense.date.startsWith(year)) {
        const month = Number(expense.date.slice(5, 7)) - 1
        totals[month] += expense.amount
      }
    })
    return totals
  }, [expenses, year])

  const maxValue = Math.max(...monthlyTotals, 1)

  return (
    <section className="panel yearly-panel">
      <h2>Yearly Analytics</h2>
      <div className="yearly-header">
        <label>
          Year
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="yearly-chart">
        {monthlyTotals.map((value, idx) => (
          <div key={idx} className="yearly-bar">
            <div className="yearly-bar__label">{MONTH_LABELS[idx]}</div>
            <div className="yearly-bar__track">
              <div
                className="yearly-bar__fill"
                style={{ width: `${(value / maxValue) * 100}%` }}
                title={formatMoney(value)}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="yearly-summary">
        <div>
          <strong>Total</strong>
        </div>
        <div>{formatMoney(monthlyTotals.reduce((a, b) => a + b, 0))}</div>
      </div>
    </section>
  )
}
