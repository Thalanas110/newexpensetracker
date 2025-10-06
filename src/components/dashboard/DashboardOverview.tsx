import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Target,
  Calendar,
  PieChart
} from 'lucide-react';
import { DashboardStats } from '@/types';

export default function DashboardOverview() {
  const { user } = useAuth();
  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('available_balance')
        .eq('user_id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const [stats, setStats] = useState<DashboardStats>({
    totalExpenses: 0,
    totalIncome: 0,
    monthlyBudget: 0,
    remainingBudget: 0,
    expensesByCategory: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardStats();
    }
  }, [user]);

  const fetchDashboardStats = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Get current month dates
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

      // Fetch user profile for budget info
      const { data: profile } = await supabase
        .from('profiles')
        .select('monthly_budget')
        .eq('user_id', user.id)
        .single();

      // Fetch current month expenses
      const { data: expenses } = await supabase
        .from('expenses')
        .select(`
          amount,
          category_id,
          expense_categories (name, color)
        `)
        .eq('user_id', user.id)
        .gte('date', firstDay)
        .lte('date', lastDay);

      // Fetch current month income
      const { data: income } = await supabase
        .from('income')
        .select('amount')
        .eq('user_id', user.id)
        .gte('date', firstDay)
        .lte('date', lastDay);

      const totalExpenses = expenses?.reduce((sum, exp) => sum + Number(exp.amount), 0) || 0;
      const totalIncome = income?.reduce((sum, inc) => sum + Number(inc.amount), 0) || 0;
      const monthlyBudget = Number(profile?.monthly_budget) || 0;
      const remainingBudget = monthlyBudget - totalExpenses;

      // Group expenses by category
      const categoryMap = new Map();
      expenses?.forEach((expense) => {
        const category = expense.expense_categories?.name || 'Uncategorized';
        const color = expense.expense_categories?.color || '#gray';
        const amount = Number(expense.amount);
        
        if (categoryMap.has(category)) {
          categoryMap.set(category, {
            ...categoryMap.get(category),
            amount: categoryMap.get(category).amount + amount,
          });
        } else {
          categoryMap.set(category, { category, amount, color });
        }
      });

      const expensesByCategory = Array.from(categoryMap.values())
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5); // Top 5 categories

      setStats({
        totalExpenses,
        totalIncome,
        monthlyBudget,
        remainingBudget,
        expensesByCategory,
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const budgetProgress = stats.monthlyBudget > 0 
    ? Math.min((stats.totalExpenses / stats.monthlyBudget) * 100, 100) 
    : 0;

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="glass animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-white/20 rounded w-3/4 mb-2" />
              <div className="h-8 bg-white/20 rounded w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Expenses
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-expense" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              ${stats.totalExpenses.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Income
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-income" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              ${stats.totalIncome.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Monthly Budget
            </CardTitle>
            <Target className="h-4 w-4 text-budget" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              ${stats.monthlyBudget.toFixed(2)}
            </div>
            <div className="mt-2">
              <Progress value={budgetProgress} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {budgetProgress.toFixed(1)}% used
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Available Balance
            </CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              (stats.remainingBudget + (profile?.available_balance || 0)) >= 0 ? 'text-income' : 'text-expense'
            }`}>
              ${(Math.abs(stats.remainingBudget) + Number(profile?.available_balance || 0)).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Budget remaining + cash on hand
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Expenses by Category */}
      {stats.expensesByCategory.length > 0 && (
        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-foreground">
              <PieChart className="h-5 w-5" />
              <span>Top Expense Categories</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.expensesByCategory.map((category, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-foreground text-sm">{category.category}</span>
                  </div>
                  <span className="text-foreground font-medium">
                    ${category.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}