import { useEffect, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

export function DailySpendingChart() {
    const [dailyData, setDailyData] = useState<Record<string, number>>({})

    useEffect(() => {
        fetch('http://localhost:8080/api/expenses/stats/daily')
            .then(res => { if (!res.ok) throw new Error('Failed'); return res.json() })
            .then(data => setDailyData(data))
            .catch(err => console.error('Failed to fetch daily data', err))
    }, [])

    const labels = Object.keys(dailyData).map(date => {
        const d = new Date(date + 'T00:00:00')
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    })
    const values = Object.values(dailyData)

    if (labels.length === 0) return null

    const data = {
        labels,
        datasets: [
            {
                label: 'Daily Spending ($)',
                data: values,
                borderColor: 'rgba(16, 185, 129, 1)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.3,
                fill: true,
                pointBackgroundColor: 'rgba(16, 185, 129, 1)',
                pointRadius: 4,
                pointHoverRadius: 6,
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
                <CardTitle>Daily Spending (This Month)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-64 w-full">
                    <Line data={data} options={options} />
                </div>
            </CardContent>
        </Card>
    )
}
