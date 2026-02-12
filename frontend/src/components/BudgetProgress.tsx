import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type BudgetComparison = {
    category: string
    monthlyLimit: number
    actualSpent: number
    remaining: number
    percentage: number
    status: 'OK' | 'WARNING' | 'OVER'
}

export function BudgetProgress({ refreshKey }: { refreshKey: number }) {
    const [data, setData] = useState<BudgetComparison[]>([])

    useEffect(() => {
        fetch('http://localhost:8080/api/budgets/comparison')
            .then(res => { if (!res.ok) throw new Error('Failed'); return res.json() })
            .then(d => setData(d))
            .catch(err => console.error('Failed to fetch budget comparison', err))
    }, [refreshKey])

    if (data.length === 0) return null

    const getBarColor = (status: string) => {
        if (status === 'OVER') return 'bg-red-500'
        if (status === 'WARNING') return 'bg-amber-500'
        return 'bg-emerald-500'
    }

    const getStatusBadge = (status: string) => {
        if (status === 'OVER') return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">Over Budget!</span>
        if (status === 'WARNING') return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">Nearing Limit</span>
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">On Track</span>
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Budget Progress (This Month)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
                {data.map(item => (
                    <div key={item.category} className="space-y-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900">{item.category}</span>
                                {getStatusBadge(item.status)}
                            </div>
                            <span className="text-sm text-gray-600">
                                ${item.actualSpent.toFixed(2)} / ${item.monthlyLimit.toFixed(2)}
                            </span>
                        </div>
                        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${getBarColor(item.status)}`}
                                style={{ width: `${Math.min(item.percentage, 100)}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>{item.percentage.toFixed(0)}% used</span>
                            <span>{item.remaining >= 0
                                ? `$${item.remaining.toFixed(2)} remaining`
                                : `$${Math.abs(item.remaining).toFixed(2)} over`
                            }</span>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
