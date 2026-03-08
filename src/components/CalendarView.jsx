import React, { useMemo, useState } from 'react'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

export function CalendarView({ expenses, formatMoney }) {
  const now = new Date()
  const [yearMonth, setYearMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
  const [selectedDay, setSelectedDay] = useState(null)

  const [year, month] = yearMonth.split('-').map(Number)

  const monthExpenses = useMemo(() => {
    return expenses.filter((expense) => expense.date.startsWith(yearMonth))
  }, [expenses, yearMonth])

  const totalsByDay = useMemo(() => {
    const totals = {}
    monthExpenses.forEach((expense) => {
      const day = expense.date.slice(8, 10)
      totals[day] = (totals[day] || 0) + expense.amount
    })
    return totals
  }, [monthExpenses])

  const dayCount = getDaysInMonth(year, month - 1)
  const firstDayWeekday = new Date(year, month - 1, 1).getDay()

  const selectedDate = selectedDay ? `${yearMonth}-${String(selectedDay).padStart(2, '0')}` : null
  const selectedExpenses = selectedDate
    ? monthExpenses.filter((expense) => expense.date === selectedDate)
    : []

  return (
    <section className="panel calendar-panel">
      <h2>Calendar view</h2>
      <div className="calendar-header">
        <label>
          Month
          <input type="month" value={yearMonth} onChange={(e) => setYearMonth(e.target.value)} />
        </label>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((dow) => (
          <div key={dow} className="calendar-cell calendar-cell--header">
            {dow}
          </div>
        ))}

        {Array.from({ length: firstDayWeekday }).map((_, idx) => (
          <div key={`pad-${idx}`} className="calendar-cell calendar-cell--empty" />
        ))}

        {Array.from({ length: dayCount }).map((_, index) => {
          const day = index + 1
          const dayKey = String(day).padStart(2, '0')
          const total = totalsByDay[dayKey] || 0
          const isSelected = selectedDay === day

          return (
            <button
              key={day}
              type="button"
              className={`calendar-cell calendar-cell--day ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedDay(day)}
            >
              <span className="calendar-day-number">{day}</span>
              {total > 0 ? <span className="calendar-day-total">{formatMoney(total)}</span> : null}
            </button>
          )
        })}
      </div>

      {selectedDay ? (
        <div className="calendar-details">
          <h3>Expenses for {selectedDate}</h3>
          {selectedExpenses.length === 0 ? (
            <p className="empty-state">No expenses on this day.</p>
          ) : (
            <ul className="expense-list">
              {selectedExpenses.map((expense) => (
                <li key={expense.id} className="expense-item">
                  <div>
                    <div className="expense-category">
                      {expense.category}
                      {expense.subcategory ? <span className="expense-sub"> › {expense.subcategory}</span> : null}
                    </div>
                    <div className="expense-desc">{expense.description}</div>
                  </div>
                  <div className="expense-amount">{formatMoney(expense.amount)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  )
}
