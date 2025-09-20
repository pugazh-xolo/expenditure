export interface Expense {
  id: string
  date: string
  category: string
  amount: number
  description: string
  paymentMethod?: string
  tags?: string[]
  isRecurring?: boolean
  recurringId?: string
  notes?: string
}

export interface Budget {
  id: string
  category: string
  amount: number
  period: "monthly" | "weekly" | "yearly"
  startDate: string
  endDate?: string
  alertThreshold: number
}

export interface RecurringExpense {
  id: string
  category: string
  amount: number
  description: string
  frequency: "daily" | "weekly" | "monthly"
  startDate: string
  endDate?: string
  lastGenerated?: string
  isActive: boolean
}

export interface ExpenseFilters {
  category?: string
  dateFrom?: string
  dateTo?: string
  amountMin?: number
  amountMax?: number
  paymentMethod?: string
  searchTerm?: string
}

export interface AppSettings {
  currency: string
  dateFormat: string
  theme: "light" | "dark" | "system"
  notifications: boolean
  budgetAlerts: boolean
}
