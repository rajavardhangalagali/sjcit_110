import { useState, useEffect, useRef } from 'react'
import { useLocation, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import ReportCard from '../components/ReportCard'
import { Download, Loader2, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

export default function Report() {
  const location = useLocation()
  const { user } = useAuth()
  const [report, setReport] = useState('')
  const [diagnosis, setDiagnosis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const reportRef = useRef(null)

  const state = location.state
  const diagnosisId = state?.diagnosisId
  const language = state?.language || 'en'

  useEffect(() => {
    if (!diagnosisId) return

    const generateReport = async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API}/api/report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ diagnosisId, language }),
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error || 'Failed to generate report')
        }

        const data = await res.json()
        setReport(data.report_text)
        setDiagnosis(data.diagnosis)
      } catch (err) {
        toast.error(err.message)
      } finally {
        setLoading(false)
      }
    }

    generateReport()
  }, [diagnosisId, language])

  const downloadPDF = async () => {
    const element = document.getElementById('report-card')
    if (!element) {
      toast.error('Report not ready')
      return
    }

    setDownloading(true)
    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#0F1D32',
        scale: 2,
        useCORS: true,
        logging: false,
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width

      // Handle multi-page PDF
      let heightLeft = pdfHeight
      let position = 0
      const pageHeight = pdf.internal.pageSize.getHeight()

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
      heightLeft -= pageHeight

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`ArogyaAI_Report_${Date.now()}.pdf`)
      toast.success('PDF downloaded successfully!')
    } catch (err) {
      console.error('PDF generation error:', err)
      toast.error('Failed to generate PDF')
    } finally {
      setDownloading(false)
    }
  }

  if (!diagnosisId) {
    return <Navigate to="/chat" replace />
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="page-container pb-12"
    >
      <div className="max-w-4xl mx-auto pt-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="section-title flex items-center gap-3">
              <FileText className="w-8 h-8 text-electric" />
              Diagnostic Report
            </h1>
            <p className="section-subtitle mt-1">AI-generated medical report</p>
          </div>

          <button
            onClick={downloadPDF}
            disabled={loading || downloading}
            className="btn-primary flex items-center gap-2"
          >
            {downloading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating PDF...</>
            ) : (
              <><Download className="w-4 h-4" /> Download PDF</>
            )}
          </button>
        </motion.div>

        {/* Report Content */}
        {loading ? (
          <div className="glass-card p-12 text-center">
            <div className="spinner mx-auto mb-4 w-12 h-12 border-4" />
            <p className="text-white/60 text-lg">Generating your diagnostic report...</p>
            <p className="text-white/30 text-sm mt-2">This may take 10-15 seconds</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ReportCard
              ref={reportRef}
              report={report}
              diagnosis={diagnosis}
              user={user}
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
