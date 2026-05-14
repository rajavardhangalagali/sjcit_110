import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import RiskBadge from '../components/RiskBadge'
import { FileText, MapPin, AlertCircle, Target, Brain, ArrowRight } from 'lucide-react'

export default function Result() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state

  if (!state?.diagnosis) {
    return <Navigate to="/chat" replace />
  }

  const { diagnosis, scanUrl, scanType, symptoms, language } = state
  const { findings, risk_level, confidence_score, condition, diagnosisId, region_of_concern } = diagnosis

  const confidencePercent = ((confidence_score || 0) * 100).toFixed(0)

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
          className="text-center mb-8"
        >
          <h1 className="section-title">Diagnosis Result</h1>
          <p className="section-subtitle">AI analysis of your {scanType?.toUpperCase()} scan</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scan Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card overflow-hidden"
          >
            <div className="aspect-square bg-black/30 flex items-center justify-center">
              {scanUrl ? (
                <img
                  src={scanUrl}
                  alt="Medical Scan"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-white/20 text-center p-8">
                  <Brain className="w-16 h-16 mx-auto mb-3" />
                  <p>Scan image</p>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-white/10">
              <p className="text-white/40 text-sm">Scan Type: <span className="text-white font-medium">{scanType?.toUpperCase()}</span></p>
            </div>
          </motion.div>

          {/* Results */}
          <div className="space-y-4">
            {/* Risk Level */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h3 className="text-white/40 text-sm font-medium mb-3">Risk Assessment</h3>
              <div className="flex items-center justify-between mb-4">
                <RiskBadge level={risk_level} size="xl" />
              </div>

              {/* Confidence Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white/50 text-sm">Confidence Score</span>
                  <span className="text-electric font-bold">{confidencePercent}%</span>
                </div>
                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-electric to-electric-glow rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${confidencePercent}%` }}
                    transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
                  />
                </div>
              </div>
            </motion.div>

            {/* Condition */}
            {condition && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-card p-6"
              >
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-electric" />
                  <h3 className="text-white/40 text-sm font-medium">Detected Condition</h3>
                </div>
                <p className="text-white text-lg font-semibold">{condition}</p>
              </motion.div>
            )}

            {/* Region of Concern */}
            {region_of_concern && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 }}
                className="glass-card p-6"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-risk-high" />
                  <h3 className="text-white/40 text-sm font-medium">Region of Concern</h3>
                </div>
                <p className="text-white font-medium">{region_of_concern}</p>
              </motion.div>
            )}

            {/* Findings */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-6"
            >
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-4 h-4 text-electric" />
                <h3 className="text-white/40 text-sm font-medium">AI Findings</h3>
              </div>
              <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">
                {findings || 'No findings available.'}
              </p>
            </motion.div>
          </div>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 mt-8"
        >
          <button
            onClick={() => navigate('/report', {
              state: { diagnosisId, language, scanUrl, scanType, symptoms }
            })}
            className="btn-primary flex-1 flex items-center justify-center gap-2 py-4 text-lg"
          >
            <FileText className="w-5 h-5" />
            Generate Full Report
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate('/map', { state: { condition } })}
            className="btn-secondary flex-1 flex items-center justify-center gap-2 py-4 text-lg"
          >
            <MapPin className="w-5 h-5" />
            Find Nearest Doctor
          </button>
        </motion.div>

        {/* Disclaimer */}
        <p className="text-white/20 text-xs text-center mt-6 italic">
          This result is AI-generated. Please consult a licensed medical professional for clinical decisions.
        </p>
      </div>
    </motion.div>
  )
}
