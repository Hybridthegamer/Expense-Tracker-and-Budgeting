import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SpendingPieChart from '../components/Charts/SpendingPieChart';
import MonthlyBarChart from '../components/Charts/MonthlyBarChart';
import TrendLineChart from '../components/Charts/TrendLineChart';
import BudgetCard from '../components/Budget/BudgetCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const fmt = (amount, currency = 'NGN') =>
  `${currency} ${parseFloat(amount || 0).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;

const StatCard = ({ label, value, color, icon }) => (
  <div className="stat-card">
    <div className="flex items-center justify-between mb-3">
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
        </svg>
      </div>
    </div>
    <p className="text-xl font-bold text-gray-900">{value}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/dashboard');
        setStats(data.data);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <LoadingSpinner />;

  const currency = user?.currency || 'NGN';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Hello, {user?.first_name} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">Here's your financial overview</p>
      </div>

      {stats?.unread_alerts > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-3">
          <svg className="w-5 h-5 text-orange-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <p className="text-sm text-orange-700">
            You have <strong>{stats.unread_alerts} unread budget alert{stats.unread_alerts > 1 ? 's' : ''}</strong>.
            Check your budgets below.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Income" value={fmt(stats?.total_income, currency)} color="bg-green-500"
          icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        <StatCard label="Total Expenses" value={fmt(stats?.total_expenses, currency)} color="bg-red-500"
          icon="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        <StatCard label="Net Balance" value={fmt(stats?.net_balance, currency)} color="bg-indigo-500"
          icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        <StatCard label="This Month" value={fmt(stats?.this_month_expenses, currency)} color="bg-purple-500"
          icon="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Spending by Category</h2>
          <SpendingPieChart data={stats?.top_categories} />
        </div>
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Income vs Expenses (6 Months)</h2>
          <MonthlyBarChart data={stats?.monthly_chart} />
        </div>
      </div>

      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Spending Trend (This Month)</h2>
        <TrendLineChart dailyExpenses={stats?.daily_expenses} currency={currency} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Active Budgets</h2>
            <Link to="/budgets" className="text-xs text-indigo-600 hover:underline">View all</Link>
          </div>
          {stats?.budget_summary?.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              No budgets yet. <Link to="/budgets" className="text-indigo-600 hover:underline">Create one</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {stats?.budget_summary?.slice(0, 3).map((b) => (
                <BudgetCard key={b.budget_id} budget={b} currency={currency} />
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Recent Transactions</h2>
            <Link to="/transactions" className="text-xs text-indigo-600 hover:underline">View all</Link>
          </div>
          {stats?.recent_transactions?.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              No transactions yet. <Link to="/transactions" className="text-indigo-600 hover:underline">Add one</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {stats?.recent_transactions?.map((t) => (
                <div key={t.transaction_id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.Category?.color || '#6366f1' }} />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{t.description || t.Category?.name || 'Transaction'}</p>
                      <p className="text-xs text-gray-400">{t.Category?.name} · {new Date(t.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {t.type === 'income' ? '+' : '-'}{fmt(t.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
