"use client"

import { useState, useEffect, useCallback } from "react"
import type { Expense, Budget, RecurringExpense, ExpenseFilters } from "@/types/expense"
import { storage } from "@/lib/storage"
import { generateRecurringExpenses } from "@/lib/expense-utils"

export const useExpenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedExpenses = storage.get<Expense[]>("expenses", [])
    const savedBudgets = storage.get<Budget[]>("budgets", [])
    const savedRecurring = storage.get<RecurringExpense[]>("recurringExpenses", [])

    setExpenses(savedExpenses)
    setBudgets(savedBudgets)
    setRecurringExpenses(savedRecurring)
    setIsLoading(false)

    // Generate recurring expenses on load
    const newRecurringExpenses = generateRecurringExpenses(savedRecurring, new Date())
    if (newRecurringExpenses.length > 0) {
      setExpenses((prev) => [...newRecurringExpenses, ...prev])
    }
  }, [])

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      storage.set("expenses", expenses)
    }
  }, [expenses, isLoading])

  // Save budgets to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      storage.set("budgets", budgets)
    }
  }, [budgets, isLoading])

  // Save recurring expenses to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      storage.set("recurringExpenses", recurringExpenses)
    }
  }, [recurringExpenses, isLoading])

  const addExpense = useCallback((expense: Omit<Expense, "id">) => {
    const newExpense: Expense = {
      ...expense,
      id: `expense-${Date.now()}-${Math.random()}`,
    }
    setExpenses((prev) => [newExpense, ...prev])
  }, [])

  const updateExpense = useCallback((id: string, updates: Partial<Expense>) => {
    setExpenses((prev) => prev.map((expense) => (expense.id === id ? { ...expense, ...updates } : expense)))
  }, [])

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }, [])

  const addBudget = useCallback((budget: Omit<Budget, "id">) => {
    const newBudget: Budget = {
      ...budget,
      id: `budget-${Date.now()}-${Math.random()}`,
    }
    setBudgets((prev) => [...prev, newBudget])
  }, [])

  const updateBudget = useCallback((id: string, updates: Partial<Budget>) => {
    setBudgets((prev) => prev.map((budget) => (budget.id === id ? { ...budget, ...updates } : budget)))
  }, [])

  const deleteBudget = useCallback((id: string) => {
    setBudgets((prev) => prev.filter((budget) => budget.id !== id))
  }, [])

  const addRecurringExpense = useCallback((recurring: Omit<RecurringExpense, "id">) => {
    const newRecurring: RecurringExpense = {
      ...recurring,
      id: `recurring-${Date.now()}-${Math.random()}`,
    }
    setRecurringExpenses((prev) => [...prev, newRecurring])
  }, [])

  const importExpenses = useCallback((newExpenses: Expense[]) => {
    setExpenses((prev) => [...newExpenses, ...prev])
  }, [])

  const updateRecurringExpense = useCallback((id: string, updates: Partial<RecurringExpense>) => {
    setRecurringExpenses((prev) =>
      prev.map((recurring) => (recurring.id === id ? { ...recurring, ...updates } : recurring)),
    )
  }, [])

  const deleteRecurringExpense = useCallback((id: string) => {
    setRecurringExpenses((prev) => prev.filter((recurring) => recurring.id !== id))
  }, [])

  const filterExpenses = useCallback(
    (filters: ExpenseFilters) => {
      return expenses.filter((expense) => {
        if (filters.category && expense.category !== filters.category) return false
        if (filters.dateFrom && expense.date < filters.dateFrom) return false
        if (filters.dateTo && expense.date > filters.dateTo) return false
        if (filters.amountMin && expense.amount < filters.amountMin) return false
        if (filters.amountMax && expense.amount > filters.amountMax) return false
        if (filters.paymentMethod && expense.paymentMethod !== filters.paymentMethod) return false
        if (filters.searchTerm) {
          const searchLower = filters.searchTerm.toLowerCase()
          const matchesDescription = expense.description.toLowerCase().includes(searchLower)
          const matchesCategory = expense.category.toLowerCase().includes(searchLower)
          const matchesNotes = expense.notes?.toLowerCase().includes(searchLower)
          if (!matchesDescription && !matchesCategory && !matchesNotes) return false
        }
        return true
      })
    },
    [expenses],
  )

  return {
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
    importExpenses, // Added import function
  }
}
