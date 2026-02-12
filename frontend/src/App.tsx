import { useEffect, useState } from 'react'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseList, type Expense } from './components/ExpenseList'
import { ExpenseChart } from './components/ExpenseChart'
import { SpendingTrendChart } from './components/SpendingTrendChart'
import { DailySpendingChart } from './components/DailySpendingChart'
import { TopExpenses } from './components/TopExpenses'
import { BudgetManager } from './components/BudgetManager'
import { BudgetProgress } from './components/BudgetProgress'
import { SubscriptionManager } from './components/SubscriptionManager'
import { ExportImport } from './components/ExportImport'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [filterCategory, setFilterCategory] = useState<string>('All')
  const [refreshKey, setRefreshKey] = useState(0)
  const [budgetRefreshKey, setBudgetRefreshKey] = useState(0)

  const handleBudgetChanged = () => {
    setBudgetRefreshKey(prev => prev + 1)
  }

  const fetchExpenses = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/expenses')
      if (res.ok) {
        const data = await res.json()
        setExpenses(data)
        setRefreshKey(prev => prev + 1)
      }
    } catch (err) {
      console.error("Failed to fetch expenses", err)
    }
  }

  useEffect(() => {
    fetchExpenses()
  }, [])

  const handleDelete = async (id: number) => {
    try {
      await fetch(`http://localhost:8080/api/expenses/${id}`, { method: 'DELETE' })
      fetchExpenses() // Refresh list
    } catch (err) {
      console.error("Failed to delete expense", err)
    }
  }

  const handleEdit = async (id: number, updated: Omit<Expense, 'id'>) => {
    try {
      const res = await fetch(`http://localhost:8080/api/expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      })
      if (res.ok) {
        fetchExpenses()
      } else {
        console.error('Failed to update expense')
      }
    } catch (err) {
      console.error('Error updating expense:', err)
    }
  }

  const filteredExpenses = filterCategory === 'All'
    ? expenses
    : expenses.filter(e => e.category === filterCategory)

  // Get unique categories for filter
  const categories = Array.from(new Set(expenses.map(e => e.category)))

  // Calculate summary stats
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0)
  const thisMonthExpenses = expenses.filter(e => {
    const d = new Date(e.date)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const thisMonthTotal = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0)
  const avgExpense = expenses.length > 0 ? totalSpent / expenses.length : 0

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-gray-900">Smart Expense Tracker</h1>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Total Spent</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-gray-900">${totalSpent.toFixed(2)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">This Month</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-indigo-600">${thisMonthTotal.toFixed(2)}</p>
              <p className="text-xs text-gray-500">{thisMonthExpenses.length} transactions</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Avg per Expense</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-emerald-600">${avgExpense.toFixed(2)}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="md:col-span-1">
            <ExpenseForm onExpenseAdded={fetchExpenses} />
          </div>

          {/* Category Pie Chart */}
          <div className="md:col-span-2">
            <ExpenseChart expenses={filteredExpenses} />
          </div>
        </div>

        {/* Budget Section */}
        <h2 className="text-2xl font-bold text-gray-900">Budgets</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <BudgetManager onBudgetChanged={handleBudgetChanged} />
          <BudgetProgress refreshKey={budgetRefreshKey + refreshKey} />
        </div>

        {/* Subscriptions Section */}
        <h2 className="text-2xl font-bold text-gray-900">Subscriptions</h2>
        <SubscriptionManager onExpensesGenerated={fetchExpenses} />

        {/* Analytics Section */}
        <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <SpendingTrendChart key={`monthly-${refreshKey}`} />
          <DailySpendingChart key={`daily-${refreshKey}`} />
        </div>

        {/* Top Expenses */}
        <TopExpenses key={`top-${refreshKey}`} />

        {/* Export & Import */}
        <ExportImport onDataImported={fetchExpenses} />

        {/* List Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Transactions</CardTitle>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <ExpenseList expenses={filteredExpenses} onDelete={handleDelete} onEdit={handleEdit} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App

