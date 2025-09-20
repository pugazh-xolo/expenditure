import type { Expense, Budget } from "@/types/expense"

export const calculateCategoryTotals = (expenses: Expense[]) => {
  return expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )
}

export const getExpensesByDateRange = (expenses: Expense[], startDate: string, endDate: string) => {
  return expenses.filter((expense) => {
    const expenseDate = new Date(expense.date)
    const start = new Date(startDate)
    const end = new Date(endDate)
    return expenseDate >= start && expenseDate <= end
  })
}

export const calculateBudgetProgress = (expenses: Expense[], budgets: Budget[]) => {
  const categoryTotals = calculateCategoryTotals(expenses)

  return budgets.map((budget) => {
    const spent = categoryTotals[budget.category] || 0
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0

    return {
      ...budget,
      spent,
      remaining: Math.max(0, budget.amount - spent),
      percentage: Math.min(100, percentage),
      status: percentage > 100 ? "over" : percentage > 80 ? "warning" : "good",
    }
  })
}

export const generateRecurringExpenses = (recurringExpenses: any[], currentDate: Date) => {
  const newExpenses: Expense[] = []

  recurringExpenses.forEach((recurring) => {
    const lastGenerated = new Date(recurring.lastGenerated || recurring.startDate)
    const daysSinceLastGenerated = Math.floor((currentDate.getTime() - lastGenerated.getTime()) / (1000 * 60 * 60 * 24))

    let shouldGenerate = false
    switch (recurring.frequency) {
      case "daily":
        shouldGenerate = daysSinceLastGenerated >= 1
        break
      case "weekly":
        shouldGenerate = daysSinceLastGenerated >= 7
        break
      case "monthly":
        shouldGenerate = daysSinceLastGenerated >= 30
        break
    }

    if (shouldGenerate) {
      newExpenses.push({
        id: `recurring-${Date.now()}-${Math.random()}`,
        date: currentDate.toISOString().split("T")[0],
        category: recurring.category,
        amount: recurring.amount,
        description: `${recurring.description} (Recurring)`,
        isRecurring: true,
        recurringId: recurring.id,
      })
    }
  })

  return newExpenses
}
