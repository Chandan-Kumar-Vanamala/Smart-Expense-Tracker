import { Pie } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Expense } from './ExpenseList'

ChartJS.register(ArcElement, Tooltip, Legend)

export function ExpenseChart({ expenses }: { expenses: Expense[] }) {
    const categoryTotals = expenses.reduce((acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount
        return acc
    }, {} as Record<string, number>)

    const data = {
        labels: Object.keys(categoryTotals),
        datasets: [
            {
                data: Object.values(categoryTotals),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#E7E9ED', '#71B37C'
                ],
            },
        ],
    }

    if (expenses.length === 0) return null

    return (
        <Card>
            <CardHeader><CardTitle>Spending by Category</CardTitle></CardHeader>
            <CardContent>
                <div className="h-64 w-full flex justify-center">
                    <Pie data={data} options={{ maintainAspectRatio: false }} />
                </div>
            </CardContent>
        </Card>
    )
}
