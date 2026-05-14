import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import RiskBadge from '../components/RiskBadge'
import AppointmentModal from '../components/AppointmentModal'
import { Search, Filter, Calendar, Download, ChevronDown, ChevronUp, FileText, Stethoscope, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const RISK_FILTERS = ['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

export default function History() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [diagnoses, setDiagnoses] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [bookingDiagId, setBookingDiagId] = useState(null)
  const [showBooking, setShowBooking] = useState(false)

  useEffect(() => {
    if (!user) return
    const fetchDiagnoses = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('diagnoses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) { toast.error('Failed to load history'); console.error(error) }
      else setDiagnoses(data || [])
      setLoading(false)
    }
    fetchDiagnoses()
  }, [user])

  const filtered = diagnoses.filter(d => {
    if (filter !== 'ALL' && d.risk_level !== filter) return false
    if (search) {
      const s = search.toLowerCase()
      return (d.ai_findings?.toLowerCase().includes(s) || d.scan_type?.toLowerCase().includes(s) ||
        new Date(d.created_at).toLocaleDateString().includes(s))
    }
    return true
  })

  const downloadPDF = async (diagId) => {
    const el = document.getElementById(`diag-${diagId}`)
    if (!el) return
    try {
      const canvas = await html2canvas(el, { backgroundColor:'#0F1D32', scale:2 })
      const img = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p','mm','a4')
      const w = pdf.internal.pageSize.getWidth()
      pdf.addImage(img,'PNG',0,0,w,(canvas.height*w)/canvas.width)
      pdf.save(`ArogyaAI_Diagnosis_${diagId.slice(0,8)}.pdf`)
      toast.success('PDF downloaded!')
    } catch { toast.error('PDF generation failed') }
  }

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="page-container pb-12">
      <div className="max-w-4xl mx-auto pt-4">
        <div className="mb-8">
          <h1 className="section-title flex items-center gap-3"><Clock className="w-8 h-8 text-electric"/>Diagnosis History</h1>
          <p className="section-subtitle mt-1">Your complete health record</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} className="input-field pl-10" placeholder="Search by condition, date..."/>
          </div>
          <div className="flex gap-2 flex-wrap">
            {RISK_FILTERS.map(f => (
              <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${filter===f?'bg-electric/20 text-electric border border-electric/30':'bg-white/5 text-white/40 border border-white/10 hover:bg-white/10'}`}>
                {f === 'ALL' ? <><Filter className="w-3 h-3 inline mr-1"/>All</> : f}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-16"><div className="spinner mx-auto"/></div>
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Stethoscope className="w-16 h-16 text-white/10 mx-auto mb-4"/>
            <h3 className="text-white/60 text-lg font-medium mb-2">{diagnoses.length===0?'No diagnoses yet':'No matching results'}</h3>
            <p className="text-white/30 text-sm">{diagnoses.length===0?'Start your first scan to build your health history.':'Try adjusting your filters.'}</p>
            {diagnoses.length===0 && <button onClick={()=>navigate('/chat')} className="btn-primary mt-4">Start Diagnosis</button>}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((d, i) => (
              <motion.div key={d.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.03}} id={`diag-${d.id}`} className="glass-card overflow-hidden">
                <div className="p-4 sm:p-5 cursor-pointer hover:bg-white/5 transition-colors" onClick={()=>setExpanded(expanded===d.id?null:d.id)}>
                  <div className="flex items-center gap-4">
                    {d.scan_url && <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 flex-shrink-0 bg-black/30"><img src={d.scan_url} alt="Scan" className="w-full h-full object-cover"/></div>}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-white font-medium">{d.scan_type?.toUpperCase() || 'Scan'}</span>
                        <RiskBadge level={d.risk_level} size="sm"/>
                        {d.confidence_score && <span className="text-white/40 text-xs">{(d.confidence_score*100).toFixed(0)}% confidence</span>}
                      </div>
                      <p className="text-white/40 text-sm mt-1 truncate">{d.ai_findings?.substring(0,100)||'No findings'}</p>
                      <p className="text-white/30 text-xs mt-1 flex items-center gap-1"><Calendar className="w-3 h-3"/>{new Date(d.created_at).toLocaleString('en-IN')}</p>
                    </div>
                    {expanded===d.id ? <ChevronUp className="w-5 h-5 text-white/30"/> : <ChevronDown className="w-5 h-5 text-white/30"/>}
                  </div>
                </div>
                <AnimatePresence>
                  {expanded===d.id && (
                    <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden">
                      <div className="px-4 sm:px-5 pb-5 border-t border-white/5 pt-4 space-y-3">
                        <div><h4 className="text-white/50 text-xs font-medium mb-1">Symptoms</h4><p className="text-white/70 text-sm">{d.symptoms||'Not recorded'}</p></div>
                        <div><h4 className="text-white/50 text-xs font-medium mb-1">AI Findings</h4><p className="text-white/70 text-sm whitespace-pre-wrap">{d.ai_findings||'No findings'}</p></div>
                        {d.report_text && <div><h4 className="text-white/50 text-xs font-medium mb-1">Report</h4><p className="text-white/70 text-sm whitespace-pre-wrap line-clamp-6">{d.report_text}</p></div>}
                        <div className="flex gap-2 pt-2">
                          <button onClick={(e)=>{e.stopPropagation();downloadPDF(d.id)}} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1.5"><Download className="w-3.5 h-3.5"/>Download PDF</button>
                          <button onClick={(e)=>{e.stopPropagation();navigate('/report',{state:{diagnosisId:d.id,language:d.language||'en'}})}} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1.5"><FileText className="w-3.5 h-3.5"/>View Report</button>
                          <button onClick={(e)=>{e.stopPropagation();setBookingDiagId(d.id);setShowBooking(true)}} className="btn-primary text-sm py-2 px-3 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5"/>Book Follow-up</button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <AppointmentModal isOpen={showBooking} onClose={()=>setShowBooking(false)} diagnosisId={bookingDiagId}/>
    </motion.div>
  )
}
