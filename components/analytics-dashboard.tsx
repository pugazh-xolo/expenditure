"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, DollarSign, Calendar, PieChart, BarChart3 } from "lucide-react"
import type { Expense, Budget } from "@/types/expense"
import { calculateCategoryTotals, calculateBudgetProgress } from "@/lib/expense-utils"

interface AnalyticsDashboardProps {
  expenses: Expense[]
  budgets: Budget[]
}

export function AnalyticsDashboard({ expenses, budgets }: AnalyticsDashboardProps) {
  const analytics = useMemo(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear

    const currentMonthExpenses = expenses.filter((expense) => {
      const expenseDate = new Date(expense.date)
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
    })

    const lastMonthExpenses = expenses.filter((expense) => {
      const expenseDate = new Date(expense.date)
      return expenseDate.getMonth() === lastMonth && expenseDate.getFullYear() === lastMonthYear
    })

    const currentMonthTotal = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    const lastMonthTotal = lastMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    const monthlyChange = lastMonthTotal > 0 ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0

    const categoryTotals = calculateCategoryTotals(currentMonthExpenses)
    const topCategories = Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)

    const budgetProgress = calculateBudgetProgress(currentMonthExpenses, budgets)

    const dailySpending = currentMonthExpenses.reduce(
      (acc, expense) => {
        const day = expense.date
        acc[day] = (acc[day] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    const avgDailySpending =
      currentMonthExpenses.length > 0 ? currentMonthTotal / new Date(currentYear, currentMonth + 1, 0).getDate() : 0

    return {
      currentMonthTotal,
      lastMonthTotal,
      monthlyChange,
      topCategories,
      budgetProgress,
      dailySpending,
      avgDailySpending,
      totalExpenses: expenses.length,
      currentMonthExpenses: currentMonthExpenses.length,
    }
  }, [expenses, budgets])

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics.currentMonthTotal.toFixed(2)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {analytics.monthlyChange > 0 ? (
                <TrendingUp className="h-3 w-3 text-red-500 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 text-green-500 mr-1" />
              )}
              {Math.abs(analytics.monthlyChange).toFixed(1)}% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Average</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics.avgDailySpending.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Based on {analytics.currentMonthExpenses} expenses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalExpenses}</div>
            <p className="text-xs text-muted-foreground">All time transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.topCategories.length}</div>
            <p className="text-xs text-muted-foreground">Active this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Top Spending Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.topCategories.map(([category, amount], index) => {
              const percentage = (amount / analytics.currentMonthTotal) * 100
              return (
                <div key={category} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">#{index + 1}</Badge>
                    <span className="font-medium">{category}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">${amount.toFixed(2)}</div>
                    <div className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Budget Progress */}
      {analytics.budgetProgress.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Budget Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.budgetProgress.map((budget) => (
                <div key={budget.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{budget.category}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        ${budget.spent.toFixed(2)} / ${budget.amount.toFixed(2)}
                      </span>
                      <Badge
                        variant={
                          budget.status === "over"
                            ? "destructive"
                            : budget.status === "warning"
                              ? "secondary"
                              : "default"
                        }
                      >
                        {budget.percentage.toFixed(0)}%
                      </Badge>
                    </div>
                  </div>
                  <Progress
                    value={budget.percentage}
                    className={`h-2 ${budget.status === "over" ? "bg-red-100" : budget.status === "warning" ? "bg-yellow-100" : "bg-green-100"}`}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
