import React, { useMemo } from 'react'
import { PieChart } from './PieChart'

const COLORS = ['#4f46e5', '#db2777', '#14b8a6', '#f97316', '#6366f1', '#22c55e', '#0ea5e9', '#f43f5e', '#eab308', '#8b5cf6']

export function MonthlyDashboard({ monthlyExpenses, monthlyTotal, formatMoney }) {
  const chartData = useMemo(() => {
    const totals = monthlyExpenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount
      return acc
    }, {})

    const sorted = Object.entries(totals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)

    const total = sorted.reduce((sum, [, value]) => sum + value, 0)

    return sorted.map(([category, value], idx) => ({
      label: category,
      value,
      color: COLORS[idx % COLORS.length],
      percent: total > 0 ? (value / total) * 100 : 0,
    }))
  }, [monthlyExpenses])

  return (
    <section className="panel">
      <h2>Monthly breakdown</h2>
      <div className="chart-row">
        <PieChart data={chartData} />
        <div className="chart-legend">
          {chartData.length === 0 ? (
            <p className="empty-state">No monthly data yet.</p>
          ) : (
            chartData.map((item) => (
              <div key={item.label} className="chart-legend-item">
                <span className="legend-color" style={{ background: item.color }} />
                <span className="legend-label">
                  {item.label} ({item.percent.toFixed(0)}%)
                </span>
                <span className="legend-value">{formatMoney(item.value)}</span>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="monthly-summary">
        <strong>Total this month:</strong> {formatMoney(monthlyTotal)}
      </div>
    </section>
  )
}
