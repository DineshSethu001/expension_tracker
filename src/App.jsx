import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import './App.css'
import { BudgetPanel } from './components/BudgetPanel'
import { CalendarView } from './components/CalendarView'
import { CategorySidebar } from './components/CategorySidebar'
import { DailySummary } from './components/DailySummary'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { MonthlyDashboard } from './components/MonthlyDashboard'
import { SearchFilter } from './components/SearchFilter'
import { YearlyDashboard } from './components/YearlyDashboard'

const DEFAULT_CATEGORIES = [
  'Food',
  'Snack',
  'Groceries',
  'Cosmetics',
  'Personal Care',
  'Transport',
  'Fuel',
  'Entertainment',
  'Household Items',
  'Utilities',
  'Rent',
  'Internet',
  'Mobile Recharge',
  'Education',
  'Subscriptions',
]

const LS_KEY_CATEGORIES = 'expenseTracker.categories'
const LS_KEY_SUBCATEGORIES = 'expenseTracker.subcategories'
const LS_KEY_EXPENSES = 'expenseTracker.expenses'
const LS_KEY_BUDGET = 'expenseTracker.budget'
const LS_KEY_CURRENCY = 'expenseTracker.currency'

const todayIso = () => new Date().toISOString().slice(0, 10)

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD - $' },
  { code: 'EUR', symbol: '€', label: 'EUR - €' },
  { code: 'GBP', symbol: '£', label: 'GBP - £' },
  { code: 'INR', symbol: '₹', label: 'INR - ₹' },
  { code: 'JPY', symbol: '¥', label: 'JPY - ¥' },
]

export default function App() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [subcategories, setSubcategories] = useState({})
  const [expenses, setExpenses] = useState([])
  const [selectedDate, setSelectedDate] = useState(todayIso())
  const [newCategory, setNewCategory] = useState('')
  const [budget, setBudget] = useState(0)
  const [currency, setCurrency] = useState('INR')
  const [filter, setFilter] = useState({ query: '', category: '', subcategory: '' })

  const [form, setForm] = useState({
    date: todayIso(),
    category: DEFAULT_CATEGORIES[0],
    subcategory: '',
    description: '',
    amount: '',
  })

  useEffect(() => {
    const storedCategories = localStorage.getItem(LS_KEY_CATEGORIES)
    const storedSubcategories = localStorage.getItem(LS_KEY_SUBCATEGORIES)
    const storedExpenses = localStorage.getItem(LS_KEY_EXPENSES)
    const storedBudget = localStorage.getItem(LS_KEY_BUDGET)

    if (storedCategories) {
      try {
        const parsed = JSON.parse(storedCategories)
        if (Array.isArray(parsed)) setCategories(parsed)
      } catch {
        // ignore malformed data
      }
    }

    if (storedSubcategories) {
      try {
        const parsed = JSON.parse(storedSubcategories)
        if (parsed && typeof parsed === 'object') setSubcategories(parsed)
      } catch {
        // ignore malformed data
      }
    }

    if (storedExpenses) {
      try {
        const parsed = JSON.parse(storedExpenses)
        if (Array.isArray(parsed)) setExpenses(parsed)
      } catch {
        // ignore malformed data
      }
    }

    if (storedBudget) {
      const value = parseFloat(storedBudget)
      if (!Number.isNaN(value)) setBudget(value)
    }

    const storedCurrency = localStorage.getItem(LS_KEY_CURRENCY)
    if (storedCurrency) {
      setCurrency(storedCurrency)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(LS_KEY_CATEGORIES, JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem(LS_KEY_SUBCATEGORIES, JSON.stringify(subcategories))
  }, [subcategories])

  useEffect(() => {
    localStorage.setItem(LS_KEY_EXPENSES, JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    localStorage.setItem(LS_KEY_BUDGET, String(budget))
  }, [budget])

  useEffect(() => {
    localStorage.setItem(LS_KEY_CURRENCY, currency)
  }, [currency])

  const formatMoney = (value) => {
    const formatter = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    return formatter.format(value)
  }

  const totalsByCategory = useMemo(() => {
    return expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    }, {})
  }, [expenses])

  const monthlyKey = useMemo(() => selectedDate.slice(0, 7), [selectedDate])

  const monthlyExpenses = useMemo(() => {
    return expenses.filter((expense) => expense.date.slice(0, 7) === monthlyKey)
  }, [expenses, monthlyKey])

  const monthlyTotal = useMemo(() => {
    return monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  }, [monthlyExpenses])

  const dailyExpenses = useMemo(() => {
    return expenses.filter((expense) => expense.date === selectedDate)
  }, [expenses, selectedDate])

  const filteredDailyExpenses = useMemo(() => {
    return dailyExpenses.filter((expense) => {
      if (filter.category && expense.category !== filter.category) return false
      if (filter.subcategory && expense.subcategory !== filter.subcategory) return false
      const q = filter.query.trim().toLowerCase()
      if (!q) return true
      return [expense.category, expense.subcategory, expense.description]
        .filter(Boolean)
        .some((str) => str.toLowerCase().includes(q))
    })
  }, [dailyExpenses, filter])

  const dailyTotal = useMemo(() => {
    return filteredDailyExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  }, [filteredDailyExpenses])

  const subcategoriesForSelected = subcategories[form.category] || []

  const onChangeField = (key) => (event) => {
    const value = key === 'amount' ? event.target.value.replace(/[^0-9.]/g, '') : event.target.value
    setForm((prev) => {
      if (key === 'category') {
        return {
          ...prev,
          category: value,
          subcategory: '',
        }
      }
      return { ...prev, [key]: value }
    })
  }

  const handleAdd = (event) => {
    event.preventDefault()
    const amount = parseFloat(form.amount)
    if (!form.description.trim() || Number.isNaN(amount) || amount <= 0) {
      return
    }

    setExpenses((prev) => [
      { id: Date.now().toString(), ...form, amount },
      ...prev,
    ])

    setForm((prev) => ({
      ...prev,
      description: '',
      amount: '',
      date: todayIso(),
      subcategory: '',
    }))
  }

  const handleClearAll = () => setExpenses([])

  const handleAddCategory = () => {
    const normalized = newCategory.trim()
    if (!normalized) return
    if (categories.includes(normalized)) {
      setNewCategory('')
      return
    }

    setCategories((prev) => [...prev, normalized])
    setSubcategories((prev) => ({ ...prev, [normalized]: [] }))
    setNewCategory('')
  }

  const handleAddSubcategory = (sub) => {
    const category = form.category
    if (!category) return
    setSubcategories((prev) => {
      const existing = prev[category] || []
      if (existing.includes(sub)) return prev
      return { ...prev, [category]: [...existing, sub] }
    })
    setForm((prev) => ({ ...prev, subcategory: sub }))
  }

  const createPdfBlob = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'letter' })
    const title = `Daily expenses (${selectedDate})`
    doc.setFontSize(16)
    doc.text(title, 40, 50)

    const tableTop = 80
    const colWidths = [60, 100, 100, 180, 80]
    const columns = ['Date', 'Category', 'Subcat', 'Description', 'Amount']

    doc.setFontSize(10)
    let y = tableTop

    columns.forEach((col, index) => {
      doc.text(col, 40 + colWidths.slice(0, index).reduce((a, b) => a + b, 0), y)
    })

    y += 18
    filteredDailyExpenses.forEach((expense) => {
      const cells = [
        expense.date,
        expense.category,
        expense.subcategory || '',
        expense.description,
        formatMoney(expense.amount),
      ]
      cells.forEach((cell, index) => {
        doc.text(String(cell), 40 + colWidths.slice(0, index).reduce((a, b) => a + b, 0), y)
      })
      y += 16
      if (y > 730) {
        doc.addPage()
        y = 40
      }
    })

    y += 24
    doc.setFontSize(12)
    doc.text(`Total: ${formatMoney(dailyTotal)}`, 40, y)

    return doc.output('blob')
  }

  const downloadCsv = () => {
    const rows = [
      ['Date', 'Category', 'Subcategory', 'Description', `Amount (${currency})`],
      ...filteredDailyExpenses.map((expense) => [
        expense.date,
        expense.category,
        expense.subcategory || '',
        expense.description,
        expense.amount.toFixed(2),
      ]),
    ]

    const csv = rows
      .map((r) =>
        r
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `expenses-${selectedDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const downloadPdf = async () => {
    const blob = createPdfBlob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `expenses-${selectedDate}.pdf`
    link.click()
    URL.revokeObjectURL(url)
  }

  const emailPdf = async () => {
    const blob = createPdfBlob()

    if (navigator.clipboard && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'application/pdf': blob })])
        alert(
          'PDF copied to clipboard. Paste it into your email composer and send it. If that does not work, download it and attach it manually.'
        )
      } catch {
        // ignore
      }
    }

    const subject = encodeURIComponent(`Expense report ${selectedDate}`)
    const body = encodeURIComponent(
      `Hi,%0D%0A%0D%0APlease find attached the expense report for ${selectedDate}.%0D%0A%0D%0A(If your email client does not support attachment via clipboard, please download the PDF and attach it manually.)%0D%0A%0D%0AThanks!`
    )

    window.location.href = `mailto:?subject=${subject}&body=${body}`
  }

  const DailyPage = () => (
    <>
      <div className="top-panels">
        <BudgetPanel
          budget={budget}
          monthlyTotal={monthlyTotal}
          onChangeBudget={setBudget}
          currency={currency}
          onChangeCurrency={setCurrency}
          currencies={CURRENCIES}
          formatMoney={formatMoney}
        />
        <SearchFilter
          filter={filter}
          onChange={setFilter}
          categories={categories}
          subcategories={subcategoriesForSelected}
        />
      </div>

      <DailySummary
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        dailyTotal={dailyTotal}
        dailyExpenses={filteredDailyExpenses}
        onDownloadCsv={downloadCsv}
        onDownloadPdf={downloadPdf}
        onEmailPdf={emailPdf}
        formatMoney={formatMoney}
      />

      <ExpenseForm
        categories={categories}
        subcategories={subcategoriesForSelected}
        form={form}
        onChangeField={onChangeField}
        onSubmit={handleAdd}
        onClear={handleClearAll}
        onAddSubcategory={handleAddSubcategory}
      />

      <ExpenseList
        title={`Expenses for ${selectedDate}`}
        expenses={filteredDailyExpenses}
        formatMoney={formatMoney}
      />
    </>
  )

  return (
    <BrowserRouter>
      <div className="app">
        <CategorySidebar
          categories={categories}
          totalsByCategory={totalsByCategory}
          newCategory={newCategory}
          onNewCategoryChange={setNewCategory}
          onAddCategory={handleAddCategory}
          formatMoney={formatMoney}
        />

        <main className="main">
          <header className="hero">
            <h1>Expense Tracker</h1>
            <p>Track daily expenses, manage categories, and view analytics.</p>
            <nav className="page-links">
              <NavLink to="/" end className={({ isActive }) => `page-link${isActive ? ' active' : ''}`}>
                Daily
              </NavLink>
              <NavLink to="/monthly" className={({ isActive }) => `page-link${isActive ? ' active' : ''}`}>
                Monthly
              </NavLink>
              <NavLink to="/yearly" className={({ isActive }) => `page-link${isActive ? ' active' : ''}`}>
                Yearly
              </NavLink>
              <NavLink to="/calendar" className={({ isActive }) => `page-link${isActive ? ' active' : ''}`}>
                Calendar
              </NavLink>
            </nav>
          </header>

          <Routes>
            <Route index element={<DailyPage />} />
            <Route
              path="monthly"
              element={<MonthlyDashboard monthlyExpenses={monthlyExpenses} monthlyTotal={monthlyTotal} formatMoney={formatMoney} />}
            />
            <Route path="yearly" element={<YearlyDashboard expenses={expenses} formatMoney={formatMoney} />} />
            <Route path="calendar" element={<CalendarView expenses={expenses} formatMoney={formatMoney} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
