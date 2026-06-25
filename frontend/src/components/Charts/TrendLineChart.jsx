import React from 'react';
import { Line } from 'react-chartjs-2';

const TrendLineChart = ({ dailyExpenses, currency = 'NGN' }) => {
  if (!dailyExpenses || dailyExpenses.length === 0) {
    return <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No spending data this month.</div>;
  }

  let cumulative = 0;
  const cumulativeData = dailyExpenses.map((d) => {
    cumulative += parseFloat(d.daily_total);
    return { x: d.date, y: cumulative };
  });

  const chartData = {
    labels: cumulativeData.map((d) => d.x),
    datasets: [{
      label: 'Cumulative Spending',
      data: cumulativeData.map((d) => d.y),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99,102,241,0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ₦${parseFloat(ctx.raw).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      y: { beginAtZero: true, ticks: { callback: (v) => `₦${(v / 1000).toFixed(0)}k` } },
      x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } },
    },
  };

  return (
    <div style={{ height: '240px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export default TrendLineChart;
