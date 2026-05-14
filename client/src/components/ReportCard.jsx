import { forwardRef } from 'react'
import RiskBadge from './RiskBadge'
import { FileText, User, Calendar, Scan, AlertTriangle } from 'lucide-react'

const ReportCard = forwardRef(function ReportCard({ report, diagnosis, user }, ref) {
  const sections = parseReport(report)

  return (
    <div ref={ref} id="report-card" className="bg-navy-800 rounded-2xl border border-white/10 overflow-hidden max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-electric/20 to-blue-600/20 border-b border-white/10 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-electric rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">ArogyaAI Diagnostic Report</h2>
            <p className="text-white/50 text-sm">AI-Generated Medical Report</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <InfoItem icon={User} label="Patient" value={user?.email?.split('@')[0] || 'Patient'} />
          <InfoItem icon={Calendar} label="Date" value={new Date(diagnosis?.created_at || Date.now()).toLocaleDateString('en-IN')} />
          <InfoItem icon={Scan} label="Scan Type" value={diagnosis?.scan_type?.toUpperCase() || 'N/A'} />
          <div className="flex flex-col gap-1">
            <span className="text-white/40 text-xs">Risk Level</span>
            <RiskBadge level={diagnosis?.risk_level || 'LOW'} size="sm" />
          </div>
        </div>
      </div>

      {/* Report Body */}
      <div className="p-6 space-y-6">
        {/* Confidence Score */}
        {diagnosis?.confidence_score && (
          <div>
            <p className="text-white/60 text-sm mb-2">Confidence Score</p>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-electric rounded-full transition-all duration-1000"
                  style={{ width: `${(diagnosis.confidence_score * 100).toFixed(0)}%` }}
                />
              </div>
              <span className="text-electric font-bold text-sm">
                {(diagnosis.confidence_score * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        )}

        {/* Report Sections */}
        {sections.map((section, i) => (
          <div key={i} className="space-y-2">
            <h3 className="text-white font-semibold text-base flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-electric rounded-full" />
              {section.title}
            </h3>
            <p className="text-white/70 text-sm leading-relaxed pl-4 whitespace-pre-wrap">
              {section.content}
            </p>
          </div>
        ))}

        {/* Raw report fallback if parsing fails */}
        {sections.length === 0 && report && (
          <div className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap">
            {report}
          </div>
        )}

        {/* Doctor Summary */}
        <div className="bg-electric/10 border border-electric/20 rounded-xl p-4 mt-6">
          <h3 className="text-electric font-semibold text-sm mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            FOR DOCTOR — Quick Summary
          </h3>
          <div className="text-white/70 text-sm space-y-1">
            <p><span className="text-white/40">Condition:</span> {diagnosis?.ai_findings?.substring(0, 100) || 'See findings above'}</p>
            <p><span className="text-white/40">Risk:</span> {diagnosis?.risk_level || 'N/A'}</p>
            <p><span className="text-white/40">Action Required:</span> Clinical validation recommended</p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="border-t border-white/10 pt-4 mt-6">
          <p className="text-white/30 text-xs leading-relaxed italic">
            Disclaimer: This report is AI-generated and is intended to assist qualified radiologists.
            Validate all findings with a licensed medical professional before clinical action.
            ArogyaAI is a decision support tool, not a replacement for professional medical advice.
          </p>
        </div>
      </div>
    </div>
  )
})

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-white/40 text-xs flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {label}
      </span>
      <span className="text-white text-sm font-medium truncate">{value}</span>
    </div>
  )
}

function parseReport(reportText) {
  if (!reportText) return []

  const sections = []
  const lines = reportText.split('\n')
  let currentTitle = ''
  let currentContent = ''

  for (const line of lines) {
    const trimmed = line.trim()
    // Detect section headers (numbered or all caps or with colon)
    const headerMatch = trimmed.match(/^(\d+\.\s*)?([A-Z][A-Za-z\s]+):?\s*$/) ||
                         trimmed.match(/^#{1,3}\s+(.+)$/) ||
                         trimmed.match(/^(\d+\.\s+)(.+)/)

    if (headerMatch && trimmed.length < 60) {
      if (currentTitle) {
        sections.push({ title: currentTitle, content: currentContent.trim() })
      }
      currentTitle = trimmed.replace(/^#+\s*/, '').replace(/^[\d]+\.\s*/, '').replace(/:$/, '')
      currentContent = ''
    } else {
      currentContent += trimmed + '\n'
    }
  }

  if (currentTitle) {
    sections.push({ title: currentTitle, content: currentContent.trim() })
  }

  return sections
}

export default ReportCard
