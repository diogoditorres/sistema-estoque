"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DashboardData {
  cards: {
    revenue: number;
    cost: number;
    profit: number;
    lowStock: number;
  };
  chartData: {
    name: string;
    Vendas: number;
    Compras: number;
  }[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch("/api/dashboard");
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-slate-100 p-8 flex items-center justify-center">
        <p className="text-slate-500 font-medium">
          Carregando painel financeiro...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8 relative">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-500">Visão Geral do Negócio</p>
          </div>
          <Link
            href="/"
            className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition shadow-sm font-medium"
          >
            &larr; Voltar para Estoque
          </Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-green-500">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
              Total Faturado
            </h3>
            <p className="text-2xl font-black text-slate-800">
              R$ {data.cards.revenue.toFixed(2)}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-red-500">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
              Total Gasto
            </h3>
            <p className="text-2xl font-black text-slate-800">
              R$ {data.cards.cost.toFixed(2)}
            </p>
          </div>

          <div
            className={`bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 ${data.cards.profit >= 0 ? "border-l-blue-500" : "border-l-orange-500"}`}
          >
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
              Lucro Bruto
            </h3>
            <p
              className={`text-2xl font-black ${data.cards.profit >= 0 ? "text-blue-600" : "text-orange-600"}`}
            >
              R$ {data.cards.profit.toFixed(2)}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-amber-500">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
              Alertas de Estoque
            </h3>
            <p className="text-2xl font-black text-slate-800">
              {data.cards.lowStock}{" "}
              <span className="text-sm font-medium text-slate-500">
                produtos acabando
              </span>
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-6">
            Movimentação Financeira (Últimos 7 dias)
          </h2>

          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.chartData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `R$ ${value}`}
                />
                <Tooltip
                  cursor={{ fill: "#f1f5f9" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: "20px" }} />
                <Bar
                  dataKey="Vendas"
                  fill="#22c55e"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
                <Bar
                  dataKey="Compras"
                  fill="#ef4444"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
