import { useEffect, useState } from 'react'
import { Bar } from 'react-chartjs-2'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

export function SpendingTrendChart() {
    const [monthlyData, setMonthlyData] = useState<Record<string, number>>({})

    useEffect(() => {
        fetch('http://localhost:8080/api/expenses/stats/monthly')
            .then(res => { if (!res.ok) throw new Error('Failed'); return res.json() })
            .then(data => setMonthlyData(data))
            .catch(err => console.error('Failed to fetch monthly data', err))
    }, [])

    const labels = Object.keys(monthlyData)
    const values = Object.values(monthlyData)

    if (labels.length === 0) return null

    const data = {
        labels,
        datasets: [
            {
                label: 'Monthly Spending ($)',
                data: values,
                backgroundColor: 'rgba(99, 102, 241, 0.7)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 1,
                borderRadius: 6,
            },
        ],
    }

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: { display: false },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: (value: string | number) => `$${value}`,
                },
            },
        },
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Monthly Spending Trends</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-64 w-full">
                    <Bar data={data} options={options} />
                </div>
            </CardContent>
        </Card>
    )
}
