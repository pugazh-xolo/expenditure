"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Upload, Download, FileText, AlertCircle, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import type { Expense } from "@/types/expense"

interface ImportExportProps {
  expenses: Expense[]
  onImportExpenses: (expenses: Expense[]) => void
  onExportCSV: () => void
}

interface ImportResult {
  success: boolean
  imported: number
  errors: string[]
  duplicates: number
}

export function ImportExport({ expenses, onImportExpenses, onExportCSV }: ImportExportProps) {
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [exportFormat, setExportFormat] = useState("csv")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    setImportResult(null)

    try {
      const text = await file.text()
      const result = await parseImportFile(text, file.type)
      setImportResult(result)

      if (result.success && result.imported > 0) {
        // Import successful expenses
        console.log(`Successfully imported ${result.imported} expenses`)
      }
    } catch (error) {
      setImportResult({
        success: false,
        imported: 0,
        errors: ["Failed to read file: " + (error as Error).message],
        duplicates: 0,
      })
    } finally {
      setIsImporting(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const parseImportFile = async (content: string, fileType: string): Promise<ImportResult> => {
    const errors: string[] = []
    const importedExpenses: Expense[] = []
    let duplicates = 0

    try {
      if (fileType.includes("csv") || fileType.includes("text")) {
        const lines = content.split("\n").filter((line) => line.trim())
        const headers = lines[0]
          .toLowerCase()
          .split(",")
          .map((h) => h.trim())

        // Validate required headers
        const requiredHeaders = ["date", "category", "amount", "description"]
        const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h))

        if (missingHeaders.length > 0) {
          errors.push(`Missing required columns: ${missingHeaders.join(", ")}`)
          return { success: false, imported: 0, errors, duplicates }
        }

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""))

          try {
            const expense: Expense = {
              id: `imported-${Date.now()}-${i}`,
              date: values[headers.indexOf("date")] || "",
              category: values[headers.indexOf("category")] || "",
              amount: Number.parseFloat(values[headers.indexOf("amount")] || "0"),
              description: values[headers.indexOf("description")] || "",
              paymentMethod: values[headers.indexOf("payment method")] || undefined,
              notes: values[headers.indexOf("notes")] || undefined,
              tags: values[headers.indexOf("tags")]
                ? values[headers.indexOf("tags")]
                    .split(";")
                    .map((t) => t.trim())
                    .filter(Boolean)
                : undefined,
            }

            // Validate expense data
            if (!expense.date || !expense.category || isNaN(expense.amount)) {
              errors.push(`Row ${i + 1}: Invalid data (missing date, category, or amount)`)
              continue
            }

            // Check for duplicates (same date, category, amount, description)
            const isDuplicate = expenses.some(
              (existing) =>
                existing.date === expense.date &&
                existing.category === expense.category &&
                existing.amount === expense.amount &&
                existing.description === expense.description,
            )

            if (isDuplicate) {
              duplicates++
              continue
            }

            importedExpenses.push(expense)
          } catch (error) {
            errors.push(`Row ${i + 1}: ${(error as Error).message}`)
          }
        }
      } else if (fileType.includes("json")) {
        const data = JSON.parse(content)
        const expenseArray = Array.isArray(data) ? data : [data]

        for (const item of expenseArray) {
          if (!item.date || !item.category || typeof item.amount !== "number") {
            errors.push("Invalid JSON format: missing required fields")
            continue
          }

          const expense: Expense = {
            id: `imported-${Date.now()}-${Math.random()}`,
            date: item.date,
            category: item.category,
            amount: item.amount,
            description: item.description || "",
            paymentMethod: item.paymentMethod,
            notes: item.notes,
            tags: item.tags,
          }

          // Check for duplicates
          const isDuplicate = expenses.some(
            (existing) =>
              existing.date === expense.date &&
              existing.category === expense.category &&
              existing.amount === expense.amount &&
              existing.description === expense.description,
          )

          if (isDuplicate) {
            duplicates++
            continue
          }

          importedExpenses.push(expense)
        }
      } else {
        errors.push("Unsupported file format. Please use CSV or JSON.")
      }

      // Import the expenses if any were successfully parsed
      if (importedExpenses.length > 0) {
        onImportExpenses(importedExpenses)
      }

      return {
        success: importedExpenses.length > 0 || errors.length === 0,
        imported: importedExpenses.length,
        errors,
        duplicates,
      }
    } catch (error) {
      return {
        success: false,
        imported: 0,
        errors: ["Failed to parse file: " + (error as Error).message],
        duplicates: 0,
      }
    }
  }

  const handleExport = () => {
    if (exportFormat === "csv") {
      onExportCSV()
    } else if (exportFormat === "json") {
      exportToJSON()
    }
  }

  const exportToJSON = () => {
    if (expenses.length === 0) {
      alert("No expenses to export!")
      return
    }

    const jsonContent = JSON.stringify(expenses, null, 2)
    const blob = new Blob([jsonContent], { type: "application/json" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `expenses-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const downloadTemplate = () => {
    const template =
      "date,category,amount,description,payment method,notes,tags\n2024-01-01,Food & Dining,25.50,Lunch at restaurant,credit,Great service,work;business"
    const blob = new Blob([template], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "expense-import-template.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Import Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Expenses
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="import-file">Choose File</Label>
              <Input
                id="import-file"
                type="file"
                accept=".csv,.json,.txt"
                onChange={handleFileImport}
                ref={fileInputRef}
                disabled={isImporting}
              />
              <p className="text-xs text-muted-foreground">Supported formats: CSV, JSON</p>
            </div>

            <Button variant="outline" size="sm" onClick={downloadTemplate} className="w-full bg-transparent">
              <FileText className="h-4 w-4 mr-2" />
              Download CSV Template
            </Button>

            {isImporting && (
              <div className="space-y-2">
                <Progress value={50} className="w-full" />
                <p className="text-sm text-muted-foreground">Processing file...</p>
              </div>
            )}

            {importResult && (
              <Alert className={importResult.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                {importResult.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                )}
                <AlertDescription>
                  {importResult.success ? (
                    <div>
                      <p className="font-medium text-green-800">Import completed successfully!</p>
                      <p className="text-sm text-green-700">
                        Imported: {importResult.imported} expenses
                        {importResult.duplicates > 0 && ` • Skipped ${importResult.duplicates} duplicates`}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium text-red-800">Import failed</p>
                      <ul className="text-sm text-red-700 mt-1">
                        {importResult.errors.map((error, index) => (
                          <li key={index}>• {error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Export Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Expenses
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="export-format">Export Format</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (Comma Separated)</SelectItem>
                  <SelectItem value="json">JSON (JavaScript Object)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Export all {expenses.length} expenses in {exportFormat.toUpperCase()} format
              </p>
            </div>

            <Button onClick={handleExport} disabled={expenses.length === 0} className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Export {exportFormat.toUpperCase()}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
