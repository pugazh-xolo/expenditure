"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExpenseForm } from "@/components/expense-form"
import { ExpenseList } from "@/components/expense-list"
import { ExpenseSummary } from "@/components/expense-summary"
import { ExpenseSearch } from "@/components/expense-search"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { BudgetManagement } from "@/components/budget-management"
import { RecurringExpenses } from "@/components/recurring-expenses"
import { ImportExport } from "@/components/import-export"
import { useExpenses } from "@/hooks/use-expenses"
import type { ExpenseFilters } from "@/types/expense"
import { BarChart3, PlusCircle, Search, Settings, Target, Repeat, ArrowUpDown } from "lucide-react"

const CATEGORIES = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Travel",
  "Other",
]

export default function ExpenseTracker() {
  const {
    expenses,
    budgets,
    recurringExpenses,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense,
    addBudget,
    updateBudget,
    deleteBudget,
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
    filterExpenses,
    importExpenses,
  } = useExpenses()

  const [filters, setFilters] = useState<ExpenseFilters>({})
  const filteredExpenses = filterExpenses(filters)

  const exportToCSV = () => {
    if (filteredExpenses.length === 0) {
      alert("No expenses to export!")
      return
    }

    const headers = ["Date", "Category", "Amount", "Description", "Payment Method", "Notes", "Tags"]
    const csvContent = [
      headers.join(","),
      ...filteredExpenses.map((expense) =>
        [
          expense.date,
          expense.category,
          expense.amount,
          expense.description,
          expense.paymentMethod || "",
          expense.notes || "",
          expense.tags?.join(";") || "",
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `expenses-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your expenses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="text-center py-6">
          <h1 className="text-4xl font-bold text-primary mb-2">Advanced Expense Tracker</h1>
          <p className="text-muted-foreground text-lg">
            Comprehensive expense management with analytics, budgets, and smart insights
          </p>
        </header>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="expenses" className="flex items-center gap-2">
              <PlusCircle className="h-4 w-4" />
              Expenses
            </TabsTrigger>
            <TabsTrigger value="search" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search
            </TabsTrigger>
            <TabsTrigger value="budgets" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Budgets
            </TabsTrigger>
            <TabsTrigger value="recurring" className="flex items-center gap-2">
              <Repeat className="h-4 w-4" />
              Recurring
            </TabsTrigger>
            <TabsTrigger value="import-export" className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4" />
              Import/Export
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <ExpenseSummary expenses={filteredExpenses} onExportCSV={exportToCSV} />
            <ExpenseList
              expenses={filteredExpenses.slice(0, 10)}
              onDeleteExpense={deleteExpense}
              onUpdateExpense={updateExpense}
            />
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-card-foreground">Add New Expense</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ExpenseForm onAddExpense={addExpense} />
                  </CardContent>
                </Card>
              </div>
              <div className="lg:col-span-2">
                <ExpenseList
                  expenses={filteredExpenses}
                  onDeleteExpense={deleteExpense}
                  onUpdateExpense={updateExpense}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="search" className="space-y-6">
            <ExpenseSearch filters={filters} onFiltersChange={setFilters} categories={CATEGORIES} />
            <ExpenseList expenses={filteredExpenses} onDeleteExpense={deleteExpense} onUpdateExpense={updateExpense} />
          </TabsContent>

          <TabsContent value="budgets" className="space-y-6">
            <BudgetManagement
              budgets={budgets}
              expenses={expenses}
              onAddBudget={addBudget}
              onUpdateBudget={updateBudget}
              onDeleteBudget={deleteBudget}
            />
          </TabsContent>

          <TabsContent value="recurring" className="space-y-6">
            <RecurringExpenses
              recurringExpenses={recurringExpenses}
              onAddRecurring={addRecurringExpense}
              onUpdateRecurring={updateRecurringExpense}
              onDeleteRecurring={deleteRecurringExpense}
            />
          </TabsContent>

          <TabsContent value="import-export" className="space-y-6">
            <ImportExport expenses={expenses} onImportExpenses={importExpenses} onExportCSV={exportToCSV} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsDashboard expenses={expenses} budgets={budgets} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
