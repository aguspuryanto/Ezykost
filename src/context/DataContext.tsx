import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { 
  Room, Occupant, Transaction, Event, Inventory,
  subscribeRooms, subscribeOccupants, subscribeTransactions,
  subscribeEvents, subscribeInventories
} from '../services/db';

type DataContextType = {
  rooms: Room[];
  occupants: Occupant[];
  transactions: Transaction[];
  events: Event[];
  inventories: Inventory[];
  loading: boolean;
};

const DataContext = createContext<DataContextType>({
  rooms: [],
  occupants: [],
  transactions: [],
  events: [],
  inventories: [],
  loading: true
});

export const useData = () => useContext(DataContext);

export const DataProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [occupants, setOccupants] = useState<Occupant[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setRooms([]);
      setOccupants([]);
      setTransactions([]);
      setEvents([]);
      setInventories([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubRooms = subscribeRooms(user.uid, (data) => setRooms(data));
    const unsubOccupants = subscribeOccupants(user.uid, (data) => setOccupants(data));
    const unsubTransactions = subscribeTransactions(user.uid, (data) => setTransactions(data));
    const unsubEvents = subscribeEvents(user.uid, (data) => setEvents(data));
    const unsubInventories = subscribeInventories(user.uid, (data) => {
      setInventories(data);
      setLoading(false);
    });

    return () => {
      unsubRooms();
      unsubOccupants();
      unsubTransactions();
      unsubEvents();
      unsubInventories();
    };
  }, [user?.uid]);

  return (
    <DataContext.Provider value={{ rooms, occupants, transactions, events, inventories, loading }}>
      {children}
    </DataContext.Provider>
  );
};
