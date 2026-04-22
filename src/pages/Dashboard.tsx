import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { format, isThisMonth, parseISO, isPast, isAfter, addDays } from 'date-fns';
import { TrendingUp, TrendingDown, BedDouble, AlertCircle, Phone, Calendar as CalendarIcon, Wallet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Dashboard() {
  const { rooms, occupants, transactions, events } = useData();

  // Metrics
  const summary = useMemo(() => {
    const thisMonthTx = transactions.filter(t => t.date && isThisMonth(parseISO(t.date)));
    
    const income = thisMonthTx.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
    const expense = thisMonthTx.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'available').length;

    // Unpaid this month
    const unpaid = transactions.filter(t => t.type === 'income' && t.status !== 'paid' && isThisMonth(parseISO(t.date)));
    
    // Revenue by month mapping for chart
    const monthlyMap: Record<string, {name: string, income: number, expense: number}> = {};
    transactions.forEach(t => {
      const month = format(parseISO(t.date), 'MMM yyyy');
      if(!monthlyMap[month]) monthlyMap[month] = { name: month, income: 0, expense: 0 };
      if (t.type === 'income' && t.status === 'paid') monthlyMap[month].income += t.amount;
      if (t.type === 'expense') monthlyMap[month].expense += t.amount;
    });
    const charData = Object.values(monthlyMap);

    const now = new Date();
    const nextWeek = addDays(now, 7);
    const upcomingEvents = events.filter(e => {
       const d = parseISO(e.date);
       return isAfter(d, now) && !isAfter(d, nextWeek);
    }).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return { income, expense, net: income - expense, occupiedRooms, availableRooms, unpaid, charData, upcomingEvents };
  }, [rooms, transactions, events]);

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  const notifyWhatsApp = (phone: string, name: string, amount: number, dueDate?: string) => {
    let targetPhone = phone.replace(/^0/, '62');
    
    let msg = '';
    if (dueDate && isPast(parseISO(dueDate))) {
       msg = `[PENTING] Halo ${name}, kami menginformasikan bahwa tagihan Kost sebesar ${formatRupiah(amount)} sudah MELEWATI JATUH TEMPO pada ${format(parseISO(dueDate), 'dd MMM yyyy')}. Mohon segera lakukan pembayaran hari ini untuk menghindari denda/pemutusan akses. Terima kasih.`;
    } else if (dueDate) {
       msg = `Halo ${name}, ini reminder dari Ezykost. Tagihan Kost Anda sebesar ${formatRupiah(amount)} akan jatuh tempo pada ${format(parseISO(dueDate), 'dd MMM yyyy')}. Mohon disiapkan ya. Terima kasih!`;
    } else {
       msg = `Halo ${name}, ini reminder tagihan Kost sebesar ${formatRupiah(amount)} yang belum dibayarkan. Mohon segera diselesaikan ya. Terima kasih.`;
    }

    window.open(`https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Overview</h1>
          <p className="text-gray-500 text-sm mt-1">Real-time update of your Kost performance this month</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-center text-green-600 mb-4">
            <TrendingUp className="size-5" />
            <span className="text-xs font-semibold bg-green-50 px-2 py-1 rounded-md tracking-wider uppercase">Income</span>
          </div>
          <div>
            <h3 className="text-2xl font-light text-gray-900">{formatRupiah(summary.income)}</h3>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-center text-red-600 mb-4">
            <TrendingDown className="size-5" />
            <span className="text-xs font-semibold bg-red-50 px-2 py-1 rounded-md tracking-wider uppercase">Expense</span>
          </div>
          <div>
            <h3 className="text-2xl font-light text-gray-900">{formatRupiah(summary.expense)}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between text-blue-600">
          <div className="flex justify-between items-center mb-4">
            <Wallet className="size-5" />
            <span className="text-xs font-semibold bg-blue-50 px-2 py-1 rounded-md tracking-wider uppercase">Net Profit</span>
          </div>
          <div>
            <h3 className="text-2xl font-light text-gray-900">{formatRupiah(summary.net)}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
           <div className="flex justify-between items-center text-gray-400 mb-4">
            <BedDouble className="size-5" />
            <span className="text-xs font-semibold bg-gray-50 text-gray-500 px-2 py-1 rounded-md tracking-wider uppercase">Rooms</span>
          </div>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-gray-500">Occupied</p>
              <h3 className="text-xl font-medium text-gray-900">{summary.occupiedRooms}</h3>
            </div>
            <div className="w-px h-8 bg-gray-200"></div>
            <div>
              <p className="text-sm text-gray-500">Empty</p>
              <h3 className="text-xl font-medium text-gray-900">{summary.availableRooms}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts & Unpaid */}
        <div className="lg:col-span-1 space-y-6">
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">Unpaid Bills ({summary.unpaid.length})</h2>
            {summary.unpaid.length === 0 ? (
              <div className="bg-white border text-center p-6 border-gray-100 rounded-2xl text-gray-500 text-sm">
                All bills collected this month! 🎉
              </div>
            ) : (
              <div className="space-y-3">
                {summary.unpaid.map(tx => {
                  const occupant = occupants.find(o => o.id === tx.occupantId);
                  const room = rooms.find(r => r.id === tx.roomId);
                  const isLate = tx.dueDate && isPast(parseISO(tx.dueDate));
                  
                  return (
                    <div key={tx.id} className={`p-4 rounded-xl border ${isLate ? 'bg-red-50 border-red-100' : 'bg-white border-gray-100'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-gray-900">{occupant?.name || 'Unknown'}</h4>
                            {isLate && <AlertCircle className="size-4 text-red-500" />}
                          </div>
                          <p className="text-xs text-gray-500">{room?.name || 'No Room'}</p>
                          <p className="font-medium mt-1 text-gray-900">{formatRupiah(tx.amount)}</p>
                        </div>
                        <button 
                          onClick={() => occupant?.phone && notifyWhatsApp(occupant.phone, occupant.name, tx.amount, tx.dueDate)}
                          className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                          title="Send WA Reminder"
                        >
                          <Phone className="size-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
              <CalendarIcon className="size-4" /> Upcoming Events (7 Days)
            </h2>
            {summary.upcomingEvents.length === 0 ? (
              <div className="bg-white border text-center p-6 border-gray-100 rounded-2xl text-gray-500 text-sm">
                No upcoming events this week.
              </div>
            ) : (
              <div className="space-y-3">
                {summary.upcomingEvents.map(ev => (
                  <div key={ev.id} className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col">
                    <span className="text-xs font-semibold text-gray-500 mb-1">{format(parseISO(ev.date), 'dd MMM yyyy')}</span>
                    <span className="font-medium text-gray-900">{ev.title}</span>
                    <span className={`mt-2 text-xs font-medium w-fit px-2 py-0.5 rounded-md ${
                      ev.type === 'cleaning' ? 'bg-blue-50 text-blue-700' :
                      ev.type === 'maintenance' ? 'bg-orange-50 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{ev.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chart */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl p-6">
           <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-6">Income vs Expense</h2>
           <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.charData}>
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `Rp${val/1000}k`} />
                  <Tooltip 
                    cursor={{fill: '#f5f5f5'}} 
                    formatter={(val: number) => formatRupiah(val)}
                  />
                  <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

    </div>
  );
}
