import React, { useMemo, useState } from 'react'
import { FaTag } from 'react-icons/fa'
import { Pagination } from './Pagination'

export function ExpenseList({ title, expenses, itemsPerPage = 8, formatMoney }) {
  const [page, setPage] = useState(1)

  const pagedExpenses = useMemo(() => {
    const start = (page - 1) * itemsPerPage
    return expenses.slice(start, start + itemsPerPage)
  }, [expenses, page, itemsPerPage])

  return (
    <section className="panel">
      <h2>{title}</h2>
      {expenses.length === 0 ? (
        <p className="empty-state">No expenses recorded for this day yet.</p>
      ) : (
        <>
          <ul className="expense-list">
            {pagedExpenses.map((expense) => (
              <li key={expense.id} className="expense-item">
                <div>
                  <div className="expense-category">
                    <FaTag className="icon" />
                    {expense.category}
                    {expense.subcategory ? <span className="expense-sub"> › {expense.subcategory}</span> : null}
                  </div>
                  <div className="expense-desc">{expense.description}</div>
                </div>
                <div className="expense-amount">{formatMoney(expense.amount)}</div>
              </li>
            ))}
          </ul>
          <Pagination totalItems={expenses.length} itemsPerPage={itemsPerPage} onPageChange={setPage} />
        </>
      )}
    </section>
  )
}
