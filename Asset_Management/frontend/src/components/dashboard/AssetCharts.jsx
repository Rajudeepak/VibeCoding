import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const AssetCharts = ({ assets }) => {
  // Guard against the assets prop being undefined or not an array during initial render or data fetching.
  if (!Array.isArray(assets)) {
    return null; // Or you could return a loading skeleton/placeholder
  }

  // Data for Status Doughnut Chart
  const statusCounts = assets.reduce((acc, asset) => {
    acc[asset.status] = (acc[asset.status] || 0) + 1;
    return acc;
  }, {});

  const statusData = {
    labels: Object.keys(statusCounts),
    datasets: [{
      data: Object.values(statusCounts),
      backgroundColor: ['#34D399', '#FBBF24', '#EF4444', '#60A5FA'],
      hoverBackgroundColor: ['#10B981', '#F59E0B', '#DC2626', '#3B82F6'],
    }],
  };

  // Data for Type Bar Chart
  const typeCounts = assets.reduce((acc, asset) => {
    acc[asset.type] = (acc[asset.type] || 0) + 1;
    return acc;
  }, {});

  const typeData = {
    labels: Object.keys(typeCounts),
    datasets: [{
      label: 'Count',
      data: Object.values(typeCounts),
      backgroundColor: 'rgba(99, 102, 241, 0.6)',
      borderColor: 'rgba(99, 102, 241, 1)',
      borderWidth: 1,
    }],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Asset Status Distribution',
        font: { size: 16 },
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          precision: 0,
        },
      },
    },
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Asset Type Count', font: { size: 16 } },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Assets by Status</h3>
        <div className="h-64">
          <Doughnut data={statusData} options={doughnutOptions} />
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Assets by Type</h3>
        <div className="h-64">
          <Bar data={typeData} options={barOptions} />
        </div>
      </div>
    </div>
  );
};

export default AssetCharts;