import React from 'react';
import { Doughnut } from 'react-chartjs-2';

const SpendingPieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No expense data for this month.
      </div>
    );
  }

  const chartData = {
    labels: data.map((d) => d.Category?.name || 'Other'),
    datasets: [{
      data: data.map((d) => parseFloat(d.total)),
      backgroundColor: data.map((d) => d.Category?.color || '#6366f1'),
      borderWidth: 2,
      borderColor: '#ffffff',
      hoverBorderWidth: 3,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { font: { size: 11 }, padding: 16 } },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ₦${parseFloat(ctx.raw).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    cutout: '65%',
  };

  return (
    <div style={{ height: '240px' }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export default SpendingPieChart;
