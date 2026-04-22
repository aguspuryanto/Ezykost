import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { format, isSameWeek, isSameMonth, isSameYear, parseISO, subMonths } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { FileText, Download } from 'lucide-react';

export default function Reports() {
  const { transactions } = useData();
  const [period, setPeriod] = useState<'week'|'month'|'year'>('month');

  const { filteredTx, summary, chartData } = useMemo(() => {
    const now = new Date();
    
    let filtered = transactions.filter(t => t.status === 'paid' || t.type === 'expense');
    let chartMap: Record<string, {name: string, income: number, expense: number}> = {};

    if (period === 'week') {
      filtered = filtered.filter(t => isSameWeek(parseISO(t.date), now));
      // Group by day of week
      filtered.forEach(t => {
        const day = format(parseISO(t.date), 'EEE');
        if(!chartMap[day]) chartMap[day] = { name: day, income: 0, expense: 0 };
        if (t.type === 'income') chartMap[day].income += t.amount;
        if (t.type === 'expense') chartMap[day].expense += t.amount;
      });
    } else if (period === 'month') {
      filtered = filtered.filter(t => isSameMonth(parseISO(t.date), now));
      // Group by week or just show total for month? Let's group by week of month
      filtered.forEach(t => {
        const weekStr = `Week ${format(parseISO(t.date), 'I')}`;
        if(!chartMap[weekStr]) chartMap[weekStr] = { name: weekStr, income: 0, expense: 0 };
        if (t.type === 'income') chartMap[weekStr].income += t.amount;
        if (t.type === 'expense') chartMap[weekStr].expense += t.amount;
      });
    } else if (period === 'year') {
      filtered = filtered.filter(t => isSameYear(parseISO(t.date), now));
      // Group by month
      filtered.forEach(t => {
        const monthStr = format(parseISO(t.date), 'MMM');
        if(!chartMap[monthStr]) chartMap[monthStr] = { name: monthStr, income: 0, expense: 0 };
        if (t.type === 'income') chartMap[monthStr].income += t.amount;
        if (t.type === 'expense') chartMap[monthStr].expense += t.amount;
      });
    }

    const income = filtered.filter(t => t.type === 'income').reduce((a,b) => a + b.amount, 0);
    const expense = filtered.filter(t => t.type === 'expense').reduce((a,b) => a + b.amount, 0);

    return { 
      filteredTx: filtered, 
      summary: { income, expense, net: income - expense },
      chartData: Object.values(chartMap) 
    };

  }, [transactions, period]);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 p-2 rounded-xl text-gray-700">
            <FileText className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Financial Reports</h1>
            <p className="text-sm text-gray-500">Analyze your revenue and expenses</p>
          </div>
        </div>
        
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button 
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${period === 'week' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
            onClick={() => setPeriod('week')}
          >This Week</button>
          <button 
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${period === 'month' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
            onClick={() => setPeriod('month')}
          >This Month</button>
          <button 
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${period === 'year' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
            onClick={() => setPeriod('year')}
          >This Year</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold mb-2">Total Income</p>
          <h3 className="text-3xl font-light text-green-600">{formatRupiah(summary.income)}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold mb-2">Total Expense</p>
          <h3 className="text-3xl font-light text-red-600">{formatRupiah(summary.expense)}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold mb-2">Net Profit</p>
          <h3 className="text-3xl font-light text-blue-600">{formatRupiah(summary.net)}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold mb-6 text-gray-900">Revenue Overview</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `Rp${val/1000}k`} />
              <Tooltip cursor={{fill: '#f5f5f5'}} formatter={(val: number) => formatRupiah(val)} />
              <Legend />
              <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
