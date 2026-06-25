import React from 'react';

const getBarColor = (pct) => {
  if (pct >= 100) return 'bg-red-500';
  if (pct >= 80) return 'bg-orange-400';
  if (pct >= 50) return 'bg-yellow-400';
  return 'bg-green-500';
};

const getTextColor = (pct) => {
  if (pct >= 100) return 'text-red-600';
  if (pct >= 80) return 'text-orange-600';
  if (pct >= 50) return 'text-yellow-600';
  return 'text-green-600';
};

const formatCurrency = (amount, currency = 'NGN') =>
  `${currency} ${parseFloat(amount || 0).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;

const BudgetCard = ({ budget, currency, onDelete }) => {
  const pct = Math.min(budget.utilisation_pct || 0, 100);
  const catColor = budget.Category?.color || '#6366f1';

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: catColor }} />
          <div>
            <p className="font-semibold text-gray-900 text-sm">{budget.budget_name}</p>
            <p className="text-xs text-gray-500">{budget.Category?.name} · {budget.period}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className={`text-xs font-semibold ${getTextColor(budget.utilisation_pct)}`}>
            {budget.utilisation_pct?.toFixed(1)}%
          </span>
          {onDelete && (
            <button onClick={() => onDelete(budget.budget_id)} className="ml-2 text-gray-300 hover:text-red-400 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${getBarColor(budget.utilisation_pct)}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-gray-500">
        <span>Spent: <strong className="text-gray-800">{formatCurrency(budget.total_spent, currency)}</strong></span>
        <span>Limit: <strong className="text-gray-800">{formatCurrency(budget.amount_limit, currency)}</strong></span>
      </div>
      <p className="text-xs text-gray-400 mt-1">
        Remaining: <strong className={getTextColor(budget.utilisation_pct)}>{formatCurrency(budget.remaining, currency)}</strong>
      </p>

      <p className="text-xs text-gray-400 mt-2">
        {new Date(budget.start_date).toLocaleDateString()} – {new Date(budget.end_date).toLocaleDateString()}
      </p>

      {budget.utilisation_pct >= 100 && (
        <div className="mt-2 bg-red-50 text-red-700 text-xs px-2 py-1 rounded">Budget limit exceeded!</div>
      )}
      {budget.utilisation_pct >= 80 && budget.utilisation_pct < 100 && (
        <div className="mt-2 bg-orange-50 text-orange-700 text-xs px-2 py-1 rounded">Approaching budget limit</div>
      )}
    </div>
  );
};

export default BudgetCard;
