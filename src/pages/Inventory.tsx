import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { createInventory, updateInventory, deleteInventory } from '../services/db';
import { Box, Plus, Trash2, Edit2, Filter } from 'lucide-react';

export default function Inventory() {
  const { inventories, rooms } = useData();
  const { user } = useAuth();
  
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [status, setStatus] = useState<'good'|'repair'|'broken'>('good');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name || !roomId) return;

    if (editingId) {
      await updateInventory(editingId, { name, roomId, status, notes });
    } else {
      await createInventory(user.uid, { name, roomId, status, notes });
    }

    setName(''); setRoomId(''); setStatus('good'); setNotes(''); setShowAdd(false); setEditingId(null);
  };

  const handleEdit = (inv: any) => {
    setEditingId(inv.id);
    setName(inv.name);
    setRoomId(inv.roomId);
    setStatus(inv.status);
    setNotes(inv.notes || '');
    setShowAdd(true);
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 p-2 rounded-xl text-gray-700">
            <Box className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Inventory Management</h1>
            <p className="text-sm text-gray-500">{inventories.length} items registered</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => window.print()}
            className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-gray-50 transition"
          >
            Report
          </button>
          <button 
            onClick={() => {
              setShowAdd(!showAdd);
              setEditingId(null);
              setName(''); setRoomId(''); setStatus('good'); setNotes('');
            }}
            className="bg-gray-900 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-gray-800 transition"
          >
            <Plus className="size-4" /> Add Item
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold mb-4 tracking-tight">{editingId ? 'Edit Item' : 'New Inventory Item'}</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AC 1 PK, Kasur Springbed" className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign to Room</label>
                <select value={roomId} onChange={(e) => setRoomId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2" required>
                  <option value="">Select Room...</option>
                  <option value="general">General / Warehouse</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="w-full border border-gray-200 rounded-xl px-4 py-2">
                  <option value="good">Good Condition</option>
                  <option value="repair">Needs Repair</option>
                  <option value="broken">Broken / Replace</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Merk Daikin, Dibeli 2023" className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-gray-900 outline-none" />
              </div>
            </div>
            <button type="submit" className="bg-blue-600 text-white rounded-xl px-6 py-2.5 font-medium hover:bg-blue-700 transition">
              {editingId ? 'Save Changes' : 'Save Item'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {inventories.map((inv) => {
          const room = rooms.find(r => r.id === inv.roomId);
          return (
            <div key={inv.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-gray-900">{inv.name}</h3>
                  <p className="text-sm text-gray-500">{room ? room.name : 'General Area'}</p>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                  inv.status === 'good' ? 'bg-green-100 text-green-700' :
                  inv.status === 'repair' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {inv.status}
                </div>
              </div>
              
              {inv.notes && (
                <div className="text-sm text-gray-600 mb-4 bg-gray-50 p-2 rounded-lg">
                  {inv.notes}
                </div>
              )}

              <div className="mt-auto flex justify-end gap-2 pt-4 border-t border-gray-50">
                <button onClick={() => handleEdit(inv)} className="p-2 text-gray-400 hover:text-blue-600 transition">
                  <Edit2 className="size-4" />
                </button>
                <button onClick={() => deleteInventory(inv.id)} className="p-2 text-gray-400 hover:text-red-600 transition">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          )
        })}
        {inventories.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-2xl border border-dashed border-gray-200">
            No inventory items recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
