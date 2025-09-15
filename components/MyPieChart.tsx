// components/MyPieChart.tsx

"use client";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartData,
  PluginOptionsByType,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

// Define the structure of the data this component expects
interface ChartProps {
  chartData: {
    name: string;
    value: number;
    color: string;
  }[];
}

export function MyPieChart({ chartData }: ChartProps) {
  const data: ChartData<"pie"> = {
    labels: chartData.map((item) => item.name),
    datasets: [
      {
        label: "Expenses",
        data: chartData.map((item) => item.value),
        backgroundColor: chartData.map((item) => item.color),
        borderColor: "#ffffff", // Adds a nice white border between slices
        borderWidth: 2,
        hoverOffset: 8, // Makes the slice pop out on hover
      },
    ],
  };

  // --- IMPROVED UI OPTIONS ---
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      // Hide the default legend, as the tooltip is enough
      legend: {
        display: false,
      },
      // Hide the default title, as you have one in the CardHeader
      title: {
        display: false,
      },
      // Customize the tooltip to show currency
      tooltip: {
        backgroundColor: "#111827", // Dark background
        titleFont: {
          size: 14,
          weight: "bold" as const,
        },
        bodyFont: {
          size: 12,
        },
        padding: 10,
        cornerRadius: 4,
        displayColors: true, // Hide the little color box
        callbacks: {
          label: function (context: any) {
            const label = context.label || "";
            const value = context.parsed || 0;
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
    // Removes the labels from appearing on the pie slices themselves
    cutout: "30%", // This turns the Pie chart into a Donut chart, which looks more modern
  };

  return <Pie data={data} options={options} />;
}
