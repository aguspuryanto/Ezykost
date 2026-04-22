import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { createEvent, deleteEvent } from '../services/db';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek, addMonths, subMonths, parseISO, isPast } from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, AlertCircle, Wrench, Sparkles, Trash2 } from 'lucide-react';

export default function CalendarView() {
  const { events, transactions, occupants } = useData();
  const { user } = useAuth();
  
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAdd, setShowAdd] = useState(false);
  
  // Custom event form
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [type, setType] = useState<'custom'|'cleaning'|'maintenance'>('custom');
  const [description, setDescription] = useState('');

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title || !date) return;
    await createEvent(user.uid, { title, date, type, description });
    setTitle(''); setDate(format(currentMonth, 'yyyy-MM-dd')); setType('custom'); setDescription(''); setShowAdd(false);
  };

  // Compile all calendar items (custom events + derived system events)
  const allCalendarItems = [
    ...events.map(ev => ({ ...ev, isSystem: false })),
    ...transactions.filter(t => t.status === 'pending' && t.dueDate).map(t => {
       const occ = occupants.find(o => o.id === t.occupantId);
       return {
         id: `tx-${t.id}`,
         date: t.dueDate!,
         title: `Due: ${occ?.name || 'Bill'}`,
         type: 'payment',
         description: `Amount: Rp ${t.amount}`,
         isSystem: true
       }
    })
  ];

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-gray-100 p-2 rounded-xl text-gray-700">
            <CalendarIcon className="size-5" />
          </div>
          <div className="flex items-center gap-4">
             <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg"><ChevronLeft className="size-5 text-gray-600" /></button>
             <h1 className="text-xl font-bold text-gray-900 w-36 text-center">{format(currentMonth, 'MMMM yyyy')}</h1>
             <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg"><ChevronRight className="size-5 text-gray-600" /></button>
          </div>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-gray-900 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-gray-800 transition"
        >
          <Plus className="size-4" /> Add Event
        </button>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold mb-4 tracking-tight">New Calendar Event</h2>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full border border-gray-200 rounded-xl px-4 py-2">
                <option value="custom">General Event</option>
                <option value="cleaning">Room Cleaning</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What's happening?" className="w-full border border-gray-200 rounded-xl px-4 py-2" required />
            </div>
            <button type="submit" className="bg-blue-600 text-white rounded-xl px-6 py-2.5 font-medium hover:bg-blue-700 transition h-10">
              Save
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 auto-rows-[120px] divide-x divide-y divide-gray-100">
          {days.map((day, idx) => {
             const isCurrentMonth = isSameMonth(day, currentMonth);
             const isToday = isSameDay(day, new Date());
             const dayEvents = allCalendarItems.filter(ev => isSameDay(parseISO(ev.date), day));

             return (
               <div key={idx} className={`p-2 ${!isCurrentMonth ? 'bg-gray-50 opacity-50' : ''}`}>
                 <div className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-blue-600 text-white' : 'text-gray-700'}`}>
                   {format(day, 'd')}
                 </div>
                 <div className="space-y-1 overflow-y-auto max-h-[80px] custom-scrollbar">
                   {dayEvents.map(ev => (
                      <div key={ev.id} className={`text-xs p-1.5 rounded-md flex justify-between group ${
                        ev.type === 'payment' ? 'bg-red-50 text-red-700 border border-red-100' :
                        ev.type === 'cleaning' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                        ev.type === 'maintenance' ? 'bg-orange-50 text-orange-700 border border-orange-100' :
                        'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}>
                         <div className="truncate font-medium">{ev.title}</div>
                         {!ev.isSystem && (
                           <button onClick={() => deleteEvent(ev.id)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 ml-1">
                             <Trash2 className="size-3" />
                           </button>
                         )}
                      </div>
                   ))}
                 </div>
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
}
