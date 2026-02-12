import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type Budget = {
    id: number
    category: string
    monthlyLimit: number
}

const CATEGORIES = ['Food', 'Transport', 'Groceries', 'Utilities', 'Entertainment', 'Other']

export function BudgetManager({ onBudgetChanged }: { onBudgetChanged: () => void }) {
    const [budgets, setBudgets] = useState<Budget[]>([])
    const [category, setCategory] = useState('')
    const [limit, setLimit] = useState('')
    const [editingId, setEditingId] = useState<number | null>(null)
    const [editLimit, setEditLimit] = useState('')

    const fetchBudgets = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/budgets')
            if (res.ok) setBudgets(await res.json())
        } catch (err) {
            console.error('Failed to fetch budgets', err)
        }
    }

    useEffect(() => { fetchBudgets() }, [])

    const handleSubmit = async () => {
        if (!category || !limit) return
        try {
            const res = await fetch('http://localhost:8080/api/budgets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category, monthlyLimit: parseFloat(limit) }),
            })
            if (res.ok) {
                setCategory('')
                setLimit('')
                fetchBudgets()
                onBudgetChanged()
            }
        } catch (err) {
            console.error('Error setting budget:', err)
        }
    }

    const handleDelete = async (cat: string) => {
        try {
            await fetch(`http://localhost:8080/api/budgets/${cat}`, { method: 'DELETE' })
            fetchBudgets()
            onBudgetChanged()
        } catch (err) {
            console.error('Error deleting budget:', err)
        }
    }

    const startEditing = (b: Budget) => {
        setEditingId(b.id)
        setEditLimit(b.monthlyLimit.toString())
    }

    const cancelEditing = () => {
        setEditingId(null)
        setEditLimit('')
    }

    const saveEdit = async (b: Budget) => {
        if (!editLimit) return
        try {
            const res = await fetch('http://localhost:8080/api/budgets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category: b.category, monthlyLimit: parseFloat(editLimit) }),
            })
            if (res.ok) {
                setEditingId(null)
                setEditLimit('')
                fetchBudgets()
                onBudgetChanged()
            }
        } catch (err) {
            console.error('Error updating budget:', err)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Set Budgets</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-2">
                    <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                            {CATEGORIES.map(cat => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Input
                        type="number"
                        placeholder="Monthly limit ($)"
                        value={limit}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLimit(e.target.value)}
                        className="w-40"
                    />
                    <Button onClick={handleSubmit}>Set</Button>
                </div>

                {budgets.length > 0 && (
                    <div className="space-y-2">
                        {budgets.map(b => (
                            <div key={b.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border">
                                {editingId === b.id ? (
                                    <>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{b.category}</span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                value={editLimit}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditLimit(e.target.value)}
                                                className="w-28"
                                            />
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="sm" onClick={() => saveEdit(b)}>Save</Button>
                                            <Button variant="outline" size="sm" onClick={cancelEditing}>Cancel</Button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div>
                                            <span className="font-medium">{b.category}</span>
                                            <span className="text-gray-500 ml-2">${b.monthlyLimit.toFixed(2)}/mo</span>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button variant="outline" size="sm" onClick={() => startEditing(b)}>Edit</Button>
                                            <Button variant="destructive" size="sm" onClick={() => handleDelete(b.category)}>Remove</Button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

