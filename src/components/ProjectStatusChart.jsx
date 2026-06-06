import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";

const ProjectStatusChart = ({ data, type = "pie", height = 300 }) => {
  // Default data if none provided
  const defaultData = [
    { name: "Pending", value: 0, color: "#f59e0b" },
    { name: "In Progress", value: 0, color: "#3b82f6" },
    { name: "Completed", value: 0, color: "#10b981" },
  ];

  const chartData = data && data.length > 0 ? data : defaultData;

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 shadow-lg rounded-lg border border-gray-200">
          <p className="font-semibold text-gray-800">{payload[0].name}</p>
          <p className="text-sm text-gray-600">
            Count: <span className="font-bold">{payload[0].value}</span>
          </p>
          {payload[0].payload.percentage && (
            <p className="text-sm text-gray-600">
              Percentage:{" "}
              <span className="font-bold">
                {payload[0].payload.percentage}%
              </span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Pie Chart
  const renderPieChart = () => (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) =>
            `${name}: ${(percent * 100).toFixed(0)}%`
          }
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color || defaultData[index]?.color}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="bottom"
          height={36}
          formatter={(value, entry) => (
            <span className="text-sm text-gray-700">{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );

  // Bar Chart
  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Bar dataKey="value" fill="#8884d8">
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color || defaultData[index]?.color}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  // Donut Chart (Variation of Pie)
  const renderDonutChart = () => (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          fill="#8884d8"
          paddingAngle={5}
          dataKey="value"
          label={({ name, percent }) =>
            `${name}: ${(percent * 100).toFixed(0)}%`
          }
        >
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color || defaultData[index]?.color}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend verticalAlign="bottom" height={36} />
      </PieChart>
    </ResponsiveContainer>
  );

  // Horizontal Bar Chart
  const renderHorizontalBarChart = () => (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        layout="vertical"
        data={chartData}
        margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" />
        <YAxis type="category" dataKey="name" />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Bar dataKey="value" fill="#8884d8">
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color || defaultData[index]?.color}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  // Gauge Chart (for completion rate)
  const renderGaugeChart = () => {
    const total = chartData.reduce((sum, item) => sum + item.value, 0);
    const completed =
      chartData.find((item) => item.name === "Completed")?.value || 0;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    const angle = (percentage / 100) * 180;

    return (
      <div
        className="flex flex-col items-center justify-center"
        style={{ height: `${height}px` }}
      >
        <div className="relative w-48 h-48">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            {/* Background arc */}
            <path
              d="M 10 90 A 40 40 0 0 1 90 90"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Progress arc */}
            <path
              d="M 10 90 A 40 40 0 0 1 90 90"
              fill="none"
              stroke="#10b981"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(angle / 180) * 251.2} 251.2`}
              transform="rotate(-90 50 50)"
            />
            {/* Center text */}
            <text
              x="50"
              y="45"
              textAnchor="middle"
              className="text-2xl font-bold fill-gray-800"
            >
              {percentage.toFixed(0)}%
            </text>
            <text
              x="50"
              y="60"
              textAnchor="middle"
              className="text-xs fill-gray-500"
            >
              Completion Rate
            </text>
          </svg>
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            {completed} of {total} projects completed
          </p>
        </div>
      </div>
    );
  };

  // Card View (for small screens)
  const renderCardView = () => (
    <div className="grid grid-cols-1 gap-4">
      {chartData.map((item, index) => (
        <div key={index} className="bg-gray-50 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: item.color || defaultData[index]?.color,
                }}
              />
              <span className="font-medium text-gray-800">{item.name}</span>
            </div>
            <span
              className="text-2xl font-bold"
              style={{ color: item.color || defaultData[index]?.color }}
            >
              {item.value}
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{
                width: `${(item.value / chartData.reduce((sum, i) => sum + i.value, 0)) * 100}%`,
                backgroundColor: item.color || defaultData[index]?.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );

  // Stacked Bar Chart
  const renderStackedBarChart = () => {
    // Transform data for stacked view
    const stackedData = [
      {
        name: "Projects",
        Pending: chartData.find((item) => item.name === "Pending")?.value || 0,
        "In Progress":
          chartData.find((item) => item.name === "In Progress")?.value || 0,
        Completed:
          chartData.find((item) => item.name === "Completed")?.value || 0,
      },
    ];

    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={stackedData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="Pending" stackId="a" fill="#f59e0b" />
          <Bar dataKey="In Progress" stackId="a" fill="#3b82f6" />
          <Bar dataKey="Completed" stackId="a" fill="#10b981" />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  // Area Chart (for trends over time)
  const renderAreaChart = () => {
    // Transform data for trend visualization
    const trendData = chartData.map((item) => ({
      name: item.name,
      value: item.value,
      color: item.color,
    }));

    return (
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={trendData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#8884d8"
            fill="#8884d8"
            fillOpacity={0.3}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  };

  // Select chart type based on prop
  const renderChart = () => {
    switch (type) {
      case "pie":
        return renderPieChart();
      case "donut":
        return renderDonutChart();
      case "bar":
        return renderBarChart();
      case "horizontal-bar":
        return renderHorizontalBarChart();
      case "stacked-bar":
        return renderStackedBarChart();
      case "area":
        return renderAreaChart();
      case "gauge":
        return renderGaugeChart();
      case "card":
        return renderCardView();
      default:
        return renderPieChart();
    }
  };

  return <div className="w-full">{renderChart()}</div>;
};

// Additional component for Project Trend Chart
export const ProjectTrendChart = ({ data, height = 300 }) => {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ height: `${height}px` }}
      >
        <p className="text-gray-500">No trend data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="projects"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: "#3b82f6", r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// Component for displaying statistics summary
export const ProjectStatsSummary = ({ stats }) => {
  const statItems = [
    {
      label: "Total Projects",
      value: stats?.totalProjects || 0,
      color: "bg-blue-500",
    },
    {
      label: "Pending",
      value: stats?.pendingProjects || 0,
      color: "bg-yellow-500",
    },
    {
      label: "In Progress",
      value: stats?.inProgressProjects || 0,
      color: "bg-orange-500",
    },
    {
      label: "Completed",
      value: stats?.completedProjects || 0,
      color: "bg-green-500",
    },
    {
      label: "Completion Rate",
      value: `${stats?.completionRate || 0}%`,
      color: "bg-purple-500",
    },
    {
      label: "Overdue",
      value: stats?.overdueProjects || 0,
      color: "bg-red-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {statItems.map((item, index) => (
        <div key={index} className="bg-white rounded-lg shadow-sm p-4">
          <div
            className={`w-8 h-8 ${item.color} rounded-lg flex items-center justify-center mb-2`}
          >
            <span className="text-white text-xs font-bold">
              {item.label.charAt(0)}
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{item.value}</p>
          <p className="text-xs text-gray-500 mt-1">{item.label}</p>
        </div>
      ))}
    </div>
  );
};

// Component for status distribution with percentages
export const StatusDistribution = ({ data }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const percentage =
          total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
        return (
          <div key={index}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-700">{item.name}</span>
              <span className="text-gray-500">
                {item.value} ({percentage}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProjectStatusChart;
