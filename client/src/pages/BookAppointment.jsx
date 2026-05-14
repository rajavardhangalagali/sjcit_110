import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import {
  Calendar, Clock, Stethoscope, Building2, X, CheckCircle2,
  AlertCircle, Loader2, Plus
} from 'lucide-react'
import toast from 'react-hot-toast'

const SPECIALTIES = ['Radiologist','Pulmonologist','Cardiologist','Neurologist','Dermatologist','General Physician']
const TIME_SLOTS = []
for (let h = 9; h <= 17; h++) {
  TIME_SLOTS.push(`${h.toString().padStart(2,'0')}:00`)
  if (h < 17) TIME_SLOTS.push(`${h.toString().padStart(2,'0')}:30`)
}

const STATUS_STYLES = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  confirmed: 'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
}

export default function BookAppointment() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [diagnoses, setDiagnoses] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [showForm, setShowForm] = useState(true)
  const [form, setForm] = useState({
    doctor_name: '', doctor_specialty: 'General Physician', clinic_name: '',
    appointment_date: '', appointment_time: '10:00', diagnosis_id: '', notes: '',
  })

  useEffect(() => {
    if (!user) return
    const fetchData = async () => {
      setFetching(true)
      const [apptRes, diagRes] = await Promise.all([
        supabase.from('appointments').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('diagnoses').select('id, scan_type, created_at, risk_level').eq('user_id', user.id).order('created_at', { ascending: false }),
      ])
      if (apptRes.data) setAppointments(apptRes.data)
      if (diagRes.data) setDiagnoses(diagRes.data)
      setFetching(false)
    }
    fetchData()
  }, [user])

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.doctor_name || !form.clinic_name || !form.appointment_date) {
      toast.error('Please fill required fields'); return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.from('appointments').insert({
        user_id: user.id, diagnosis_id: form.diagnosis_id || null,
        doctor_name: form.doctor_name, doctor_specialty: form.doctor_specialty,
        clinic_name: form.clinic_name, appointment_date: form.appointment_date,
        appointment_time: form.appointment_time, status: 'pending',
      }).select()
      if (error) throw error
      toast.success('Appointment booked!')
      setAppointments(prev => [data[0], ...prev])
      setForm({ doctor_name:'', doctor_specialty:'General Physician', clinic_name:'', appointment_date:'', appointment_time:'10:00', diagnosis_id:'', notes:'' })
      setShowForm(false)
    } catch (err) { toast.error(err.message || 'Failed to book') }
    finally { setLoading(false) }
  }

  const cancelAppointment = async (id) => {
    try {
      const { error } = await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', id)
      if (error) throw error
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a))
      toast.success('Appointment cancelled')
    } catch { toast.error('Failed to cancel') }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="page-container pb-12">
      <div className="max-w-4xl mx-auto pt-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title flex items-center gap-3"><Calendar className="w-8 h-8 text-electric"/>Appointments</h1>
            <p className="section-subtitle mt-1">Book and manage doctor appointments</p>
          </div>
          <button onClick={()=>setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            {showForm ? <X className="w-4 h-4"/> : <Plus className="w-4 h-4"/>}
            {showForm ? 'Close' : 'New Booking'}
          </button>
        </div>

        {/* Booking Form */}
        {showForm && (
          <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} className="glass-card p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4">Book New Appointment</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5"><Stethoscope className="w-3.5 h-3.5"/>Doctor Name *</label>
                <input name="doctor_name" value={form.doctor_name} onChange={handleChange} className="input-field" placeholder="Dr. Rajesh Kumar" required/>
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1.5 block">Specialty</label>
                <select name="doctor_specialty" value={form.doctor_specialty} onChange={handleChange} className="input-field">
                  {SPECIALTIES.map(s=><option key={s} value={s} className="bg-navy-800">{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5"/>Clinic / Hospital *</label>
                <input name="clinic_name" value={form.clinic_name} onChange={handleChange} className="input-field" placeholder="City Hospital" required/>
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1.5 block">Linked Diagnosis</label>
                <select name="diagnosis_id" value={form.diagnosis_id} onChange={handleChange} className="input-field">
                  <option value="" className="bg-navy-800">None</option>
                  {diagnoses.map(d=><option key={d.id} value={d.id} className="bg-navy-800">{d.scan_type?.toUpperCase()} — {new Date(d.created_at).toLocaleDateString('en-IN')} ({d.risk_level})</option>)}
                </select>
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5"/>Date *</label>
                <input type="date" name="appointment_date" value={form.appointment_date} onChange={handleChange} min={today} className="input-field" required/>
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/>Time</label>
                <select name="appointment_time" value={form.appointment_time} onChange={handleChange} className="input-field">
                  {TIME_SLOTS.map(t=><option key={t} value={t} className="bg-navy-800">{t}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-white/60 text-sm mb-1.5 block">Notes (optional)</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} className="input-field resize-none h-20" placeholder="Any additional notes..."/>
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin"/>Booking...</> : <><Calendar className="w-4 h-4"/>Book Appointment</>}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Appointments List */}
        <h2 className="text-lg font-semibold mb-4">Your Appointments</h2>
        {fetching ? (
          <div className="flex items-center justify-center py-12"><div className="spinner"/></div>
        ) : appointments.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Calendar className="w-12 h-12 text-white/10 mx-auto mb-3"/>
            <p className="text-white/40">No appointments yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((a, i) => (
              <motion.div key={a.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.03}} className="glass-card p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-1">
                      <h3 className="text-white font-semibold">{a.doctor_name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[a.status]||STATUS_STYLES.pending}`}>
                        {a.status === 'pending' && <AlertCircle className="w-3 h-3 inline mr-1"/>}
                        {a.status === 'confirmed' && <CheckCircle2 className="w-3 h-3 inline mr-1"/>}
                        {a.status === 'cancelled' && <X className="w-3 h-3 inline mr-1"/>}
                        {a.status?.charAt(0).toUpperCase() + a.status?.slice(1)}
                      </span>
                    </div>
                    <p className="text-electric text-sm">{a.doctor_specialty}</p>
                    <p className="text-white/40 text-sm flex items-center gap-1 mt-1"><Building2 className="w-3 h-3"/>{a.clinic_name}</p>
                    <p className="text-white/40 text-sm flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3"/>{new Date(a.appointment_date).toLocaleDateString('en-IN')}
                      <Clock className="w-3 h-3 ml-2"/>{a.appointment_time}
                    </p>
                  </div>
                  {a.status === 'pending' && (
                    <button onClick={()=>cancelAppointment(a.id)} className="btn-danger text-xs py-1.5 px-3 flex items-center gap-1"><X className="w-3 h-3"/>Cancel</button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
