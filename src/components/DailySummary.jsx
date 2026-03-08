import React from 'react'

export function DailySummary({
  selectedDate,
  onDateChange,
  dailyTotal,
  dailyExpenses,
  onDownloadCsv,
  onDownloadPdf,
  onEmailPdf,
  formatMoney,
}) {
  return (
    <section className="panel">
      <h2>Daily Summary</h2>
      <div className="date-row">
        <label>
          Date
          <input type="date" value={selectedDate} onChange={(e) => onDateChange(e.target.value)} />
        </label>
        <div className="total">
          <span>Total</span>
          <span className="total-amount">{formatMoney(dailyTotal)}</span>
        </div>
        <div className="export-controls">
          <button type="button" onClick={onDownloadCsv} disabled={dailyExpenses.length === 0}>
            Download CSV
          </button>
          <button type="button" onClick={onDownloadPdf} disabled={dailyExpenses.length === 0}>
            Download PDF
          </button>
          <button type="button" onClick={onEmailPdf} disabled={dailyExpenses.length === 0}>
            Email PDF
          </button>
        </div>
      </div>
    </section>
  )
}
