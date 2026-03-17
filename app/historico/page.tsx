'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface HistoryLog {
  date: string;
  type: 'SAÍDA' | 'ENTRADA' | 'AJUSTE';
  product_name: string;
  details: string;
}

export default function Historico() {
  const [logs, setLogs] = useState<HistoryLog[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchHistory() {
    try {
      const response = await fetch('/api/history');
      const data = await response.json();
      setLogs(data);
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  function formatDate(isoDate: string) {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  }

  function getTypeBadge(type: string) {
    if (type === 'ENTRADA') return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">ENTRADA</span>;
    if (type === 'SAÍDA') return <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">SAÍDA</span>;
    return <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded text-xs font-bold">AJUSTE</span>;
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-6xl mx-auto">
        
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Histórico de Movimentações</h1>
            <p className="text-slate-500">Auditoria completa de estoque</p>
          </div>
          <Link 
            href="/" 
            className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition shadow-sm font-medium"
          >
            &larr; Voltar para Estoque
          </Link>
        </header>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="p-4 font-semibold w-48">Data e Hora</th>
                <th className="p-4 font-semibold w-32">Tipo</th>
                <th className="p-4 font-semibold w-64">Produto</th>
                <th className="p-4 font-semibold">Detalhes (Justificativas, Clientes, etc)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="p-4 text-center">Carregando auditoria...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={4} className="p-4 text-center text-slate-500">Nenhuma movimentação registrada.</td></tr>
              ) : (
                logs.map((log, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition">
                    <td className="p-4 text-slate-600 text-sm">{formatDate(log.date)}</td>
                    <td className="p-4">{getTypeBadge(log.type)}</td>
                    <td className="p-4 font-medium text-slate-900">{log.product_name}</td>
                    <td className="p-4 text-slate-600 text-sm">{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}