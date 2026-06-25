import React from 'react';
import { Bar } from 'react-chartjs-2';

const MonthlyBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No data available.</div>;
  }

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Income',
        data: data.map((d) => d.income),
        backgroundColor: 'rgba(34,197,94,0.7)',
        borderRadius: 4,
      },
      {
        label: 'Expenses',
        data: data.map((d) => d.expenses),
        backgroundColor: 'rgba(239,68,68,0.7)',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { size: 11 } } },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ₦${parseFloat(ctx.raw).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      y: { beginAtZero: true, ticks: { callback: (v) => `₦${(v / 1000).toFixed(0)}k` } },
      x: { grid: { display: false } },
    },
  };

  return (
    <div style={{ height: '240px' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default MonthlyBarChart;
