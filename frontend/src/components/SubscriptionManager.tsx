import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type RecurringExpense = {
    id: number
    description: string
    amount: number
    category: string
    dayOfMonth: number
    frequency: string
    active: boolean
    startDate: string
    endDate: string | null
}

const CATEGORIES = ['Food', 'Transport', 'Groceries', 'Utilities', 'Entertainment', 'Other']

export function SubscriptionManager({ onExpensesGenerated }: { onExpensesGenerated: () => void }) {
    const [subscriptions, setSubscriptions] = useState<RecurringExpense[]>([])
    const [monthlyTotal, setMonthlyTotal] = useState(0)
    const [showForm, setShowForm] = useState(false)
    const [form, setForm] = useState({ description: '', amount: '', category: '', dayOfMonth: '1' })
    const [editingId, setEditingId] = useState<number | null>(null)
    const [editForm, setEditForm] = useState({ description: '', amount: '', category: '', dayOfMonth: '' })

    const fetchData = async () => {
        try {
            const [subsRes, totalRes] = await Promise.all([
                fetch('http://localhost:8080/api/recurring'),
                fetch('http://localhost:8080/api/recurring/total')
            ])
            if (subsRes.ok) setSubscriptions(await subsRes.json())
            if (totalRes.ok) {
                const data = await totalRes.json()
                setMonthlyTotal(data.monthlyTotal)
            }
        } catch (err) {
            console.error('Failed to fetch subscriptions', err)
        }
    }

    useEffect(() => { fetchData() }, [])

    const handleCreate = async () => {
        if (!form.description || !form.amount) return
        try {
            const res = await fetch('http://localhost:8080/api/recurring', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    description: form.description,
                    amount: parseFloat(form.amount),
                    category: form.category || 'Other',
                    dayOfMonth: parseInt(form.dayOfMonth) || 1,
                    frequency: 'MONTHLY',
                    active: true,
                }),
            })
            if (res.ok) {
                setForm({ description: '', amount: '', category: '', dayOfMonth: '1' })
                setShowForm(false)
                fetchData()
            }
        } catch (err) {
            console.error('Error creating subscription:', err)
        }
    }

    const handleToggle = async (id: number) => {
        try {
            await fetch(`http://localhost:8080/api/recurring/${id}/toggle`, { method: 'PATCH' })
            fetchData()
        } catch (err) {
            console.error('Error toggling subscription:', err)
        }
    }

    const handleDelete = async (id: number) => {
        try {
            await fetch(`http://localhost:8080/api/recurring/${id}`, { method: 'DELETE' })
            fetchData()
        } catch (err) {
            console.error('Error deleting subscription:', err)
        }
    }

    const handleGenerate = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/recurring/generate', { method: 'POST' })
            if (res.ok) {
                const data = await res.json()
                alert(`${data.generated} expense(s) generated from subscriptions!`)
                onExpensesGenerated()
            }
        } catch (err) {
            console.error('Error generating expenses:', err)
        }
    }

    const startEditing = (sub: RecurringExpense) => {
        setEditingId(sub.id)
        setEditForm({
            description: sub.description,
            amount: sub.amount.toString(),
            category: sub.category,
            dayOfMonth: sub.dayOfMonth.toString(),
        })
    }

    const saveEdit = async (sub: RecurringExpense) => {
        if (!editForm.description || !editForm.amount) return
        try {
            const res = await fetch(`http://localhost:8080/api/recurring/${sub.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    description: editForm.description,
                    amount: parseFloat(editForm.amount),
                    category: editForm.category,
                    dayOfMonth: parseInt(editForm.dayOfMonth) || 1,
                    frequency: sub.frequency,
                    active: sub.active,
                }),
            })
            if (res.ok) {
                setEditingId(null)
                fetchData()
            }
        } catch (err) {
            console.error('Error updating subscription:', err)
        }
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Subscriptions & Recurring</CardTitle>
                        <p className="text-sm text-gray-500 mt-1">
                            Monthly total: <span className="font-semibold text-gray-900">${monthlyTotal.toFixed(2)}</span>
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={handleGenerate}>
                            Generate Today
                        </Button>
                        <Button size="sm" onClick={() => setShowForm(!showForm)}>
                            {showForm ? 'Cancel' : '+ Add'}
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {showForm && (
                    <div className="p-4 border rounded-lg bg-gray-50 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label>Name</Label>
                                <Input
                                    value={form.description}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, description: e.target.value })}
                                    placeholder="e.g. Netflix"
                                />
                            </div>
                            <div>
                                <Label>Amount</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={form.amount}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, amount: e.target.value })}
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <Label>Category</Label>
                                <Select value={form.category} onValueChange={(val: string) => setForm({ ...form, category: val })}>
                                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Day of Month (1-28)</Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="28"
                                    value={form.dayOfMonth}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, dayOfMonth: e.target.value })}
                                />
                            </div>
                        </div>
                        <Button onClick={handleCreate}>Add Subscription</Button>
                    </div>
                )}

                {subscriptions.length === 0 && !showForm && (
                    <p className="text-center text-gray-500 py-4">No subscriptions yet. Click "+ Add" to create one.</p>
                )}

                <div className="space-y-2">
                    {subscriptions.map(sub => (
                        <div key={sub.id}
                            className={`flex items-center justify-between p-3 rounded-lg border ${sub.active ? 'bg-white' : 'bg-gray-100 opacity-60'}`}
                        >
                            {editingId === sub.id ? (
                                <>
                                    <div className="flex items-center gap-2 flex-1 mr-2">
                                        <Input
                                            value={editForm.description}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({ ...editForm, description: e.target.value })}
                                            className="w-32"
                                        />
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={editForm.amount}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({ ...editForm, amount: e.target.value })}
                                            className="w-24"
                                        />
                                        <span className="text-xs text-gray-500">Day:</span>
                                        <Input
                                            type="number"
                                            min="1"
                                            max="28"
                                            value={editForm.dayOfMonth}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({ ...editForm, dayOfMonth: e.target.value })}
                                            className="w-16"
                                        />
                                    </div>
                                    <div className="flex gap-1">
                                        <Button size="sm" onClick={() => saveEdit(sub)}>Save</Button>
                                        <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${sub.active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                                        <div>
                                            <p className="font-medium text-gray-900">{sub.description}</p>
                                            <p className="text-xs text-gray-500">
                                                {sub.category} · Day {sub.dayOfMonth} · {sub.frequency}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-900">${sub.amount.toFixed(2)}</span>
                                        <Button variant="outline" size="sm" onClick={() => startEditing(sub)}>Edit</Button>
                                        <Button variant="outline" size="sm" onClick={() => handleToggle(sub.id)}>
                                            {sub.active ? 'Pause' : 'Resume'}
                                        </Button>
                                        <Button variant="destructive" size="sm" onClick={() => handleDelete(sub.id)}>×</Button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
