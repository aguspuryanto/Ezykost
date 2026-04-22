import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { createRoom } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { BedDouble, Plus, LayoutGrid } from 'lucide-react';

export default function Rooms() {
  const { rooms } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const { user } = useAuth();

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name || !price) return;
    await createRoom(user.uid, name, Number(price));
    setName('');
    setPrice('');
    setShowAdd(false);
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 p-2 rounded-xl text-gray-700">
            <LayoutGrid className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Room Management</h1>
            <p className="text-sm text-gray-500">Manage {rooms.length} rooms</p>
          </div>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-gray-900 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-gray-800 transition"
        >
          <Plus className="size-4" /> Add Room
        </button>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold mb-4 tracking-tight">Add New Room</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Room Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none" 
                placeholder="e.g. Kamar 01" 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Rent Price</label>
              <input 
                type="number" 
                value={price} 
                onChange={(e) => setPrice(e.target.value)} 
                className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none" 
                placeholder="e.g. 1500000" 
                required 
              />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full bg-blue-600 text-white rounded-xl px-4 py-2.5 font-medium hover:bg-blue-700 transition">Save Room</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {rooms.map(room => (
          <div key={room.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-gray-50 p-2 rounded-lg text-gray-600">
                <BedDouble className="size-5" />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                room.status === 'occupied' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'
              }`}>
                {room.status}
              </span>
            </div>
            <h3 className="text-lg font-bold text-gray-900">{room.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{formatRupiah(room.price)} / month</p>
          </div>
        ))}
      </div>
    </div>
  );
}
