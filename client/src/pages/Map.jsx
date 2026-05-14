import { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Phone, Star, Loader2, Layers } from 'lucide-react'
import toast from 'react-hot-toast'

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN
const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY

function getMockDoctors(loc) {
  return [
    { name: 'Dr. Priya Sharma', specialty: 'Radiologist', address: 'Apollo Hospital', rating: 4.8, phone: '+91 98765 43210', lat: loc.lat+0.01, lng: loc.lng+0.005 },
    { name: 'Dr. Rajesh Kumar', specialty: 'Pulmonologist', address: 'Manipal Hospital', rating: 4.6, phone: '+91 98765 43211', lat: loc.lat-0.008, lng: loc.lng+0.012 },
    { name: 'Dr. Ananya Reddy', specialty: 'Cardiologist', address: 'Narayana Health', rating: 4.9, phone: '+91 98765 43212', lat: loc.lat+0.015, lng: loc.lng-0.01 },
    { name: 'Dr. Vikram Singh', specialty: 'Neurologist', address: 'Fortis Hospital', rating: 4.5, phone: '+91 98765 43213', lat: loc.lat-0.005, lng: loc.lng-0.015 },
    { name: 'Dr. Meera Patel', specialty: 'Dermatologist', address: 'Columbia Asia', rating: 4.7, phone: '+91 98765 43214', lat: loc.lat+0.02, lng: loc.lng+0.008 },
    { name: 'Dr. Suresh Babu', specialty: 'General Physician', address: 'Sakra Hospital', rating: 4.4, phone: '+91 98765 43215', lat: loc.lat-0.012, lng: loc.lng+0.02 },
  ]
}

function getMockHeatmap() {
  const b = { lat: 12.9716, lng: 77.5946 }
  const conds = ['Pneumonia','Fracture','TB','Skin Infection','Heart Disease']
  const risks = ['LOW','MEDIUM','HIGH','CRITICAL']
  return Array.from({length:50}, () => ({
    lat: b.lat+(Math.random()-0.5)*0.15, lng: b.lng+(Math.random()-0.5)*0.15,
    condition: conds[Math.floor(Math.random()*conds.length)],
    risk_level: risks[Math.floor(Math.random()*risks.length)],
  }))
}

export default function MapPage() {
  const location = useLocation()
  const [doctors, setDoctors] = useState([])
  const [heatmapData, setHeatmapData] = useState([])
  const [userLoc, setUserLoc] = useState(null)
  const [loadingDr, setLoadingDr] = useState(true)
  const [activeTab, setActiveTab] = useState('doctors')
  const mapRef = useRef(null)
  const heatmapRef = useRef(null)

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (p) => setUserLoc({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => { setUserLoc({ lat: 12.9716, lng: 77.5946 }); toast('Using default: Bangalore', { icon: '📍' }) }
    )
  }, [])

  useEffect(() => {
    if (!userLoc) return
    setLoadingDr(true)
    fetch(`${API}/api/doctors?lat=${userLoc.lat}&lng=${userLoc.lng}&specialty=radiologist`)
      .then(r => r.ok ? r.json() : Promise.reject()).then(d => setDoctors(d.doctors||[]))
      .catch(() => setDoctors(getMockDoctors(userLoc))).finally(() => setLoadingDr(false))
  }, [userLoc])

  useEffect(() => {
    fetch(`${API}/api/heatmap`).then(r => r.ok ? r.json() : Promise.reject())
      .then(d => setHeatmapData(d.points||[])).catch(() => setHeatmapData(getMockHeatmap()))
  }, [])

  useEffect(() => {
    if (activeTab!=='doctors' || !userLoc || !mapRef.current) return
    if (!GOOGLE_MAPS_KEY || GOOGLE_MAPS_KEY==='your_google_maps_key') return
    const load = () => {
      if (!window.google?.maps) return
      const map = new window.google.maps.Map(mapRef.current, { center: userLoc, zoom: 13, styles: [
        { elementType:'geometry', stylers:[{color:'#0A1628'}] },
        { elementType:'labels.text.stroke', stylers:[{color:'#0A1628'}] },
        { elementType:'labels.text.fill', stylers:[{color:'#746855'}] },
        { featureType:'road', elementType:'geometry', stylers:[{color:'#162A46'}] },
        { featureType:'water', elementType:'geometry', stylers:[{color:'#0F1D32'}] },
      ]})
      new window.google.maps.Marker({ position:userLoc, map, title:'You',
        icon:{ path:window.google.maps.SymbolPath.CIRCLE, scale:10, fillColor:'#2563EB', fillOpacity:1, strokeColor:'#fff', strokeWeight:2 }})
      doctors.forEach(d => {
        const m = new window.google.maps.Marker({ position:{lat:d.lat,lng:d.lng}, map, title:d.name })
        const iw = new window.google.maps.InfoWindow({ content:`<div style="color:#fff;padding:8px"><b>${d.name}</b><br/><small>${d.specialty}</small><br/><small>${d.address}</small></div>` })
        m.addListener('click', () => iw.open(map, m))
      })
    }
    if (window.google?.maps) { load(); return }
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_KEY}&libraries=places`
    s.async = true; s.onload = load; document.head.appendChild(s)
  }, [activeTab, userLoc, doctors])

  useEffect(() => {
    if (activeTab!=='heatmap' || !heatmapRef.current || !heatmapData.length) return
    if (!MAPBOX_TOKEN || MAPBOX_TOKEN==='your_mapbox_token') return
    let map
    const init = async () => {
      const mgl = (await import('mapbox-gl')).default; await import('mapbox-gl/dist/mapbox-gl.css')
      mgl.accessToken = MAPBOX_TOKEN
      map = new mgl.Map({ container:heatmapRef.current, style:'mapbox://styles/mapbox/dark-v11',
        center:[userLoc?.lng||77.5946, userLoc?.lat||12.9716], zoom:10 })
      map.on('load', () => {
        map.addSource('diagnoses', { type:'geojson', data:{ type:'FeatureCollection',
          features:heatmapData.map(p=>({type:'Feature',geometry:{type:'Point',coordinates:[p.lng,p.lat]},properties:{condition:p.condition}})) }})
        map.addLayer({ id:'heatmap', type:'heatmap', source:'diagnoses', paint:{
          'heatmap-intensity':1,'heatmap-radius':30,'heatmap-opacity':0.8,
          'heatmap-color':['interpolate',['linear'],['heatmap-density'],0,'rgba(0,0,0,0)',0.2,'#22C55E',0.5,'#EAB308',0.8,'#F97316',1,'#EF4444'] }})
        map.addControl(new mgl.NavigationControl(),'top-right')
      })
    }
    init()
    return () => map?.remove()
  }, [activeTab, heatmapData, userLoc])

  const noGK = !GOOGLE_MAPS_KEY || GOOGLE_MAPS_KEY==='your_google_maps_key'
  const noMB = !MAPBOX_TOKEN || MAPBOX_TOKEN==='your_mapbox_token'

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="page-container pb-12">
      <div className="max-w-6xl mx-auto pt-4">
        <div className="flex items-center justify-between mb-6">
          <div><h1 className="section-title">Doctor Finder & Heatmap</h1><p className="section-subtitle mt-1">Find specialists near you</p></div>
          <div className="flex bg-white/5 rounded-xl border border-white/10 p-1">
            <button onClick={()=>setActiveTab('doctors')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab==='doctors'?'bg-electric text-white':'text-white/50 hover:text-white'}`}><MapPin className="w-4 h-4"/>Doctors</button>
            <button onClick={()=>setActiveTab('heatmap')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab==='heatmap'?'bg-electric text-white':'text-white/50 hover:text-white'}`}><Layers className="w-4 h-4"/>Heatmap</button>
          </div>
        </div>
        <div className="glass-card overflow-hidden mb-6">
          {activeTab==='doctors' ? (noGK ? <div className="h-96 flex items-center justify-center bg-navy-800"><div className="text-center"><MapPin className="w-12 h-12 text-white/20 mx-auto mb-3"/><p className="text-white/40">Add VITE_GOOGLE_MAPS_KEY to .env</p></div></div> : <div ref={mapRef} className="h-96 w-full"/>) : (noMB ? <div className="h-96 flex items-center justify-center bg-navy-800"><div className="text-center"><Layers className="w-12 h-12 text-white/20 mx-auto mb-3"/><p className="text-white/40">Add VITE_MAPBOX_TOKEN to .env</p></div></div> : <div className="relative"><div ref={heatmapRef} className="h-96 w-full"/><div className="absolute bottom-4 left-4 glass-card p-3 text-xs"><p className="text-white/60 font-medium mb-2">Disease Activity</p><div className="w-16 h-2 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"/><div className="flex justify-between mt-1"><span className="text-white/40">Low</span><span className="text-white/40">High</span></div></div></div>)}
        </div>
        {activeTab==='doctors' && <div><h2 className="text-lg font-semibold mb-4">Nearby Specialists</h2>
          {loadingDr ? <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-electric mr-2"/><span className="text-white/50">Finding doctors...</span></div>
          : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{doctors.map((d,i)=>(
            <motion.div key={i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}} className="glass-card-hover p-4">
              <div className="flex items-start justify-between"><div><h3 className="text-white font-semibold">{d.name}</h3><p className="text-electric text-sm">{d.specialty}</p><p className="text-white/40 text-sm mt-1 flex items-center gap-1"><MapPin className="w-3 h-3"/>{d.address}</p>{d.phone&&<p className="text-white/40 text-sm flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3"/>{d.phone}</p>}</div>
              <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-1 rounded-lg"><Star className="w-3 h-3 text-yellow-500"/><span className="text-yellow-500 text-sm font-medium">{d.rating}</span></div></div>
            </motion.div>))}</div>}</div>}
      </div>
    </motion.div>
  )
}
