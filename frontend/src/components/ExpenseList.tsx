import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type Expense = {
    id: number
    description: string
    amount: number
    category: string
    date: string
}

const CATEGORIES = ['Food', 'Transport', 'Groceries', 'Utilities', 'Entertainment', 'Other']

export function ExpenseList({ expenses, onDelete, onEdit }: {
    expenses: Expense[],
    onDelete: (id: number) => void,
    onEdit: (id: number, updated: Omit<Expense, 'id'>) => void
}) {
    const [editingId, setEditingId] = useState<number | null>(null)
    const [editForm, setEditForm] = useState({ description: '', amount: '', category: '', date: '' })

    const startEditing = (expense: Expense) => {
        setEditingId(expense.id)
        setEditForm({
            description: expense.description,
            amount: expense.amount.toString(),
            category: expense.category,
            date: expense.date,
        })
    }

    const cancelEditing = () => {
        setEditingId(null)
        setEditForm({ description: '', amount: '', category: '', date: '' })
    }

    const saveEdit = (id: number) => {
        if (!editForm.description || !editForm.amount) return
        onEdit(id, {
            description: editForm.description,
            amount: parseFloat(editForm.amount),
            category: editForm.category,
            date: editForm.date,
        })
        setEditingId(null)
    }

    if (expenses.length === 0) {
        return <div className="text-center p-4 text-gray-500">No expenses found. Add one above!</div>
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {expenses.map((expense) => (
                        <TableRow key={expense.id}>
                            {editingId === expense.id ? (
                                <>
                                    <TableCell>
                                        <Input
                                            type="date"
                                            value={editForm.date}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({ ...editForm, date: e.target.value })}
                                            className="w-36"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            value={editForm.description}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({ ...editForm, description: e.target.value })}
                                            placeholder="Description"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Select value={editForm.category} onValueChange={(val: string) => setEditForm({ ...editForm, category: val })}>
                                            <SelectTrigger className="w-32">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {CATEGORIES.map(cat => (
                                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={editForm.amount}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({ ...editForm, amount: e.target.value })}
                                            className="w-24 text-right"
                                        />
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button size="sm" onClick={() => saveEdit(expense.id)}>Save</Button>
                                        <Button variant="outline" size="sm" onClick={cancelEditing}>Cancel</Button>
                                    </TableCell>
                                </>
                            ) : (
                                <>
                                    <TableCell>{expense.date}</TableCell>
                                    <TableCell>{expense.description}</TableCell>
                                    <TableCell>{expense.category}</TableCell>
                                    <TableCell className="text-right">${expense.amount.toFixed(2)}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="outline" size="sm" onClick={() => startEditing(expense)}>Edit</Button>
                                        <Button variant="destructive" size="sm" onClick={() => onDelete(expense.id)}>Delete</Button>
                                    </TableCell>
                                </>
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

