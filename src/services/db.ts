import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../firebase';

// Helper for error handling
export const handleFirestoreError = (error: any, operationType: string, path: string | null = null) => {
  if (error instanceof Error && error.message.includes('permission')) {
    const errorInfo = {
      error: error.message,
      operationType,
      path,
      authInfo: {
        userId: auth.currentUser?.uid || null,
        email: auth.currentUser?.email || null,
        emailVerified: auth.currentUser?.emailVerified || false,
        isAnonymous: auth.currentUser?.isAnonymous || true,
        providerInfo: auth.currentUser?.providerData || []
      }
    };
    throw new Error(JSON.stringify(errorInfo));
  }
  throw error;
};

// -- TYPES --
export type Room = {
  id: string;
  ownerId: string;
  name: string;
  status: 'available' | 'occupied';
  price: number;
  createdAt: any;
  updatedAt: any;
};

export type Occupant = {
  id: string;
  ownerId: string;
  name: string;
  phone: string;
  ktpUrl?: string;
  roomId: string; // The room this occupant currently rents
  status: 'active' | 'inactive';
  entryDate: string;
  createdAt: any;
  updatedAt: any;
};

export type Transaction = {
  id: string;
  ownerId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description?: string;
  date: string;
  occupantId?: string;
  roomId?: string;
  status: 'pending' | 'paid' | 'late';
  dueDate?: string;
  paidDate?: string;
  createdAt: any;
  updatedAt: any;
};

export type Event = {
  id: string;
  ownerId: string;
  title: string;
  date: string;
  type: 'custom' | 'cleaning' | 'maintenance';
  description?: string;
  createdAt: any;
  updatedAt: any;
};

export type Inventory = {
  id: string;
  ownerId: string;
  name: string;
  roomId: string;
  status: 'good' | 'repair' | 'broken';
  notes?: string;
  createdAt: any;
  updatedAt: any;
};

// -- ROOMS --
export const getRooms = async (ownerId: string) => {
  try {
    const q = query(collection(db, 'rooms'), where('ownerId', '==', ownerId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Room));
  } catch (error) {
    handleFirestoreError(error, 'list', '/rooms');
    return [];
  }
};

export const subscribeRooms = (ownerId: string, cb: (rooms: Room[]) => void) => {
  const q = query(collection(db, 'rooms'), where('ownerId', '==', ownerId));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Room)));
  }, (error) => handleFirestoreError(error, 'list', '/rooms'));
};

export const createRoom = async (ownerId: string, name: string, price: number) => {
  const newRef = doc(collection(db, 'rooms'));
  try {
    await setDoc(newRef, {
      ownerId,
      name,
      status: 'available',
      price: Number(price),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'create', `/rooms/${newRef.id}`);
  }
};

export const updateRoom = async (id: string, updates: Partial<Room>) => {
  try {
    await updateDoc(doc(db, 'rooms', id), {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'update', `/rooms/${id}`);
  }
};

// -- OCCUPANTS --
export const subscribeOccupants = (ownerId: string, cb: (occupants: Occupant[]) => void) => {
  const q = query(collection(db, 'occupants'), where('ownerId', '==', ownerId));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Occupant)));
  }, (error) => handleFirestoreError(error, 'list', '/occupants'));
};

export const createOccupant = async (ownerId: string, data: Partial<Occupant>) => {
  const newRef = doc(collection(db, 'occupants'));
  try {
    await setDoc(newRef, {
      ...data,
      ownerId,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'create', `/occupants/${newRef.id}`);
  }
};

export const updateOccupant = async (id: string, updates: Partial<Occupant>) => {
  try {
    await updateDoc(doc(db, 'occupants', id), {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'update', `/occupants/${id}`);
  }
};

// -- TRANSACTIONS --
export const subscribeTransactions = (ownerId: string, cb: (transactions: Transaction[]) => void) => {
  const q = query(collection(db, 'transactions'), where('ownerId', '==', ownerId));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
  }, (error) => handleFirestoreError(error, 'list', '/transactions'));
};

export const createTransaction = async (ownerId: string, data: Partial<Transaction>) => {
  const newRef = doc(collection(db, 'transactions'));
  try {
    await setDoc(newRef, {
      ...data,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'create', `/transactions/${newRef.id}`);
  }
};

export const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
  try {
    await updateDoc(doc(db, 'transactions', id), {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'update', `/transactions/${id}`);
  }
};

// -- EVENTS --
export const subscribeEvents = (ownerId: string, cb: (events: Event[]) => void) => {
  const q = query(collection(db, 'events'), where('ownerId', '==', ownerId));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Event)));
  }, (error) => handleFirestoreError(error, 'list', '/events'));
};

export const createEvent = async (ownerId: string, data: Partial<Event>) => {
  const newRef = doc(collection(db, 'events'));
  try {
    await setDoc(newRef, {
      ...data,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'create', `/events/${newRef.id}`);
  }
};

export const updateEvent = async (id: string, updates: Partial<Event>) => {
  try {
    await updateDoc(doc(db, 'events', id), {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'update', `/events/${id}`);
  }
};

export const deleteEvent = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, 'delete', `/events/${id}`);
  }
};

// -- INVENTORIES --
export const subscribeInventories = (ownerId: string, cb: (inventories: Inventory[]) => void) => {
  const q = query(collection(db, 'inventories'), where('ownerId', '==', ownerId));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Inventory)));
  }, (error) => handleFirestoreError(error, 'list', '/inventories'));
};

export const createInventory = async (ownerId: string, data: Partial<Inventory>) => {
  const newRef = doc(collection(db, 'inventories'));
  try {
    await setDoc(newRef, {
      ...data,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'create', `/inventories/${newRef.id}`);
  }
};

export const updateInventory = async (id: string, updates: Partial<Inventory>) => {
  try {
    await updateDoc(doc(db, 'inventories', id), {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, 'update', `/inventories/${id}`);
  }
};

export const deleteInventory = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'inventories', id));
  } catch (error) {
    handleFirestoreError(error, 'delete', `/inventories/${id}`);
  }
};
