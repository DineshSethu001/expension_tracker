import React from 'react'
import { Link } from 'react-router-dom'
import { PieChart } from '../components/PieChart'

export function MonthlyBreakdown({
  monthlyExpenses,
  monthlyTotal,
  chartData,
  formatMoney,
  currency,
}) {
  return (
    <div className="monthly-page">
      <header className="page-header">
        <h2>Monthly Breakdown</h2>
        <Link className="page-nav" to="/">
          ← Daily view
        </Link>
      </header>

      <section className="panel">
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
      </section>

      <section className="panel">
        <h3>Monthly total</h3>
        <p className="monthly-total">
          {formatMoney(monthlyTotal)} {currency}
        </p>
        <p className="monthly-note">
          This view is based on expenses recorded for the current month.
        </p>
      </section>

      <section className="panel">
        <h3>Recent expenses</h3>
        <ul className="expense-list">
          {monthlyExpenses.map((expense) => (
            <li key={expense.id} className="expense-item">
              <div>
                <div className="expense-category">{expense.category}</div>
                <div className="expense-desc">
                  {expense.subcategory ? `${expense.subcategory} · ` : ''}
                  {expense.description}
                </div>
              </div>
              <div className="expense-amount">{formatMoney(expense.amount)}</div>
            </li>
          ))}
        </ul>
        {monthlyExpenses.length === 0 ? (
          <p className="empty-state">No expenses recorded for this month yet.</p>
        ) : null}
      </section>
    </div>
  )
}
