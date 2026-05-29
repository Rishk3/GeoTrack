import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Plus, Search, Filter, Trash2, Edit3, X, Building, Home, Factory, Trees, DollarSign, MapPinned, Github, Linkedin, Instagram, Globe, Code } from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import axios from 'axios'

const API = '/api/properties'

const TYPES = ['residential', 'commercial', 'industrial', 'land']
const STATUSES = ['available', 'sold', 'rented', 'under-construction']
const TYPE_COLORS = { residential: '#3b82f6', commercial: '#f59e0b', industrial: '#ef4444', land: '#10b981' }
const TYPE_ICONS = { residential: Home, commercial: Building, industrial: Factory, land: Trees }

function createIcon(type) {
  const color = TYPE_COLORS[type] || '#8b5cf6'
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;background:${color};border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
    </div>`,
    iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -30]
  })
}

const SAMPLE_PROPERTIES = [
  { name: 'Brigade Gateway', address: 'Rajajinagar, Bangalore', type: 'residential', latitude: 12.9916, longitude: 77.5546, area: 1800, price: 15000000, status: 'available', notes: 'Premium apartment complex' },
  { name: 'UB City Mall', address: 'Vittal Mallya Road, Bangalore', type: 'commercial', latitude: 12.9716, longitude: 77.5946, area: 5000, price: 85000000, status: 'sold', notes: 'Luxury commercial space' },
  { name: 'Electronic City Phase 1', address: 'Electronic City, Bangalore', type: 'industrial', latitude: 12.8456, longitude: 77.6603, area: 12000, price: 45000000, status: 'available', notes: 'IT park industrial zone' },
  { name: 'Farmland Devanahalli', address: 'Devanahalli, Bangalore', type: 'land', latitude: 13.2357, longitude: 77.7106, area: 43560, price: 22000000, status: 'available', notes: 'Agricultural land near airport' },
  { name: 'Prestige Shantiniketan', address: 'Whitefield, Bangalore', type: 'residential', latitude: 12.9698, longitude: 77.7500, area: 2400, price: 25000000, status: 'rented', notes: 'Luxury villa community' },
  { name: 'Mantri Square', address: 'Malleshwaram, Bangalore', type: 'commercial', latitude: 12.9920, longitude: 77.5700, area: 8000, price: 120000000, status: 'sold', notes: 'Premium mall space' },
]

const emptyForm = { name: '', address: '', type: 'residential', latitude: 12.9716, longitude: 77.5946, area: '', price: '', status: 'available', notes: '' }

function ClickHandler({ onMapClick }) {
  useMapEvents({ click: (e) => onMapClick(e.latlng) })
  return null
}

export default function App() {
  const [properties, setProperties] = useState([])
  const [filter, setFilter] = useState({ type: '', status: '', search: '' })
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState(null)
  const [mapMode, setMapMode] = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      const params = {}
      if (filter.search) params.search = filter.search
      else if (filter.type) params.type = filter.type
      else if (filter.status) params.status = filter.status
      const { data } = await axios.get(API, { params })
      setProperties(data)
    } catch {
      setProperties(SAMPLE_PROPERTIES.map((p, i) => ({ ...p, id: i + 1 })))
    }
  }, [filter])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await axios.put(`${API}/${editing}`, form)
      } else {
        await axios.post(API, form)
      }
    } catch {
      if (editing) {
        setProperties(ps => ps.map(p => p.id === editing ? { ...form, id: editing } : p))
      } else {
        setProperties(ps => [...ps, { ...form, id: Date.now() }])
      }
    }
    setForm(emptyForm)
    setEditing(null)
    setShowForm(false)
    fetchAll()
  }

  const handleDelete = async (id) => {
    try { await axios.delete(`${API}/${id}`) } catch {}
    setProperties(ps => ps.filter(p => p.id !== id))
    setSelected(null)
  }

  const handleEdit = (p) => {
    setForm({ name: p.name, address: p.address, type: p.type, latitude: p.latitude, longitude: p.longitude, area: p.area, price: p.price, status: p.status, notes: p.notes || '' })
    setEditing(p.id)
    setShowForm(true)
  }

  const handleMapClick = (latlng) => {
    if (mapMode) {
      setForm(f => ({ ...f, latitude: +latlng.lat.toFixed(6), longitude: +latlng.lng.toFixed(6) }))
      setMapMode(false)
      setShowForm(true)
    }
  }

  const stats = {
    total: properties.length,
    available: properties.filter(p => p.status === 'available').length,
    totalValue: properties.reduce((s, p) => s + (p.price || 0), 0),
    types: TYPES.reduce((a, t) => ({ ...a, [t]: properties.filter(p => p.type === t).length }), {})
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl sticky top-0 z-[1000]">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <MapPinned size={18} />
            </div>
            <h1 className="text-xl font-bold">Geo<span className="text-emerald-400">Track</span> Pro</h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => { setMapMode(true); setShowForm(false) }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${mapMode ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
              <span className="flex items-center gap-1.5"><MapPin size={12} /> Drop Pin</span>
            </button>
            <button onClick={() => { setShowForm(true); setEditing(null); setForm(emptyForm); setMapMode(false) }} className="bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition">
              <Plus size={14} /> Add Property
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-6 w-full">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-slate-500">Total Properties</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-2xl font-bold text-emerald-400">{stats.available}</p>
            <p className="text-xs text-slate-500">Available</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-2xl font-bold text-amber-400">₹{(stats.totalValue / 10000000).toFixed(1)}Cr</p>
            <p className="text-xs text-slate-500">Total Value</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
            {TYPES.map(t => (
              <div key={t} className="text-center">
                <p className="text-sm font-bold" style={{ color: TYPE_COLORS[t] }}>{stats.types[t]}</p>
                <p className="text-[9px] text-slate-600 capitalize">{t}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
            <Search size={14} className="text-slate-500" />
            <input value={filter.search} onChange={e => setFilter(f => ({ ...f, search: e.target.value }))} placeholder="Search properties..." className="bg-transparent outline-none text-sm flex-1 placeholder:text-slate-600" />
          </div>
          <select value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))} className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300">
            <option value="">All Types</option>
            {TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
          </select>
          <select value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))} className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300">
            <option value="">All Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Map + List */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden" style={{ height: 500 }}>
            <MapContainer center={[12.9716, 77.5946]} zoom={11} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>' />
              <ClickHandler onMapClick={handleMapClick} />
              {properties.map(p => (
                <Marker key={p.id} position={[p.latitude, p.longitude]} icon={createIcon(p.type)} eventHandlers={{ click: () => setSelected(p) }}>
                  <Popup>
                    <div className="text-slate-900 text-xs">
                      <p className="font-bold text-sm">{p.name}</p>
                      <p className="text-slate-500">{p.address}</p>
                      <p className="mt-1">₹{(p.price / 100000).toFixed(0)}L &middot; {p.area} sqft</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* Property List */}
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {mapMode && <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-xl p-4 text-center text-sm text-emerald-400">Click on the map to drop a pin for a new property</div>}
            {properties.length === 0 && <p className="text-slate-600 text-sm text-center py-8">No properties found</p>}
            {properties.map(p => {
              const Icon = TYPE_ICONS[p.type] || MapPin
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelected(p)}
                  className={`bg-slate-900 border rounded-xl p-4 cursor-pointer transition-all hover:border-emerald-500/30 ${selected?.id === p.id ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/5' : 'border-slate-800'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: TYPE_COLORS[p.type] + '20' }}>
                        <Icon size={14} style={{ color: TYPE_COLORS[p.type] }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm text-white">{p.name}</h3>
                        <p className="text-[10px] text-slate-500">{p.address}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-medium capitalize ${p.status === 'available' ? 'bg-emerald-500/15 text-emerald-400' : p.status === 'sold' ? 'bg-red-500/15 text-red-400' : p.status === 'rented' ? 'bg-blue-500/15 text-blue-400' : 'bg-amber-500/15 text-amber-400'}`}>
                      {p.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><DollarSign size={10} />₹{(p.price / 100000).toFixed(0)}L</span>
                    <span>{p.area} sqft</span>
                    <span className="capitalize" style={{ color: TYPE_COLORS[p.type] }}>{p.type}</span>
                    <div className="ml-auto flex gap-1.5">
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(p) }} className="text-slate-600 hover:text-blue-400 transition"><Edit3 size={12} /></button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(p.id) }} className="text-slate-600 hover:text-red-400 transition"><Trash2 size={12} /></button>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </main>

      {/* Add/Edit Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[2000] flex items-center justify-center p-4" onClick={() => { setShowForm(false); setEditing(null) }}>
            <motion.form initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} onSubmit={handleSubmit}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold">{editing ? 'Edit Property' : 'Add Property'}</h2>
                <button type="button" onClick={() => { setShowForm(false); setEditing(null) }} className="text-slate-500 hover:text-white"><X size={18} /></button>
              </div>
              <div className="space-y-3">
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Property Name" className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                <input required value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Address" className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                <div className="grid grid-cols-2 gap-3">
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
                    {TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                  </select>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" step="any" required value={form.latitude} onChange={e => setForm(f => ({ ...f, latitude: +e.target.value }))} placeholder="Latitude" className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                  <input type="number" step="any" required value={form.longitude} onChange={e => setForm(f => ({ ...f, longitude: +e.target.value }))} placeholder="Longitude" className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" required value={form.area} onChange={e => setForm(f => ({ ...f, area: +e.target.value }))} placeholder="Area (sqft)" className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                  <input type="number" required value={form.price} onChange={e => setForm(f => ({ ...f, price: +e.target.value }))} placeholder="Price (₹)" className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                </div>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Notes (optional)" rows={2} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500 resize-none" />
                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 py-2.5 rounded-lg font-semibold text-sm transition">
                  {editing ? 'Update Property' : 'Add Property'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="border-t border-slate-800/60 bg-slate-950/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">Built with ⚡ by <a href="https://rishkzone.netlify.app/" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 font-medium transition">Rishikesh Kumar</a></p>
          <div className="flex items-center gap-1">
            {[
              { href: 'https://github.com/Rishk3', icon: Github, label: 'GitHub' },
              { href: 'https://www.linkedin.com/in/Rishk3', icon: Linkedin, label: 'LinkedIn' },
              { href: 'https://www.instagram.com/rishky_an/', icon: Instagram, label: 'Instagram' },
              { href: 'https://leetcode.com/u/Rishk3', icon: Code, label: 'LeetCode' },
              { href: 'https://rishkzone.netlify.app/', icon: Globe, label: 'Portfolio' },
            ].map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" title={s.label}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all duration-200">
                <s.icon size={15} />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
