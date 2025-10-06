import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import heroBackground from '@/assets/hero-background.jpg';
import { ArrowLeft, TrendingUp, PieChart, Calendar, BarChart3, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  LineChart, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell,
  AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, eachWeekOfInterval, startOfWeek, endOfWeek, subMonths } from 'date-fns';

const COLORS = ['#ff6b35', '#4a90e2', '#7b68ee', '#50c878', '#ffa500', '#ff69b4', '#20b2aa', '#dda0dd'];

const Analytics = () => {
  const { user } = useAuth();

  // Expenses over time (daily)
  const { data: dailyExpenses } = useQuery({
    queryKey: ['daily-expenses', user?.id],
    queryFn: async () => {
      const start = startOfMonth(new Date());
      const end = endOfMonth(new Date());
      
      const { data, error } = await supabase
        .from('expenses')
        .select('amount, date')
        .eq('user_id', user?.id)
        .gte('date', format(start, 'yyyy-MM-dd'))
        .lte('date', format(end, 'yyyy-MM-dd'))
        .order('date', { ascending: true });
      
      if (error) throw error;

      const days = eachDayOfInterval({ start, end });
      const expensesByDay = days.map(day => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayExpenses = data.filter(e => e.date === dayStr);
        const total = dayExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
        return { date: format(day, 'MMM dd'), amount: total };
      });

      return expensesByDay;
    },
    enabled: !!user,
  });

  // Income vs Expenses (last 6 months)
  const { data: monthlyComparison } = useQuery({
    queryKey: ['monthly-comparison', user?.id],
    queryFn: async () => {
      const months = Array.from({ length: 6 }, (_, i) => subMonths(new Date(), 5 - i));
      
      const result = await Promise.all(
        months.map(async (month) => {
          const start = startOfMonth(month);
          const end = endOfMonth(month);
          
          const [expenses, income] = await Promise.all([
            supabase
              .from('expenses')
              .select('amount')
              .eq('user_id', user?.id)
              .gte('date', format(start, 'yyyy-MM-dd'))
              .lte('date', format(end, 'yyyy-MM-dd')),
            supabase
              .from('income')
              .select('amount')
              .eq('user_id', user?.id)
              .gte('date', format(start, 'yyyy-MM-dd'))
              .lte('date', format(end, 'yyyy-MM-dd'))
          ]);

          const totalExpenses = expenses.data?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
          const totalIncome = income.data?.reduce((sum, i) => sum + Number(i.amount), 0) || 0;

          return {
            month: format(month, 'MMM'),
            expenses: totalExpenses,
            income: totalIncome,
            savings: totalIncome - totalExpenses,
          };
        })
      );

      return result;
    },
    enabled: !!user,
  });

  // Cumulative budget usage
  const { data: budgetProgression } = useQuery({
    queryKey: ['budget-progression', user?.id],
    queryFn: async () => {
      const start = startOfMonth(new Date());
      const end = endOfMonth(new Date());
      
      const [expensesData, profileData] = await Promise.all([
        supabase
          .from('expenses')
          .select('amount, date')
          .eq('user_id', user?.id)
          .gte('date', format(start, 'yyyy-MM-dd'))
          .lte('date', format(end, 'yyyy-MM-dd'))
          .order('date', { ascending: true }),
        supabase
          .from('profiles')
          .select('monthly_budget')
          .eq('user_id', user?.id)
          .single()
      ]);

      if (expensesData.error) throw expensesData.error;

      const budget = Number(profileData.data?.monthly_budget) || 0;
      const days = eachDayOfInterval({ start, end });
      
      let cumulative = 0;
      const progression = days.map(day => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayExpenses = expensesData.data?.filter(e => e.date === dayStr) || [];
        cumulative += dayExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
        
        return {
          date: format(day, 'MMM dd'),
          spent: cumulative,
          budget: budget,
          percentage: budget > 0 ? (cumulative / budget) * 100 : 0,
        };
      });

      return progression;
    },
    enabled: !!user,
  });

  // Category distribution (Pie Chart)
  const { data: categoryDistribution } = useQuery({
    queryKey: ['category-distribution', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          amount,
          expense_categories (name, color)
        `)
        .eq('user_id', user?.id);
      
      if (error) throw error;
      
      const breakdown = data.reduce((acc: any, expense: any) => {
        const category = expense.expense_categories?.name || 'Uncategorized';
        const color = expense.expense_categories?.color || '#888';
        if (!acc[category]) {
          acc[category] = { total: 0, color };
        }
        acc[category].total += Number(expense.amount);
        return acc;
      }, {});
      
      return Object.entries(breakdown).map(([name, data]: [string, any]) => ({
        name,
        value: data.total,
        color: data.color,
      }));
    },
    enabled: !!user,
  });

  // Categories by week (Stacked Bar)
  const { data: categoryByWeek } = useQuery({
    queryKey: ['category-by-week', user?.id],
    queryFn: async () => {
      const start = startOfMonth(new Date());
      const end = endOfMonth(new Date());
      const weeks = eachWeekOfInterval({ start, end });
      
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          amount,
          date,
          expense_categories (name)
        `)
        .eq('user_id', user?.id)
        .gte('date', format(start, 'yyyy-MM-dd'))
        .lte('date', format(end, 'yyyy-MM-dd'));
      
      if (error) throw error;

      const weeklyData = weeks.map(weekStart => {
        const weekEnd = endOfWeek(weekStart);
        const weekLabel = `Week ${format(weekStart, 'dd')}`;
        
        const weekExpenses = data.filter(e => {
          const expDate = new Date(e.date);
          return expDate >= weekStart && expDate <= weekEnd;
        });

        const categories: any = { week: weekLabel };
        weekExpenses.forEach(e => {
          const cat = e.expense_categories?.name || 'Other';
          categories[cat] = (categories[cat] || 0) + Number(e.amount);
        });

        return categories;
      });

      return weeklyData;
    },
    enabled: !!user,
  });

  // Top 5 vendors
  const { data: topVendors } = useQuery({
    queryKey: ['top-vendors', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select('vendor, amount')
        .eq('user_id', user?.id)
        .not('vendor', 'is', null);
      
      if (error) throw error;

      const vendorMap = data.reduce((acc: any, e: any) => {
        if (!e.vendor) return acc;
        if (!acc[e.vendor]) acc[e.vendor] = 0;
        acc[e.vendor] += Number(e.amount);
        return acc;
      }, {});

      return Object.entries(vendorMap)
        .map(([vendor, total]: [string, any]) => ({ vendor, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);
    },
    enabled: !!user,
  });

  // Recurring vs One-time
  const { data: recurringVsOneTime } = useQuery({
    queryKey: ['recurring-vs-onetime', user?.id],
    queryFn: async () => {
      const start = startOfMonth(new Date());
      const end = endOfMonth(new Date());
      
      const { data, error } = await supabase
        .from('expenses')
        .select('amount, is_recurring, date')
        .eq('user_id', user?.id)
        .gte('date', format(start, 'yyyy-MM-dd'))
        .lte('date', format(end, 'yyyy-MM-dd'));
      
      if (error) throw error;

      const weeks = eachWeekOfInterval({ start, end });
      
      return weeks.map(weekStart => {
        const weekEnd = endOfWeek(weekStart);
        const weekExpenses = data.filter(e => {
          const expDate = new Date(e.date);
          return expDate >= weekStart && expDate <= weekEnd;
        });

        const recurring = weekExpenses.filter(e => e.is_recurring).reduce((sum, e) => sum + Number(e.amount), 0);
        const oneTime = weekExpenses.filter(e => !e.is_recurring).reduce((sum, e) => sum + Number(e.amount), 0);

        return {
          week: `Week ${format(weekStart, 'dd')}`,
          recurring,
          oneTime,
        };
      });
    },
    enabled: !!user,
  });

  // Projected expenses (linear regression forecast)
  const { data: projectedExpenses } = useQuery({
    queryKey: ['projected-expenses', user?.id],
    queryFn: async () => {
      const start = startOfMonth(new Date());
      const end = endOfMonth(new Date());
      
      const { data, error } = await supabase
        .from('expenses')
        .select('amount, date')
        .eq('user_id', user?.id)
        .gte('date', format(start, 'yyyy-MM-dd'))
        .lte('date', format(end, 'yyyy-MM-dd'))
        .order('date', { ascending: true });
      
      if (error) throw error;

      const days = eachDayOfInterval({ start, end });
      const today = new Date();
      
      // Build cumulative actual data
      let cumulative = 0;
      const dataPoints: { x: number; y: number }[] = [];
      
      const actualData = days.map((day, i) => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayExpenses = data.filter(e => e.date === dayStr);
        cumulative += dayExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
        
        if (day <= today) {
          dataPoints.push({ x: i, y: cumulative });
        }
        
        return {
          date: format(day, 'MMM dd'),
          actual: day <= today ? cumulative : null,
          projected: null,
        };
      });

      // Linear regression: y = mx + b
      // Calculate slope (m) and y-intercept (b) using least squares method
      if (dataPoints.length >= 2) {
        const n = dataPoints.length;
        const sumX = dataPoints.reduce((sum, p) => sum + p.x, 0);
        const sumY = dataPoints.reduce((sum, p) => sum + p.y, 0);
        const sumXY = dataPoints.reduce((sum, p) => sum + p.x * p.y, 0);
        const sumXX = dataPoints.reduce((sum, p) => sum + p.x * p.x, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        // Apply projection to future days
        actualData.forEach((item, i) => {
          const dayDate = new Date(start);
          dayDate.setDate(start.getDate() + i);
          
          if (dayDate > today) {
            item.projected = Math.max(0, slope * i + intercept);
          }
        });
      }

      return actualData;
    },
    enabled: !!user,
  });

  // Cash flow timeline (combined income and expenses)
  const { data: cashFlowTimeline } = useQuery({
    queryKey: ['cash-flow-timeline', user?.id],
    queryFn: async () => {
      const start = startOfMonth(new Date());
      const end = endOfMonth(new Date());
      
      const [expensesData, incomeData] = await Promise.all([
        supabase
          .from('expenses')
          .select('amount, date, title')
          .eq('user_id', user?.id)
          .gte('date', format(start, 'yyyy-MM-dd'))
          .lte('date', format(end, 'yyyy-MM-dd'))
          .order('date', { ascending: true }),
        supabase
          .from('income')
          .select('amount, date, title')
          .eq('user_id', user?.id)
          .gte('date', format(start, 'yyyy-MM-dd'))
          .lte('date', format(end, 'yyyy-MM-dd'))
          .order('date', { ascending: true })
      ]);

      if (expensesData.error) throw expensesData.error;
      if (incomeData.error) throw incomeData.error;

      const transactions = [
        ...expensesData.data.map(e => ({ ...e, type: 'expense', amount: -Number(e.amount) })),
        ...incomeData.data.map(i => ({ ...i, type: 'income', amount: Number(i.amount) })),
      ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      let balance = 0;
      return transactions.map(t => {
        balance += t.amount;
        return {
          date: format(new Date(t.date), 'MMM dd'),
          title: t.title,
          amount: Math.abs(t.amount),
          balance,
          type: t.type,
        };
      });
    },
    enabled: !!user,
  });

  return (
    <div 
      className="min-h-screen pwa-safe-area"
      style={{
        backgroundImage: `url(${heroBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative z-10">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button asChild variant="ghost" className="mb-6 text-foreground hover:bg-white/10">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Analytics & Insights
            </h1>
            <p className="text-muted-foreground">
              Comprehensive analysis of your financial patterns
            </p>
          </div>

          {/* Expense & Income Tracking */}
          <div className="grid gap-6 lg:grid-cols-2 mb-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <TrendingUp className="h-5 w-5" />
                  Daily Expenses Trend
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Your spending pattern this month
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyExpenses}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="amount" stroke="#ff6b35" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <BarChart3 className="h-5 w-5" />
                  Income vs Expenses (6 Months)
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Monthly comparison and trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Bar dataKey="income" fill="#50c878" />
                    <Bar dataKey="expenses" fill="#ff6b35" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Budget Usage Progression */}
          <Card className="glass border-white/10 mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Activity className="h-5 w-5" />
                Budget Usage Progression
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Track how quickly you're spending your monthly budget
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={budgetProgression}>
                  <defs>
                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff6b35" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#ff6b35" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="spent" stroke="#ff6b35" fillOpacity={1} fill="url(#colorSpent)" />
                  <Line type="monotone" dataKey="budget" stroke="#4a90e2" strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category Insights */}
          <div className="grid gap-6 lg:grid-cols-2 mb-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <PieChart className="h-5 w-5" />
                  Expense Distribution by Category
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Where your money goes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPie>
                    <Pie
                      data={categoryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => entry.name}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryDistribution?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                      formatter={(value: any) => `$${value.toFixed(2)}`}
                    />
                  </RechartsPie>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Calendar className="h-5 w-5" />
                  Categories by Week
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Weekly spending breakdown
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryByWeek}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="week" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    {categoryByWeek && categoryByWeek.length > 0 && 
                      Object.keys(categoryByWeek[0])
                        .filter(key => key !== 'week')
                        .map((key, index) => (
                          <Bar key={key} dataKey={key} stackId="a" fill={COLORS[index % COLORS.length]} />
                        ))
                    }
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Forecasting & Analysis */}
          <div className="grid gap-6 lg:grid-cols-2 mb-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="text-foreground">Projected End-of-Month Expenses</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Based on your current spending pattern
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={projectedExpenses}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="actual" stroke="#ff6b35" strokeWidth={2} />
                    <Line type="monotone" dataKey="projected" stroke="#4a90e2" strokeWidth={2} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="text-foreground">Top 5 Vendors</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Where you spend the most
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topVendors} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis type="number" stroke="rgba(255,255,255,0.5)" />
                    <YAxis dataKey="vendor" type="category" stroke="rgba(255,255,255,0.5)" width={100} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                      formatter={(value: any) => `$${value.toFixed(2)}`}
                    />
                    <Bar dataKey="total" fill="#7b68ee" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Recurring vs One-time */}
          <Card className="glass border-white/10 mb-6">
            <CardHeader>
              <CardTitle className="text-foreground">Recurring vs One-time Expenses</CardTitle>
              <CardDescription className="text-muted-foreground">
                Subscription costs vs irregular spending
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={recurringVsOneTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="week" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Bar dataKey="recurring" stackId="a" fill="#ffa500" />
                  <Bar dataKey="oneTime" stackId="a" fill="#20b2aa" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Cash Flow Timeline */}
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-foreground">Cash Flow Timeline</CardTitle>
              <CardDescription className="text-muted-foreground">
                Chronological view of all financial transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {cashFlowTimeline?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${item.type === 'income' ? 'bg-income' : 'bg-expense'}`} />
                      <div>
                        <p className="text-foreground font-medium">{item.title}</p>
                        <p className="text-muted-foreground text-sm">{item.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${item.type === 'income' ? 'text-income' : 'text-expense'}`}>
                        {item.type === 'income' ? '+' : '-'}${item.amount.toFixed(2)}
                      </p>
                      <p className="text-muted-foreground text-sm">Balance: ${item.balance.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
                {(!cashFlowTimeline || cashFlowTimeline.length === 0) && (
                  <p className="text-center text-muted-foreground py-8">
                    No transactions yet. Start adding income and expenses to see your cash flow!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default Analytics;
