import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, Clock, Stethoscope, Building2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const SPECIALTIES = [
  'Radiologist',
  'Pulmonologist',
  'Cardiologist',
  'Neurologist',
  'Dermatologist',
  'General Physician',
]

const TIME_SLOTS = []
for (let h = 9; h <= 17; h++) {
  TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:00`)
  if (h < 17) TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:30`)
}

export default function AppointmentModal({ isOpen, onClose, diagnosisId = null }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    doctor_name: '',
    doctor_specialty: 'General Physician',
    clinic_name: '',
    appointment_date: '',
    appointment_time: '10:00',
    notes: '',
  })

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    if (!form.doctor_name || !form.clinic_name || !form.appointment_date) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.from('appointments').insert({
        user_id: user.id,
        diagnosis_id: diagnosisId,
        doctor_name: form.doctor_name,
        doctor_specialty: form.doctor_specialty,
        clinic_name: form.clinic_name,
        appointment_date: form.appointment_date,
        appointment_time: form.appointment_time,
        status: 'pending',
      })

      if (error) throw error

      toast.success('Appointment booked successfully!')
      onClose()
      setForm({
        doctor_name: '',
        doctor_specialty: 'General Physician',
        clinic_name: '',
        appointment_date: '',
        appointment_time: '10:00',
        notes: '',
      })
    } catch (err) {
      toast.error(err.message || 'Failed to book appointment')
    } finally {
      setLoading(false)
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Book Appointment</h2>
              <button onClick={onClose} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5" /> Doctor Name *
                </label>
                <input
                  name="doctor_name"
                  value={form.doctor_name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Dr. Rajesh Kumar"
                  required
                />
              </div>

              <div>
                <label className="text-white/60 text-sm mb-1.5 block">Specialty</label>
                <select
                  name="doctor_specialty"
                  value={form.doctor_specialty}
                  onChange={handleChange}
                  className="input-field"
                >
                  {SPECIALTIES.map((s) => (
                    <option key={s} value={s} className="bg-navy-800">{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" /> Clinic / Hospital *
                </label>
                <input
                  name="clinic_name"
                  value={form.clinic_name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="City Hospital, Bangalore"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Date *
                  </label>
                  <input
                    type="date"
                    name="appointment_date"
                    value={form.appointment_date}
                    onChange={handleChange}
                    min={today}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Time
                  </label>
                  <select
                    name="appointment_time"
                    value={form.appointment_time}
                    onChange={handleChange}
                    className="input-field"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t} className="bg-navy-800">{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-white/60 text-sm mb-1.5 block">Notes (optional)</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  className="input-field resize-none h-20"
                  placeholder="Any additional notes..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><div className="spinner w-5 h-5 border-2" /> Booking...</>
                ) : (
                  <>
                    <Calendar className="w-4 h-4" /> Book Appointment
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
