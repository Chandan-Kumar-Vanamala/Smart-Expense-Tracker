import { useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function ExportImport({ onDataImported }: { onDataImported: () => void }) {
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleExport = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/expenses/export')
            if (!res.ok) throw new Error('Export failed')
            const blob = await res.blob()
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'expenses.csv'
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
        } catch (err) {
            console.error('Export error:', err)
            alert('Failed to export expenses')
        }
    }

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const formData = new FormData()
        formData.append('file', file)

        try {
            const res = await fetch('http://localhost:8080/api/expenses/import', {
                method: 'POST',
                body: formData,
            })
            if (res.ok) {
                const data = await res.json()
                let msg = `Imported ${data.imported} expense(s)`
                if (data.skipped > 0) msg += `, ${data.skipped} skipped`
                if (data.errors && data.errors.length > 0) {
                    msg += `\n\nErrors:\n${data.errors.slice(0, 5).join('\n')}`
                }
                alert(msg)
                onDataImported()
            } else {
                alert('Import failed')
            }
        } catch (err) {
            console.error('Import error:', err)
            alert('Failed to import expenses')
        }

        // Reset file input so the same file can be re-selected
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Export & Import</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex gap-3 items-center">
                    <Button onClick={handleExport}>
                        📥 Export CSV
                    </Button>

                    <div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv"
                            onChange={handleImport}
                            className="hidden"
                            id="csv-import"
                        />
                        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                            📤 Import CSV
                        </Button>
                    </div>

                    <span className="text-xs text-gray-500">
                        CSV format: Date, Description, Amount, Category
                    </span>
                </div>
            </CardContent>
        </Card>
    )
}
