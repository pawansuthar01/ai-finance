// components/MyBarChart.tsx

"use client";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartData,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// Define the structure of the data this component expects
interface ChartProps {
  chartData: {
    category: string;
    amount: number;
    recommended: number;
  }[];
}

export function MyBarChart({ chartData }: ChartProps) {
  const data: ChartData<"bar"> = {
    labels: chartData.map((item) => item.category),
    datasets: [
      {
        label: "Actual Spending",
        data: chartData.map((item) => item.amount),
        backgroundColor: "#3B82F6", // Blue
        borderRadius: 4,
      },
      {
        label: "Recommended",
        data: chartData.map((item) => item.recommended),
        backgroundColor: "#10B981", // Green
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: false, // Hide the default title
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            const label = context.dataset.label || "";
            const value = context.parsed.y || 0;
            const formattedValue = new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: "INR",
              maximumFractionDigits: 0,
            }).format(value);
            return `${label}: ${formattedValue}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value: any) {
            return `₹${value / 1000}k`;
          },
        },
      },
      x: {
        ticks: {
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
  };

  return <Bar options={options} data={data} />;
}
