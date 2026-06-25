import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/common/Modal';
import BudgetCard from '../components/Budget/BudgetCard';
import { useToast } from '../components/common/Toast';
import LoadingSpinner from '../components/common/LoadingSpinner';

const EMPTY_FORM = {
  budget_name: '',
  category_id: '',
  amount_limit: '',
  period: 'monthly',
  start_date: new Date().toISOString().slice(0, 10),
  end_date: '',
};

const Budgets = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency || 'NGN';

  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [budgetsRes, catsRes] = await Promise.all([
        api.get('/budgets'),
        api.get('/categories?type=expense'),
      ]);
      setBudgets(budgetsRes.data.data?.budgets || []);
      setCategories(catsRes.data.data?.categories || []);
    } catch {
      toast('Failed to load budgets.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const computeDefaultEndDate = (startDate, period) => {
    const d = new Date(startDate);
    if (period === 'monthly') d.setMonth(d.getMonth() + 1);
    else d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  };

  const handlePeriodChange = (e) => {
    const period = e.target.value;
    setForm({ ...form, period, end_date: computeDefaultEndDate(form.start_date, period) });
  };

  const handleStartDateChange = (e) => {
    const start_date = e.target.value;
    setForm({ ...form, start_date, end_date: computeDefaultEndDate(start_date, form.period) });
  };

  const openAdd = () => {
    const start = new Date().toISOString().slice(0, 10);
    setForm({ ...EMPTY_FORM, start_date: start, end_date: computeDefaultEndDate(start, 'monthly') });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/budgets', form);
      toast('Budget created successfully.', 'success');
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to save budget.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await api.delete(`/budgets/${id}`);
      toast('Budget deleted.', 'success');
      fetchAll();
    } catch {
      toast('Failed to delete budget.', 'error');
    }
  };

  const activeBudgets = budgets.filter((b) => b.is_active);
  const inactiveBudgets = budgets.filter((b) => !b.is_active);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-500 text-sm mt-1">{activeBudgets.length} active budget{activeBudgets.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Budget
        </button>
      </div>

      {activeBudgets.length === 0 && inactiveBudgets.length === 0 ? (
        <div className="card text-center py-16">
          <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-gray-500 font-medium">No budgets yet</p>
          <p className="text-gray-400 text-sm mt-1">Create your first budget to start tracking spending.</p>
          <button onClick={openAdd} className="btn-primary mt-4">Create Budget</button>
        </div>
      ) : (
        <>
          {activeBudgets.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Active Budgets</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeBudgets.map((b) => (
                  <BudgetCard key={b.budget_id} budget={b} currency={currency} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}
          {inactiveBudgets.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Inactive Budgets</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
                {inactiveBudgets.map((b) => (
                  <BudgetCard key={b.budget_id} budget={b} currency={currency} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create New Budget">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget Name</label>
            <input type="text" value={form.budget_name} onChange={(e) => setForm({ ...form, budget_name: e.target.value })} required className="input-field" placeholder="e.g. Monthly Groceries" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required className="input-field">
              <option value="">Select category…</option>
              {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Spending Limit ({currency})</label>
            <input type="number" step="0.01" min="1" value={form.amount_limit} onChange={(e) => setForm({ ...form, amount_limit: e.target.value })} required className="input-field" placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period</label>
            <select value={form.period} onChange={handlePeriodChange} className="input-field">
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" value={form.start_date} onChange={handleStartDateChange} required className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required className="input-field" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving…' : 'Create Budget'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Budgets;
