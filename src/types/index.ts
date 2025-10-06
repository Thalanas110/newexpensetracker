export interface Profile {
  id: string;
  user_id: string;
  full_name?: string;
  age?: number;
  email?: string;
  avatar_url?: string;
  monthly_budget: number;
  budget_goal: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface ExpenseCategory {
  id: string;
  user_id: string;
  name: string;
  icon?: string;
  color: string;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  category_id?: string;
  title: string;
  amount: number;
  description?: string;
  date: string;
  is_recurring: boolean;
  recurring_frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  created_at: string;
  updated_at: string;
  category?: ExpenseCategory;
}

export interface BudgetGoal {
  id: string;
  user_id: string;
  category_id: string;
  target_amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  created_at: string;
  updated_at: string;
  category?: ExpenseCategory;
}

export interface Income {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  description?: string;
  date: string;
  is_recurring: boolean;
  recurring_frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  created_at: string;
}

export interface DashboardStats {
  totalExpenses: number;
  totalIncome: number;
  monthlyBudget: number;
  remainingBudget: number;
  expensesByCategory: Array<{
    category: string;
    amount: number;
    color: string;
  }>;
}