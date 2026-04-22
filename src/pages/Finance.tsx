import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { createTransaction, updateTransaction } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export default function Finance() {
  const { transactions, occupants, rooms } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const { user } = useAuth();
  
  // Form State
  const [type, setType] = useState<'income'|'expense'>('income');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Rent');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState('');
  const [occupantId, setOccupantId] = useState('');
  
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !amount || !category || !date) return;
    
    let roomId = '';
    if (occupantId) {
      const occupant = occupants.find(o => o.id === occupantId);
      if (occupant) roomId = occupant.roomId;
    }

    await createTransaction(user.uid, {
      type,
      category,
      amount: Number(amount),
      date,
      status: type === 'income' ? 'pending' : 'paid',
      occupantId: occupantId || undefined,
      roomId: roomId || undefined,
      dueDate: (type === 'income' && dueDate) ? dueDate : undefined
    });

    setAmount(''); setCategory(''); setOccupantId(''); setDueDate(''); setShowAdd(false);
  };

  const handleMarkPaid = async (txId: string) => {
    await updateTransaction(txId, { status: 'paid', paidDate: format(new Date(), 'yyyy-MM-dd') });
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 p-2 rounded-xl text-gray-700">
            <Wallet className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Finance & Billing</h1>
            <p className="text-sm text-gray-500">{transactions.length} records</p>
          </div>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-gray-900 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-gray-800 transition"
        >
          <Plus className="size-4" /> Add Record
        </button>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold mb-4 tracking-tight">Record Transaction</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="flex gap-4 mb-2">
              <label className="flex items-center gap-2">
                <input type="radio" checked={type === 'income'} onChange={() => setType('income')} name="type" className="text-blue-600 focus:ring-blue-500" />
                <span className="text-sm font-medium">Income (Bill)</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" checked={type === 'expense'} onChange={() => setType('expense')} name="type" className="text-red-600 focus:ring-red-500" />
                <span className="text-sm font-medium">Expense</span>
              </label>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (Rp)</label>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Rent, Listrik" className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 outline-none" required />
              </div>
              {type === 'income' && (
                <>
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Bill to Occupant (Optional)</label>
                     <select value={occupantId} onChange={(e) => setOccupantId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2">
                        <option value="">None...</option>
                        {occupants.map(o => (
                          <option key={o.id} value={o.id}>{o.name}</option>
                        ))}
                     </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Due Date (Optional)</label>
                    <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 outline-none" />
                  </div>
                </>
              )}
            </div>
            
            <button type="submit" className="w-full md:w-auto bg-blue-600 text-white rounded-xl px-6 py-2.5 font-medium hover:bg-blue-700 transition">Save Record</button>
          </form>
        </div>
      )}

      <div className="bg-white border text-sm border-gray-100 shadow-sm rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase tracking-wider text-xs font-semibold">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Transaction</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(tx => {
               const isIncome = tx.type === 'income';
               const occupant = occupants.find(o => o.id === tx.occupantId);

               return (
                <tr key={tx.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-600">
                    {format(new Date(tx.date), 'dd MMM yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900 flex items-center gap-2">
                       {isIncome ? <ArrowUpRight className="size-4 text-green-500"/> : <ArrowDownRight className="size-4 text-red-500"/>}
                       {tx.category}
                    </div>
                    {occupant && <div className="text-gray-500 text-xs ml-6">Billed to: {occupant.name}</div>}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {formatRupiah(tx.amount)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                      tx.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {tx.status === 'pending' && (
                      <button 
                        onClick={() => handleMarkPaid(tx.id)}
                        className="p-1.5 border border-gray-200 text-gray-600 bg-white rounded-lg hover:text-green-600 hover:bg-green-50 hover:border-green-200 transition text-xs font-medium flex-inline items-center gap-1"
                      >
                        <CheckCircle2 className="size-4 inline-block" /> Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
               )
            })}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                  No transactions yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
