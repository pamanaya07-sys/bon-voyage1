import React, { useState, useEffect } from 'react';
import {
  Compass, Calendar, Shirt, Wallet, Car,
  FileText, Bell, Plus, Trash2, CheckCircle2, Circle,
  MapPin, Users, Sparkles, Upload,
  Fuel, Coffee, ArrowRight, ListChecks
} from 'lucide-react';

const STORAGE_KEY = 'bon_voyage_data_v1';

const emptyTripData = {
  trips: [],
  activeTripId: null,
  itinerary: [],
  expenses: [],
  wardrobe: [],
  roadTrip: {
    distanceKm: '',
    efficiencyKmL: 12,
    gasPricePerL: 24.5,
    tankCapacityL: 45,
    tolls: ''
  },
  docs: [],
  reminders: [],
  aiChecklist: [],
  aiWardrobeList: []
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
  aiWardrobeList: [
    { id: 'wl-1', text: '2 playeras blancas', category: 'Partes de arriba', checked: false },
    { id: 'wl-2', text: '1 playera negra', category: 'Partes de arriba', checked: false },
    { id: 'wl-3', text: '1 tank top negra', category: 'Partes de arriba', checked: false },
    { id: 'wl-4', text: '1 camisa blanca de lino', category: 'Partes de arriba', checked: false },
    { id: 'wl-5', text: '1 camisa negra', category: 'Partes de arriba', checked: false },
    { id: 'wl-6', text: '1 camisa de rayas', category: 'Partes de arriba', checked: false },
    { id: 'wl-7', text: '1 camisa café', category: 'Partes de arriba', checked: false },
    { id: 'wl-8', text: '1 camisa de crochet o tejido abierto', category: 'Partes de arriba', checked: false },
    { id: 'wl-9', text: 'Bermudas beige', category: 'Partes de abajo', checked: false },
    { id: 'wl-10', text: 'Bermudas de mezclilla', category: 'Partes de abajo', checked: false },
    { id: 'wl-11', text: 'Shorts negros', category: 'Partes de abajo', checked: false },
    { id: 'wl-12', text: 'Pantalón de lino crudo', category: 'Partes de abajo', checked: false },
    { id: 'wl-13', text: 'Pantalón negro', category: 'Partes de abajo', checked: false },
    { id: 'wl-14', text: 'Pantalón verde olivo', category: 'Partes de abajo', checked: false }
  ],
  roadTrip: {
    distanceKm: 280,
    efficiencyKmL: 13,
    gasPricePerL: 24.5,
    tankCapacityL: 45,
    tolls: 420
  },
  docs: [
    { id: 'doc-1', name: 'Reservación Cabaña Bosque.pdf', category: 'Reservación', date: '2026-01-15', notes: 'Check-in 15:00 hrs', fileData: null, fileName: '' },
    { id: 'doc-2', name: 'Póliza de Seguro Auto.pdf', category: 'Seguro', date: '2026-01-10', notes: 'Cobertura amplia carretera', fileData: null, fileName: '' }
  ],
  reminders: [
    { id: 'rem-1', text: 'Confirmar hora de check-in en cabaña', category: 'Reservación', done: false },
    { id: 'rem-2', text: 'Revisar presión de llantas y nivel de gasolina', category: 'Gasolina', done: false },
    { id: 'rem-3', text: 'Empacar rompevientos verde olivo', category: 'Equipaje', done: false }
  ],
  aiChecklist: [
    { id: 'chk-1', text: 'Bloqueador solar FPS 50+', category: 'Playa', checked: false },
    { id: 'chk-2', text: 'Sandalias antiderrapantes', category: 'Playa', checked: true }
  ]
};

const NAV_ITEMS = [
  { id: 'trips', label: 'My Trips', icon: Compass },
  { id: 'itinerary', label: 'Itinerary', icon: Calendar },
  { id: 'outfit', label: 'Outfit Planner', icon: Shirt },
  { id: 'aichecklist', label: 'AI Checklist', icon: ListChecks },
  { id: 'budget', label: 'Smart Budget', icon: Wallet },
  { id: 'roadtrip', label: 'Road Trip', icon: Car },
  { id: 'docs', label: 'My Docs', icon: FileText },
  { id: 'reminders', label: 'Reminders', icon: Bell }
];

export default function BonVoyageApp() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return initialTripData;
      const parsed = JSON.parse(saved);
      return {
        ...initialTripData,
        ...parsed,
        aiChecklist: parsed.aiChecklist || [],
        aiWardrobeList: parsed.aiWardrobeList || initialTripData.aiWardrobeList
      };
    } catch {
      return initialTripData;
    }
  });

  const [activeTab, setActiveTab] = useState('trips');
  const [toast, setToast] = useState('');

  // IA Outfit Planner
  const [outfitOccasion, setOutfitOccasion] = useState('Playa');
  const [wardrobeListDays, setWardrobeListDays] = useState(4);
  const [aiOutfits, setAiOutfits] = useState([]);
  const [loadingOutfitAi, setLoadingOutfitAi] = useState(false);
  const [loadingWardrobeListAi, setLoadingWardrobeListAi] = useState(false);

  // IA Checklist
  const [checklistPrompt, setChecklistPrompt] = useState('Playa');
  const [checklistDays, setChecklistDays] = useState(3);
  const [checklistNotes, setChecklistNotes] = useState('');
  const [suggestedItems, setSuggestedItems] = useState([]);
  const [loadingChecklistAi, setLoadingChecklistAi] = useState(false);
  const [manualCheckItem, setManualCheckItem] = useState('');

  // Formularios
  const [newTrip, setNewTrip] = useState({ name: '', destination: '', startDate: '', endDate: '', budgetLimit: 10000, companions: 'Ana, Sofía' });
  const [newAct, setNewAct] = useState({ day: 'Día 1', time: '12:00', title: '', location: '', type: 'Turismo', cost: '', outdoor: true });
  const [newExp, setNewExp] = useState({ title: '', amount: '', category: 'Comida', paidBy: 'Ana' });
  const [newDoc, setNewDoc] = useState({ name: '', category: 'Reservación', notes: '', fileData: null, fileName: '' });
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

  const distKmNum = Number(data.roadTrip.distanceKm) || 0;
  const effKmLNum = Number(data.roadTrip.efficiencyKmL) || 0;
  const gasPriceNum = Number(data.roadTrip.gasPricePerL) || 0;
  const tankCapNum = Number(data.roadTrip.tankCapacityL) || 0;
  const tollsNum = Number(data.roadTrip.tolls) || 0;

  const litersNeeded = distKmNum / Math.max(1, effKmLNum);
  const gasCost = litersNeeded * gasPriceNum;
  const fullRangeKm = effKmLNum * tankCapNum;
  const stopsNeeded = fullRangeKm > 0 ? Math.max(0, Math.floor(distKmNum / fullRangeKm)) : 0;
  const totalRoadTripCost = gasCost + tollsNum;

  const callAiEndpoint = async (mode, payload) => {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, payload })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error || 'Error con IA');
    return json;
  };

  const handleGenerateAiWardrobeList = async () => {
    setLoadingWardrobeListAi(true);
    try {
      const occasionText = outfitOccasion.trim() || activeTrip?.destination || 'Viaje casual';
      const result = await callAiEndpoint('checklist', {
        destinationType: occasionText,
        days: Number(wardrobeListDays) || 4,
        notes: `Solo lista de ROPA para ocasión "${occasionText}" separada en categorías: "Partes de arriba", "Partes de abajo", "Calzado" y "Abrigo / Extras". Clima: ${activeTrip?.weather || 'Por definir'}. Estilo: ${activeTrip?.style || 'Minimalista cómodo'}.`
      });
      const list = Array.isArray(result.items) ? result.items : [];
      if (list.length > 0) {
        setData((prev) => ({
          ...prev,
          aiWardrobeList: list.map((it, idx) => ({
            id: `wl-${Date.now()}-${idx}`,
            text: it.text,
            category: it.category || occasionText,
            checked: false
          }))
        }));
        showToast(`Lista lista para "${occasionText}".`);
      } else {
        showToast('No se recibieron prendas. Intenta de nuevo.');
      }
    } catch (err) {
      showToast(err.message || 'No se pudo generar la lista.');
    } finally {
      setLoadingWardrobeListAi(false);
    }
  };

  const groupedWardrobeList = (data.aiWardrobeList || []).reduce((acc, item) => {
    const cat = item.category || 'Prendas';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const handleGenerateAiOutfits = async () => {
    if (data.wardrobe.length === 0) {
      showToast('Agrega al menos 1 prenda primero.');
      return;
    }
    setLoadingOutfitAi(true);
    try {
      const result = await callAiEndpoint('outfit', {
        trip: activeTrip,
        wardrobe: data.wardrobe,
        itinerary: data.itinerary,
        occasion: outfitOccasion
      });
      setAiOutfits(Array.isArray(result.outfits) ? result.outfits : []);
      showToast('Outfits generados con IA.');
    } catch (err) {
      showToast(err.message || 'No se pudo generar el outfit.');
    } finally {
      setLoadingOutfitAi(false);
    }
  };

  const handleGenerateAiChecklist = async (e) => {
    e?.preventDefault();
    if (!checklistPrompt.trim()) return;
    setLoadingChecklistAi(true);
    try {
      const result = await callAiEndpoint('checklist', {
        destinationType: checklistPrompt.trim(),
        days: Number(checklistDays) || 3,
        notes: checklistNotes.trim()
      });
      const list = Array.isArray(result.items) ? result.items : [];
      setSuggestedItems(list.map((it, idx) => ({
        id: `sug-${Date.now()}-${idx}`,
        text: it.text,
        category: it.category || checklistPrompt.trim(),
        added: false
      })));
      showToast('Sugerencias listas. Toca "+ Agregar" para pasarlas a tu lista.');
    } catch (err) {
      showToast(err.message || 'No se pudo generar el checklist.');
    } finally {
      setLoadingChecklistAi(false);
    }
  };

  const addSuggestedToChecklist = (sug) => {
    const exists = data.aiChecklist.some((c) => c.text.toLowerCase() === sug.text.toLowerCase());
    if (!exists) {
      setData((prev) => ({
        ...prev,
        aiChecklist: [
          { id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: sug.text, category: sug.category, checked: false },
          ...prev.aiChecklist
        ]
      }));
    }
    setSuggestedItems((prev) => prev.map((s) => (s.id === sug.id ? { ...s, added: true } : s)));
    showToast('Agregado a tu checklist.');
  };

  const addAllSuggestedToChecklist = () => {
    const pending = suggestedItems.filter((s) => !s.added);
    if (!pending.length) return;
    const existingSet = new Set(data.aiChecklist.map((c) => c.text.toLowerCase()));
    const fresh = pending
      .filter((s) => !existingSet.has(s.text.toLowerCase()))
      .map((s, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        text: s.text,
        category: s.category,
        checked: false
      }));
    setData((prev) => ({ ...prev, aiChecklist: [...fresh, ...prev.aiChecklist] }));
    setSuggestedItems((prev) => prev.map((s) => ({ ...s, added: true })));
    showToast(`${fresh.length} elementos agregados al checklist.`);
  };

  const handleClearAllData = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    setData(emptyTripData);
    setAiOutfits([]);
    setSuggestedItems([]);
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
      reminders: [{ id: `rem-${Date.now()}`, text: `Preparar equipaje para ${trip.destination}`, category: 'Equipaje', done: false }, ...prev.reminders]
    }));
    setNewTrip({ name: '', destination: '', startDate: '', endDate: '', budgetLimit: 10000, companions: 'Ana, Sofía' });
    showToast('Viaje creado.');
  };

  const handleDeleteTrip = (e, tripId) => {
    e.stopPropagation();
    setData((prev) => {
      const remaining = prev.trips.filter((t) => t.id !== tripId);
      return { ...prev, trips: remaining, activeTripId: prev.activeTripId === tripId ? (remaining[0]?.id || null) : prev.activeTripId };
    });
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!newAct.title) return;
    const costNum = Number(newAct.cost) || 0;
    const payer = activeTrip?.companions?.[0] || 'Yo';
    const act = { id: `act-${Date.now()}`, ...newAct, cost: costNum, outfitTag: newAct.outdoor ? 'Capas ligeras' : 'Interior cómodo' };
    setData((prev) => ({
      ...prev,
      itinerary: [...prev.itinerary, act],
      expenses: costNum > 0 ? [{ id: `exp-${Date.now()}`, title: act.title, amount: costNum, category: act.type, paidBy: payer }, ...prev.expenses] : prev.expenses,
      reminders: [{ id: `rem-${Date.now()}`, text: `Actividad: ${act.title} (${act.day} ${act.time})`, category: 'Actividad', done: false }, ...prev.reminders]
    }));
    setNewAct({ day: 'Día 1', time: '12:00', title: '', location: '', type: 'Turismo', cost: '', outdoor: true });
    showToast('Actividad añadida.');
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!newExp.title || !newExp.amount) return;
    const payer = newExp.paidBy.trim() || activeTrip?.companions?.[0] || 'Yo';
    setData((prev) => ({
      ...prev,
      expenses: [{ id: `exp-${Date.now()}`, ...newExp, paidBy: payer, amount: Number(newExp.amount) }, ...prev.expenses]
    }));
    setNewExp({ title: '', amount: '', category: 'Comida', paidBy: activeTrip?.companions?.[0] || 'Ana' });
    showToast('Gasto registrado.');
  };

  const handleDeleteExpense = (id) => {
    setData((prev) => ({ ...prev, expenses: prev.expenses.filter((exp) => exp.id !== id) }));
    showToast('Gasto eliminado.');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewItem((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleAddWardrobe = (e) => {
    e.preventDefault();
    if (!newItem.name) return;
    setData((prev) => ({ ...prev, wardrobe: [{ id: `w-${Date.now()}`, ...newItem, packed: false }, ...prev.wardrobe] }));
    setNewItem({ name: '', category: 'Top', weather: 'Fresco', image: null });
    showToast('Prenda añadida.');
  };

  const handleDocFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('El archivo es muy grande (máximo 2 MB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setNewDoc((prev) => ({
        ...prev,
        name: prev.name || file.name,
        fileData: reader.result,
        fileName: file.name
      }));
      showToast('Archivo listo para guardar.');
    };
    reader.readAsDataURL(file);
  };

  const getGoogleCalendarUrl = (text) => {
    const title = encodeURIComponent(`Bon Voyage: ${text}`);
    const details = encodeURIComponent(`Recordatorio para tu viaje: ${activeTrip?.name || ''}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}`;
  };

  const syncRoadTripToBudget = () => {
    const payer = activeTrip?.companions?.[0] || 'Yo';
    setData((prev) => ({
      ...prev,
      expenses: [{ id: `exp-rt-${Date.now()}`, title: 'Gasolina + Casetas (Road Trip)', amount: Math.round(totalRoadTripCost), category: 'Transporte', paidBy: payer }, ...prev.expenses],
      reminders: [{ id: `rem-rt-${Date.now()}`, text: `Cargar gasolina para ${distKmNum} km`, category: 'Gasolina', done: false }, ...prev.reminders]
    }));
    showToast('Enviado a Smart Budget y Reminders.');
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-[#2C332F] font-sans flex flex-col md:flex-row">
      <aside className="hidden md:flex md:w-64 md:flex-col bg-[#5F7367] text-[#F7F4EF] p-6 shrink-0">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">Bon Voyage</h1>
          <p className="text-xs text-[#E4DFD5] mt-1 italic">Life happens. Your trip adapts.</p>
        </div>
        <nav className="space-y-1.5 flex-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                activeTab === id ? 'bg-[#C87D55] text-white shadow-sm' : 'text-[#F7F4EF]/85 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-6 p-4 rounded-xl bg-white/10 text-xs space-y-1">
          <p className="opacity-75">Viaje activo</p>
          <p className="font-semibold text-sm">{activeTrip?.name || 'Sin viaje seleccionado'}</p>
          <p className="text-[#E4DFD5]">{activeTrip ? getCountdown(activeTrip.startDate) : 'Crea uno en My Trips'}</p>
        </div>
      </aside>

      <header className="md:hidden bg-[#5F7367] text-[#F7F4EF] px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <div>
          <h1 className="text-lg font-semibold leading-tight">Bon Voyage</h1>
          <p className="text-[11px] text-[#E4DFD5] italic">Life happens. Your trip adapts.</p>
        </div>
        <span className="text-xs bg-white/15 px-2.5 py-1 rounded-full">{activeTrip ? getCountdown(activeTrip.startDate) : 'Sin viaje'}</span>
      </header>

      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-5xl mx-auto w-full space-y-6">
        {toast && (
          <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#2C332F] text-[#F7F4EF] px-4 py-3 rounded-xl shadow-lg text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C87D55]" />
            {toast}
          </div>
        )}

        {activeTab === 'trips' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-[#5F7367]">My Trips</h2>
                <p className="text-sm text-[#5F6662]">Crea, edita y selecciona tu viaje activo.</p>
              </div>
              <button type="button" onClick={handleClearAllData} className="self-start sm:self-auto border border-[#E5DED3] bg-white text-[#5F6662] px-4 py-2 rounded-xl text-xs font-medium hover:border-[#C87D55] hover:text-[#C87D55]">
                Borrar ejemplos y empezar en blanco
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {data.trips.map((trip) => (
                <div
                  key={trip.id}
                  onClick={() => setData((prev) => ({ ...prev, activeTripId: trip.id }))}
                  className={`cursor-pointer p-5 rounded-2xl border transition bg-white ${
                    activeTrip && trip.id === activeTrip.id ? 'border-[#C87D55] ring-2 ring-[#C87D55]/20' : 'border-[#E5DED3]'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-semibold text-lg">{trip.name}</h3>
                      <p className="text-sm text-[#5F6662] flex items-center gap-1 mt-0.5"><MapPin className="w-3.5 h-3.5" /> {trip.destination}</p>
                    </div>
                    <button type="button" onClick={(e) => handleDeleteTrip(e, trip.id)} className="text-[#5F6662] hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#5F6662]">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {trip.startDate} → {trip.endDate}</span>
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {trip.companions.join(', ')}</span>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddTrip} className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-4">
              <h3 className="font-semibold text-[#5F7367]">Nuevo viaje</h3>
              <div className="grid gap-3 md:grid-cols-2">
                <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Nombre del viaje" value={newTrip.name} onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })} />
                <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Destino" value={newTrip.destination} onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })} />
                <input type="date" className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" value={newTrip.startDate} onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })} />
                <input type="date" className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" value={newTrip.endDate} onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })} />
                <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Acompañantes" value={newTrip.companions} onChange={(e) => setNewTrip({ ...newTrip, companions: e.target.value })} />
                <input type="number" className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Presupuesto ($)" value={newTrip.budgetLimit} onChange={(e) => setNewTrip({ ...newTrip, budgetLimit: e.target.value })} />
              </div>
              <button className="bg-[#5F7367] text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"><Plus className="w-4 h-4" /> Guardar viaje</button>
            </form>
          </div>
        )}

        {activeTab === 'itinerary' && (
          <div className="space-y-6">
            <div><h2 className="text-2xl font-semibold text-[#5F7367]">Itinerary</h2></div>
            <div className="space-y-3">
              {data.itinerary.map((act) => (
                <div key={act.id} className="bg-white p-4 rounded-2xl border border-[#E5DED3] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#C87D55] font-medium">{act.day} • {act.time} • {act.type}</div>
                    <h3 className="font-semibold mt-1">{act.title}</h3>
                    <p className="text-xs text-[#5F6662]">{act.location} • {act.outfitTag}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-[#5F7367]">${act.cost.toLocaleString()}</span>
                    <button type="button" onClick={() => setData((prev) => ({ ...prev, itinerary: prev.itinerary.filter((i) => i.id !== act.id) }))} className="text-[#5F6662] hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddActivity} className="bg-white p-5 rounded-2xl border border-[#E5DED3] grid gap-3 md:grid-cols-3">
              <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Día" value={newAct.day} onChange={(e) => setNewAct({ ...newAct, day: e.target.value })} />
              <input type="time" className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" value={newAct.time} onChange={(e) => setNewAct({ ...newAct, time: e.target.value })} />
              <select className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" value={newAct.type} onChange={(e) => setNewAct({ ...newAct, type: e.target.value })}><option>Turismo</option><option>Restaurante</option><option>Actividad</option></select>
              <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50 md:col-span-2" placeholder="Actividad" value={newAct.title} onChange={(e) => setNewAct({ ...newAct, title: e.target.value })} />
              <input type="number" className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Costo ($)" value={newAct.cost} onChange={(e) => setNewAct({ ...newAct, cost: e.target.value })} />
              <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50 md:col-span-2" placeholder="Ubicación" value={newAct.location} onChange={(e) => setNewAct({ ...newAct, location: e.target.value })} />
              <button className="bg-[#5F7367] text-white px-5 py-2.5 rounded-xl text-sm font-medium">Agregar</button>
            </form>
          </div>
        )}

        {activeTab === 'outfit' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-semibold text-[#5F7367]">Outfit Planner</h2>
                  <p className="text-sm text-[#5F6662]">Clima: <strong>{activeTrip?.weather || 'Por definir'}</strong></p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className="border border-[#E5DED3] bg-white rounded-xl px-3 py-2 text-xs w-44"
                    placeholder="Ocasión (ej. Playa, Cena)"
                    value={outfitOccasion}
                    onChange={(e) => setOutfitOccasion(e.target.value)}
                  />
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className="border border-[#E5DED3] bg-white rounded-xl px-2.5 py-2 text-xs w-16"
                    title="Días"
                    value={wardrobeListDays}
                    onChange={(e) => setWardrobeListDays(e.target.value)}
                  />
                  <button
                    type="button"
                    disabled={loadingWardrobeListAi}
                    onClick={handleGenerateAiWardrobeList}
                    className="bg-[#5F7367] text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-[#4E6055] inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4" />
                    {loadingWardrobeListAi ? 'Generando lista...' : 'Sugerir lista con IA'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['Playa', 'Cena', 'Frío', 'City tour'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setOutfitOccasion(preset)}
                    className={`text-[11px] px-3 py-1 rounded-full border transition ${
                      outfitOccasion.toLowerCase() === preset.toLowerCase()
                        ? 'bg-[#C87D55] text-white border-[#C87D55]'
                        : 'bg-white text-[#5F6662] border-[#E5DED3] hover:border-[#C87D55]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* 1. PRIMERO: Lista de prendas hecha por la IA con checkboxes agrupados */}
            <div className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#2C332F]">Lista sugerida de prendas</h3>
                {data.aiWardrobeList?.length > 0 && (
                  <span className="text-xs text-[#5F6662]">
                    {data.aiWardrobeList.filter((i) => i.checked).length}/{data.aiWardrobeList.length} listas
                  </span>
                )}
              </div>

              {Object.keys(groupedWardrobeList).length === 0 ? (
                <p className="text-sm text-[#5F6662]">
                  Escribe una ocasión (ej. <strong>Playa</strong> o <strong>Cena</strong>) y toca <strong>&ldquo;Sugerir lista con IA&rdquo;</strong> para generar tu lista base de ropa.
                </p>
              ) : (
                Object.entries(groupedWardrobeList).map(([category, items], groupIdx) => (
                  <div
                    key={category}
                    className={`space-y-3 ${groupIdx > 0 ? 'pt-4 border-t border-[#EAE3D8]' : ''}`}
                  >
                    <h4 className="font-semibold text-sm text-[#2C332F]">{category}</h4>
                    <div className="space-y-2.5">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              aiWardrobeList: (prev.aiWardrobeList || []).map((w) =>
                                w.id === item.id ? { ...w, checked: !w.checked } : w
                              )
                            }))
                          }
                          className="w-full flex items-center gap-3 text-left group"
                        >
                          {item.checked ? (
                            <CheckCircle2 className="w-5 h-5 text-[#5F7367] shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-[#C7C2B8] group-hover:text-[#5F7367] shrink-0" />
                          )}
                          <span className={`text-sm ${item.checked ? 'line-through text-[#8A8F8C]' : 'text-[#2C332F]'}`}>
                            {item.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* 2. SEGUNDO: Subir prendas reales */}
            <form onSubmit={handleAddWardrobe} className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-3">
              <h3 className="font-semibold text-[#5F7367]">Subir prenda</h3>
              <div className="grid gap-3 md:grid-cols-3">
                <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Nombre de la prenda" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
                <select className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}><option>Top</option><option>Bottom</option><option>Abrigo</option><option>Calzado</option><option>Accesorios</option></select>
                <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Clima ideal" value={newItem.weather} onChange={(e) => setNewItem({ ...newItem, weather: e.target.value })} />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 text-sm border border-[#E5DED3] px-4 py-2 rounded-xl bg-[#F7F4EF]">
                  <Upload className="w-4 h-4 text-[#5F7367]" /> Subir foto
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
                <button className="bg-[#5F7367] text-white px-5 py-2 rounded-xl text-sm font-medium">Guardar prenda</button>
              </div>
            </form>

            {/* Prendas subidas */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.wardrobe.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-2xl border border-[#E5DED3] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover border border-[#E5DED3]" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-[#F7F4EF] flex items-center justify-center text-[#5F7367]"><Shirt className="w-5 h-5" /></div>
                    )}
                    <div>
                      <p className={`font-medium text-sm ${item.packed ? 'line-through text-[#5F6662]' : ''}`}>{item.name}</p>
                      <p className="text-xs text-[#5F6662]">{item.category} • {item.weather}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setData((prev) => ({ ...prev, wardrobe: prev.wardrobe.map((w) => (w.id === item.id ? { ...w, packed: !w.packed } : w)) }))} className="text-[#5F7367]">
                      {item.packed ? <CheckCircle2 className="w-5 h-5 text-[#C87D55]" /> : <Circle className="w-5 h-5" />}
                    </button>
                    <button type="button" onClick={() => setData((prev) => ({ ...prev, wardrobe: prev.wardrobe.filter((w) => w.id !== item.id) }))} className="text-[#5F6662] hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* 3. TERCERO: Armar combinaciones / collage visual con esas prendas */}
            <div className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[#5F7367]">Combinaciones con tus prendas</h3>
                  <p className="text-xs text-[#5F6662]">Arma outfits usando las fotos que ya subiste arriba.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className="border border-[#E5DED3] bg-[#F7F4EF]/50 rounded-xl px-3 py-2 text-xs"
                    placeholder="Ocasión (ej. Cena, Playa)"
                    value={outfitOccasion}
                    onChange={(e) => setOutfitOccasion(e.target.value)}
                  />
                  <button
                    type="button"
                    disabled={loadingOutfitAi}
                    onClick={handleGenerateAiOutfits}
                    className="bg-[#C87D55] text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-[#B36C46] inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4" />
                    {loadingOutfitAi ? 'Armando...' : 'Armar outfits con IA'}
                  </button>
                </div>
              </div>

              {aiOutfits.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                  {aiOutfits.map((o, idx) => {
                    const matchedItems = (o.items || []).map((itemName) => {
                      const found = data.wardrobe.find(
                        (w) =>
                          w.name.toLowerCase().includes(itemName.toLowerCase()) ||
                          itemName.toLowerCase().includes(w.name.toLowerCase())
                      );
                      return {
                        label: itemName,
                        image: found?.image || null,
                        category: found?.category || ''
                      };
                    });

                    return (
                      <div
                        key={idx}
                        className="bg-[#F2ECE3] p-5 rounded-2xl border border-[#E5DED3] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-[#5F7367]">{o.title}</h3>
                          <span className="text-xs bg-white px-2.5 py-1 rounded-full text-[#C87D55] font-medium">
                            {o.occasion}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {matchedItems.map((m, i) => (
                            <div
                              key={i}
                              className="bg-white rounded-xl p-2 border border-[#E5DED3] flex flex-col items-center text-center gap-1.5"
                            >
                              {m.image ? (
                                <img
                                  src={m.image}
                                  alt={m.label}
                                  className="w-full h-24 object-cover rounded-lg"
                                />
                              ) : (
                                <div className="w-full h-24 rounded-lg bg-[#F7F4EF] flex items-center justify-center text-[#5F7367]">
                                  <Shirt className="w-6 h-6" />
                                </div>
                              )}
                              <span className="text-[11px] font-medium leading-tight text-[#2C332F]">
                                {m.label}
                              </span>
                            </div>
                          ))}
                        </div>

                        <p className="text-xs text-[#5F6662] italic pt-1">{o.tip}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'aichecklist' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-[#5F7367]">AI Checklist</h2>
              <p className="text-sm text-[#5F6662]">Pide sugerencias por tipo de viaje (ej. playa), agrégalas a tu lista y márcalas con check.</p>
            </div>

            <form onSubmit={handleGenerateAiChecklist} className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-3">
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50"
                  placeholder="Tipo de viaje (ej. Playa, Nieve, Ciudad)"
                  value={checklistPrompt}
                  onChange={(e) => setChecklistPrompt(e.target.value)}
                />
                <input
                  type="number"
                  min="1"
                  className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50"
                  placeholder="Días"
                  value={checklistDays}
                  onChange={(e) => setChecklistDays(e.target.value)}
                />
                <input
                  className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50"
                  placeholder="Notas (ej. con bebé, sin documentar)"
                  value={checklistNotes}
                  onChange={(e) => setChecklistNotes(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={loadingChecklistAi}
                className="bg-[#C87D55] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#B36C46] inline-flex items-center gap-2 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                {loadingChecklistAi ? 'Generando...' : 'Generar checklist con IA'}
              </button>
            </form>

            {suggestedItems.length > 0 && (
              <div className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-[#5F7367]">Sugerencias de la IA</h3>
                  <button type="button" onClick={addAllSuggestedToChecklist} className="text-xs bg-[#5F7367] text-white px-3 py-1.5 rounded-lg">
                    Agregar todo
                  </button>
                </div>
                <div className="space-y-2">
                  {suggestedItems.map((sug) => (
                    <div key={sug.id} className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F2ECE3] last:border-none">
                      <span className="text-sm">{sug.text} <span className="text-xs text-[#5F6662]">({sug.category})</span></span>
                      <button
                        type="button"
                        disabled={sug.added}
                        onClick={() => addSuggestedToChecklist(sug)}
                        className={`text-xs px-3 py-1 rounded-lg font-medium ${sug.added ? 'bg-[#EAE3D8] text-[#5F6662]' : 'bg-[#C87D55] text-white'}`}
                      >
                        {sug.added ? 'Agregado' : '+ Agregar'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#5F7367]">Mi checklist ({data.aiChecklist.filter((c) => c.checked).length}/{data.aiChecklist.length})</h3>
                {data.aiChecklist.length > 0 && (
                  <button type="button" onClick={() => setData((prev) => ({ ...prev, aiChecklist: [] }))} className="text-xs text-[#5F6662] hover:text-red-600">
                    Limpiar lista
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  className="flex-1 border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50"
                  placeholder="Agregar algo manual..."
                  value={manualCheckItem}
                  onChange={(e) => setManualCheckItem(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!manualCheckItem.trim()) return;
                    setData((prev) => ({
                      ...prev,
                      aiChecklist: [{ id: `chk-${Date.now()}`, text: manualCheckItem.trim(), category: 'Manual', checked: false }, ...prev.aiChecklist]
                    }));
                    setManualCheckItem('');
                  }}
                  className="bg-[#5F7367] text-white px-4 py-2 rounded-xl text-sm"
                >
                  Agregar
                </button>
              </div>

              <div className="space-y-2 pt-1">
                {data.aiChecklist.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setData((prev) => ({ ...prev, aiChecklist: prev.aiChecklist.map((c) => (c.id === item.id ? { ...c, checked: !c.checked } : c)) }))}
                    className="cursor-pointer p-3 rounded-xl border border-[#E5DED3] flex items-center justify-between gap-3 hover:bg-[#F7F4EF]/60"
                  >
                    <div className="flex items-center gap-3">
                      {item.checked ? <CheckCircle2 className="w-5 h-5 text-[#C87D55]" /> : <Circle className="w-5 h-5 text-[#5F7367]" />}
                      <div>
                        <p className={`text-sm font-medium ${item.checked ? 'line-through text-[#5F6662]' : ''}`}>{item.text}</p>
                        <p className="text-xs text-[#5F6662]">{item.category}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setData((prev) => ({ ...prev, aiChecklist: prev.aiChecklist.filter((c) => c.id !== item.id) }));
                      }}
                      className="text-[#5F6662] hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'budget' && (
          <div className="space-y-6">
            <div><h2 className="text-2xl font-semibold text-[#5F7367]">Smart Budget</h2></div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="bg-white p-5 rounded-2xl border border-[#E5DED3]"><p className="text-xs text-[#5F6662]">Presupuesto</p><p className="text-2xl font-semibold mt-1">${(activeTrip?.budgetLimit || 0).toLocaleString()}</p></div>
              <div className="bg-white p-5 rounded-2xl border border-[#E5DED3]"><p className="text-xs text-[#5F6662]">Gastado</p><p className="text-2xl font-semibold text-[#C87D55] mt-1">${totalSpent.toLocaleString()}</p></div>
              <div className="bg-white p-5 rounded-2xl border border-[#E5DED3]"><p className="text-xs text-[#5F6662]">Disponible ({companionsCount} pax)</p><p className="text-2xl font-semibold text-[#5F7367] mt-1">${remainingBudget.toLocaleString()}</p></div>
            </div>
            <div className="space-y-2">
              {data.expenses.map((exp) => (
                <div key={exp.id} className="bg-white p-4 rounded-2xl border border-[#E5DED3] flex items-center justify-between">
                  <div><p className="font-medium text-sm">{exp.title}</p><p className="text-xs text-[#5F6662]">{exp.category} • Pagó: {exp.paidBy}</p></div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm text-[#C87D55]">${Number(exp.amount).toLocaleString()}</span>
                    <button type="button" onClick={() => handleDeleteExpense(exp.id)} className="text-[#5F6662] hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddExpense} className="bg-white p-5 rounded-2xl border border-[#E5DED3] grid gap-3 md:grid-cols-4">
              <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50 md:col-span-2" placeholder="Concepto" value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} />
              <input type="number" className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Monto ($)" value={newExp.amount} onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })} />
              <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Pagó" value={newExp.paidBy} onChange={(e) => setNewExp({ ...newExp, paidBy: e.target.value })} />
              <button className="bg-[#5F7367] text-white px-5 py-2 rounded-xl text-sm font-medium md:col-span-4">Registrar gasto</button>
            </form>
          </div>
        )}

        {activeTab === 'roadtrip' && (
          <div className="space-y-6">
            <div><h2 className="text-2xl font-semibold text-[#5F7367]">Road Trip</h2></div>
            <div className="bg-white p-5 rounded-2xl border border-[#E5DED3] grid gap-4 md:grid-cols-2">
              {Object.entries({ distanceKm: 'Distancia (km)', efficiencyKmL: 'Rendimiento (km/L)', gasPricePerL: 'Gasolina ($/L)', tankCapacityL: 'Tanque (L)', tolls: 'Casetas ($)' }).map(([key, label]) => (
                <label key={key} className="text-sm space-y-1">
                  <span className="text-[#5F6662]">{label}</span>
                  <input
                    type="number"
                    placeholder="0"
                    className="w-full border border-[#E5DED3] rounded-xl px-3 py-2 bg-[#F7F4EF]/50"
                    value={data.roadTrip[key] === 0 ? '' : (data.roadTrip[key] ?? '')}
                    onChange={(e) => {
                      const val = e.target.value;
                      setData((prev) => ({
                        ...prev,
                        roadTrip: {
                          ...prev.roadTrip,
                          [key]: val === '' ? '' : Number(val)
                        }
                      }));
                    }}
                  />
                </label>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="bg-white p-4 rounded-2xl border border-[#E5DED3]"><p className="text-xs text-[#5F6662] flex items-center gap-1"><Fuel className="w-3.5 h-3.5" /> Gasolina</p><p className="text-xl font-semibold mt-1">${Math.round(gasCost).toLocaleString()}</p></div>
              <div className="bg-white p-4 rounded-2xl border border-[#E5DED3]"><p className="text-xs text-[#5F6662] flex items-center gap-1"><Coffee className="w-3.5 h-3.5" /> Paradas</p><p className="text-xl font-semibold mt-1">{stopsNeeded} recarga(s)</p></div>
              <div className="bg-white p-4 rounded-2xl border border-[#E5DED3]"><p className="text-xs text-[#5F6662]">Total</p><p className="text-xl font-semibold text-[#C87D55] mt-1">${Math.round(totalRoadTripCost).toLocaleString()}</p></div>
            </div>
            <button type="button" onClick={syncRoadTripToBudget} className="bg-[#C87D55] text-white px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2">Enviar a Smart Budget <ArrowRight className="w-4 h-4" /></button>
          </div>
        )}

        {activeTab === 'docs' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#5F7367]">My Docs</h2>
            {data.docs.map((doc) => (
              <div key={doc.id} className="bg-white p-4 rounded-2xl border border-[#E5DED3] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{doc.name}</p>
                  <p className="text-xs text-[#5F6662]">{doc.category} • {doc.notes}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {doc.fileData && (
                    <a
                      href={doc.fileData}
                      download={doc.fileName || doc.name}
                      className="text-xs bg-[#F7F4EF] border border-[#E5DED3] text-[#5F7367] px-3 py-1.5 rounded-lg font-medium hover:border-[#C87D55]"
                    >
                      Abrir / Descargar
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setData((prev) => ({ ...prev, docs: prev.docs.filter((d) => d.id !== doc.id) }))}
                    className="text-[#5F6662] hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newDoc.name) return;
                setData((prev) => ({
                  ...prev,
                  docs: [{ id: `doc-${Date.now()}`, ...newDoc, date: new Date().toISOString().slice(0, 10) }, ...prev.docs]
                }));
                setNewDoc({ name: '', category: 'Reservación', notes: '', fileData: null, fileName: '' });
                showToast('Documento guardado.');
              }}
              className="bg-white p-5 rounded-2xl border border-[#E5DED3] space-y-3"
            >
              <div className="grid gap-3 md:grid-cols-3">
                <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Nombre" value={newDoc.name} onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} />
                <select className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" value={newDoc.category} onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })}><option>Reservación</option><option>Boleto</option><option>Seguro</option></select>
                <input className="border border-[#E5DED3] rounded-xl px-3 py-2 text-sm bg-[#F7F4EF]/50" placeholder="Notas" value={newDoc.notes} onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })} />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 text-sm border border-[#E5DED3] px-4 py-2 rounded-xl bg-[#F7F4EF]">
                  <Upload className="w-4 h-4 text-[#5F7367]" />
                  {newDoc.fileName ? newDoc.fileName : 'Adjuntar PDF o imagen'}
                  <input type="file" accept="application/pdf,image/*" className="hidden" onChange={handleDocFileUpload} />
                </label>
                <button className="bg-[#5F7367] text-white px-5 py-2 rounded-xl text-sm font-medium">Guardar</button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'reminders' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#5F7367]">Reminders</h2>
            {data.reminders.map((rem) => (
              <div key={rem.id} onClick={() => setData((prev) => ({ ...prev, reminders: prev.reminders.map((r) => (r.id === rem.id ? { ...r, done: !r.done } : r)) }))} className="cursor-pointer bg-white p-4 rounded-2xl border border-[#E5DED3] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  {rem.done ? <CheckCircle2 className="w-5 h-5 text-[#C87D55] shrink-0" /> : <Circle className="w-5 h-5 text-[#5F7367] shrink-0" />}
                  <span className={`text-sm truncate ${rem.done ? 'line-through text-[#5F6662]' : ''}`}>{rem.text}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={getGoogleCalendarUrl(rem.text)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-[11px] bg-[#F7F4EF] border border-[#E5DED3] text-[#5F7367] px-2.5 py-1 rounded-lg font-medium hover:border-[#C87D55]"
                  >
                    + Calendar
                  </a>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(`Recordatorio Bon Voyage: ${rem.text}`)}&body=${encodeURIComponent(`No olvides para tu viaje ${activeTrip?.name || ''}: ${rem.text}`)}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[11px] bg-[#F7F4EF] border border-[#E5DED3] text-[#C87D55] px-2.5 py-1 rounded-lg font-medium hover:border-[#C87D55]"
                  >
                    Gmail
                  </a>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setData((prev) => ({ ...prev, reminders: prev.reminders.filter((r) => r.id !== rem.id) })); }} className="text-[#5F6662] hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
            <form onSubmit={(e) => { e.preventDefault(); if (!newRem.text) return; setData((prev) => ({ ...prev, reminders: [{ id: `rem-${Date.now()}`, ...newRem, done: false }, ...prev.reminders] })); setNewRem({ text: '', category: 'Pendiente' }); }} className="bg-white p-5 rounded-2xl border border-[#E5DED3] flex gap-3">
              <input className="flex-1 border border-[#E5DED3] rounded-xl px-3 py-2 text-sm" placeholder="Nuevo recordatorio" value={newRem.text} onChange={(e) => setNewRem({ ...newRem, text: e.target.value })} />
              <button className="bg-[#5F7367] text-white px-5 py-2 rounded-xl text-sm">Agregar</button>
            </form>
          </div>
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5DED3] flex overflow-x-auto px-2 py-2 gap-1 z-20">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)} className={`shrink-0 flex flex-col items-center px-3 py-1.5 rounded-xl text-[10px] font-medium ${activeTab === id ? 'bg-[#5F7367] text-white' : 'text-[#5F6662]'}`}>
            <Icon className="w-4 h-4 mb-0.5" />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
