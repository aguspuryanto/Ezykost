import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { createOccupant, updateRoom } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { Users, Plus, Phone, Upload, Search } from 'lucide-react';
import { format } from 'date-fns';

export default function Occupants() {
  const { occupants, rooms } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  
  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [roomId, setRoomId] = useState('');
  const [entryDate, setEntryDate] = useState('');
  const [ktpBase64, setKtpBase64] = useState('');
  
  const { user } = useAuth();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setKtpBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name || !phone || !roomId || !entryDate) return;
    
    await createOccupant(user.uid, {
      name, phone, roomId, entryDate, ktpUrl: ktpBase64 || '', status: 'active'
    });
    
    // Update room status
    await updateRoom(roomId, { status: 'occupied' });

    setName(''); setPhone(''); setRoomId(''); setEntryDate(''); setKtpBase64(''); setShowAdd(false);
  };

  const filtered = useMemo(() => {
    if (!search) return occupants;
    return occupants.filter(o => o.name.toLowerCase().includes(search.toLowerCase()) || o.phone.includes(search));
  }, [occupants, search]);

  const notifyWhatsApp = (phone: string, name: string) => {
    let targetPhone = phone.replace(/^0/, '62');
    const msg = `Halo ${name}, ini pesan dari admin Kost.`;
    window.open(`https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 p-2 rounded-xl text-gray-700">
            <Users className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Occupants</h1>
            <p className="text-sm text-gray-500">{occupants.length} total tenants</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search name or phone..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 outline-none text-sm"
            />
          </div>
          <button 
            onClick={() => setShowAdd(!showAdd)}
            className="bg-gray-900 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-gray-800 transition whitespace-nowrap"
          >
            <Plus className="size-4" /> Add Tenant
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold mb-4 tracking-tight">Register New Tenant</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812..." className="w-full border border-gray-200 rounded-xl px-4 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assign Room</label>
              <select value={roomId} onChange={(e) => setRoomId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2" required>
                <option value="">Select Room...</option>
                {rooms.filter(r => r.status === 'available').map(r => (
                  <option key={r.id} value={r.id}>{r.name} (Available)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Entry Date</label>
              <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center justify-between">
                <span>Upload KTP Photo</span>
                {ktpBase64 && <span className="text-xs text-green-600 font-medium">Uploaded ✓</span>}
              </label>
              <div className="relative">
                <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <div className="border border-dashed border-gray-300 rounded-xl px-4 py-2 flex items-center justify-center gap-2 text-gray-500 bg-gray-50">
                  <Upload className="size-4" /> Take Photo / Select
                </div>
              </div>
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full bg-blue-600 text-white rounded-xl px-4 py-2.5 font-medium hover:bg-blue-700">Save Tenant</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border text-sm border-gray-100 shadow-sm rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase tracking-wider text-xs font-semibold">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Room</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Entry Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map(occupant => {
              const room = rooms.find(r => r.id === occupant.roomId);
              return (
                <tr key={occupant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{occupant.name}</div>
                    <div className="text-gray-500 text-xs">{occupant.phone}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{room?.name || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                      occupant.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {occupant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {occupant.entryDate ? format(new Date(occupant.entryDate), 'dd MMM yyyy') : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <button 
                        onClick={() => notifyWhatsApp(occupant.phone, occupant.name)}
                        className="p-2 border border-gray-200 text-green-600 bg-white rounded-lg hover:bg-green-50 transition"
                        title="Chat WA"
                      >
                        <Phone className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                  No occupants found matching "{search}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
