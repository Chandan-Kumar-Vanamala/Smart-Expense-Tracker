import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Expense } from './ExpenseList'

export function TopExpenses() {
    const [topExpenses, setTopExpenses] = useState<Expense[]>([])

    useEffect(() => {
        fetch('http://localhost:8080/api/expenses/top?limit=5')
            .then(res => { if (!res.ok) throw new Error('Failed'); return res.json() })
            .then(data => setTopExpenses(data))
            .catch(err => console.error('Failed to fetch top expenses', err))
    }, [])

    if (topExpenses.length === 0) return null

    return (
        <Card>
            <CardHeader>
                <CardTitle>Top 5 Biggest Expenses</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {topExpenses.map((expense, index) => (
                        <div key={expense.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm">
                                    {index + 1}
                                </span>
                                <div>
                                    <p className="font-medium text-gray-900">{expense.description}</p>
                                    <p className="text-sm text-gray-500">{expense.category} · {expense.date}</p>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900">
                                ${expense.amount.toFixed(2)}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
