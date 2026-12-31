import React, { useState, useEffect } from 'react';
import {
  Compass, Calendar, Shirt, Wallet, Car, ShieldAlert,
  FileText, Bell, Plus, Trash2, CheckCircle2, Circle,
  MapPin, CloudRain, Clock, Users, Sparkles, Upload,
  Fuel, Coffee, ArrowRight, RefreshCw
} from 'lucide-react';

const STORAGE_KEY = 'bon_voyage_data_v1';

const emptyTripData = {
  trips: [],
  activeTripId: null,
  itinerary: [],
  expenses: [],
  wardrobe: [],
  roadTrip: {
    distanceKm: 0,
    efficiencyKmL: 12,
    gasPricePerL: 24.5,
    tankCapacityL: 45,
    tolls: 0
  },
  docs: [],
  reminders: []
};

const initialTripData = {
  trips: [
    {
      id: 'trip-1',
      name: 'Escapada a Valle de Bravo',
      destination: 'Valle de Bravo, Edo. de México',
      startDate: '2026-01-15',
      endDate: '2026-01-18',
      companions: ['Ana', 'Sofía', 'Diego'],
      budgetLimit: 12000,
      weather: 'Fresco / Soleado (19°C)',
      style: 'Minimalista cómodo'
    }
  ],
  activeTripId: 'trip-1',
  itinerary: [
    {
      id: 'act-1',
      day: 'Día 1',
      time: '11:00',
      title: 'Check-in en cabaña y caminata por el centro',
      location: 'Centro Histórico',
      type: 'Turismo',
      cost: 0,
      outdoor: true,
      outfitTag: 'Capas ligeras + tenis cómodos'
    },
    {
      id: 'act-2',
      day: 'Día 1',
      time: '14:30',
      title: 'Comida frente al lago',
      location: 'Embarcadero',
      type: 'Restaurante',
      cost: 1600,
      outdoor: true,
      outfitTag: 'Casual chic + chamarra'
    },
    {
      id: 'act-3',
      day: 'Día 2',
      time: '10:00',
      title: 'Paseo en velero por la presa',
      location: 'Club de Vela',
      type: 'Actividad',
      cost: 2400,
      outdoor: true,
      outfitTag: 'Rompevientos + lentes de sol'
    }
  ],
  expenses: [
    { id: 'exp-1', title: 'Hospedaje cabaña (3 noches)', amount: 4800, category: 'Hospedaje', paidBy: 'Ana' },
    { id: 'exp-2', title: 'Comida frente al lago', amount: 1600, category: 'Comida', paidBy: 'Sofía' }
  ],
  wardrobe: [
    { id: 'w-1', name: 'Suéter tejido crema', category: 'Top', weather: 'Fresco', packed: true, image: null },
    { id: 'w-2', name: 'Jeans rectos tiro alto', category: 'Bottom', weather: 'Todo clima', packed: true, image: null },
    { id: 'w-3', name: 'Rompevientos verde olivo', category: 'Abrigo', weather: 'Lluvia / Viento', packed: false, image: null },
    { id: 'w-4', name: 'Tenis blancos cómodos', category: 'Calzado', weather: 'Caminata', packed: true, image: null }
  ],
  roadTrip: {
    distanceKm: 280,
    efficiencyKmL: 13,
    gasPricePerL: 24.5,
    tankCapacityL: 45,
    tolls: 420
  },
  docs: [
    { id: 'doc-1', name: 'Reservación Cabaña Bosque.pdf', category: 'Reservación', date: '2026-01-15', notes: 'Check-in 15:00 hrs' },
    { id: 'doc-2', name: 'Póliza de Seguro Auto.pdf', category: 'Seguro', date: '2026-01-10', notes: 'Cobertura amplia carretera' }
  ],
  reminders: [
    { id: 'rem-1', text: 'Confirmar hora de check-in en cabaña', category: 'Reservación', done: false },
    { id: 'rem-2', text: 'Revisar presión de llantas y nivel de gasolina', category: 'Gasolina', done: false },
    { id: 'rem-3', text: 'Empacar rompevientos verde olivo', category: 'Equipaje', done: false }
  ]
};

const NAV_ITEMS = [
  { id: 'trips', label: 'My Trips', icon: Compass },
  { id: 'itinerary', label: 'Itinerary', icon: Calendar },
  { id: 'outfit', label: 'Outfit Planner', icon: Shirt },
  { id: 'budget', label: 'Smart Budget', icon: Wallet },
  { id: 'roadtrip', label: 'Road Trip', icon: Car },
  { id: 'planb', label: 'Plan B', icon: ShieldAlert },
  { id: 'docs', label: 'My Docs', icon: FileText },
  { id: 'reminders', label: 'Reminders', icon: Bell }
];

export default function BonVoyageApp() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialTripData;
    } catch {
      return initialTripData;
    }
  });

  const [activeTab, setActiveTab] = useState('trips');
  const [toast, setToast] = useState('');

  const [newTrip, setNewTrip] = useState({ name: '', destination: '', startDate: '', endDate: '', budgetLimit: 10000, companions: 'Ana, Sofía' });
  const [newAct, setNewAct] = useState({ day: 'Día 1', time: '12:00', title: '', location: '', type: 'Turismo', cost: '', outdoor: true });
  const [newExp, setNewExp] = useState({ title: '', amount: '', category: 'Comida', paidBy: 'Ana' });
  const [newDoc, setNewDoc] = useState({ name: '', category: 'Reservación', notes: '' });
  const [newRem, setNewRem] = useState({ text: '', category: 'Pendiente' });
  const [newItem, setNewItem] = useState({ name: '', category: 'Top', weather: 'Fresco', image: null });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Sin espacio en localStorage
    }
  }, [data]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const activeTrip = data.trips.find((t) => t.id === data.activeTripId) || data.trips[0] || null;
  const companionsCount = Math.max(1, activeTrip?.companions?.length || 1);
  const totalSpent = data.expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const remainingBudget = (activeTrip?.budgetLimit || 0) - totalSpent;

  const getCountdown = (dateStr) => {
    if (!dateStr) return 'Sin fecha';
    const diff = Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff > 1) return `Faltan ${diff} días`;
    if (diff === 1) return '¡Es mañana!';
    if (diff === 0) return '¡Es hoy!';
    return 'En curso o finalizado';
  };

  const litersNeeded = data.roadTrip.distanceKm / Math.max(1, data.roadTrip.efficiencyKmL);
  const gasCost = litersNeeded * data.roadTrip.gasPricePerL;
  const fullRangeKm = data.roadTrip.efficiencyKmL * data.roadTrip.tankCapacityL;
  const stopsNeeded = Math.max(0, Math.floor(data.roadTrip.distanceKm / Math.max(1, fullRangeKm)));
  const totalRoadTripCost = gasCost + Number(data.roadTrip.tolls || 0);

  const handleClearAllData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignorar
    }
    setData(emptyTripData);
    showToast('Ejemplos borrados. Ya puedes empezar desde cero.');
  };

  const handleAddTrip = (e) => {
    e.preventDefault();
    if (!newTrip.name || !newTrip.destination) return;
    const companionsList = newTrip.companions.split(',').map((s) => s.trim()).filter(Boolean);
    const trip = {
      id: `trip-${Date.now()}`,
      name: newTrip.name,
      destination: newTrip.destination,
      startDate: newTrip.startDate || '2026-02-01',
      endDate: newTrip.endDate || '2026-02-04',
      companions: companionsList.length ? companionsList : ['Yo'],
      budgetLimit: Number(newTrip.budgetLimit) || 10000,
      weather: 'Por confirmar',
      style: 'Casual'
    };
    setData((prev) => ({
      ...prev,
      trips: [trip, ...prev.trips],
      activeTripId: trip.id,
      reminders: [
        { id: `rem-${Date.now()}`, text: `Preparar equipaje para ${trip.destination}`, category: 'Equipaje', done: false },
        ...prev.reminders
      ]
    }));
    setNewTrip({ name: '', destination: '', startDate: '', endDate: '', budgetLimit: 10000, companions: 'Ana, Sofía' });
    showToast('Viaje creado y recordatorio de equipaje generado.');
  };

  const handleDeleteTrip = (e, tripId) => {
    e.stopPropagation();
    setData((prev) => {
      const remaining = prev.trips.filter((t) => t.id !== tripId);
      return {
        ...prev,
        trips: remaining,
        activeTripId: prev.activeTripId === tripId ? (remaining[0]?.id || null) : prev.activeTripId
      };
    });
    showToast('Viaje eliminado.');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!newAct.title) return;
    const costNum = Number(newAct.cost) || 0;
    const payer = activeTrip?.companions?.[0] || 'Yo';
    const act = {
      id: `act-${Date.now()}`,
      ...newAct,
      cost: costNum,
      outfitTag: newAct.outdoor ? 'Capas ligeras + protección solar' : 'Casual cómodo interior'
    };
    setData((prev) => ({
      ...prev,
      itinerary: [...prev.itinerary, act],
      expenses: costNum > 0
        ? [{ id: `exp-${Date.now()}`, title: act.title, amount: costNum, category: act.type, paidBy: payer }, ...prev.expenses]
        : prev.expenses,
      reminders: [
        { id: `rem-${Date.now()}`, text: `Actividad: ${act.title} (${act.day} ${act.time})`, category: 'Actividad', done: false },
        ...prev.reminders
      ]
    }));
    setNewAct({ day: 'Día 1', time: '12
