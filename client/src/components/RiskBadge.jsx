import { motion } from 'framer-motion'
import { ShieldAlert, ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react'

const riskConfig = {
  LOW: {
    color: 'risk-low',
    bg: 'bg-risk-low/20',
    border: 'border-risk-low/30',
    text: 'text-risk-low',
    icon: ShieldCheck,
    label: 'Low Risk',
  },
  MEDIUM: {
    color: 'risk-medium',
    bg: 'bg-risk-medium/20',
    border: 'border-risk-medium/30',
    text: 'text-risk-medium',
    icon: AlertTriangle,
    label: 'Medium Risk',
  },
  HIGH: {
    color: 'risk-high',
    bg: 'bg-risk-high/20',
    border: 'border-risk-high/30',
    text: 'text-risk-high',
    icon: ShieldAlert,
    label: 'High Risk',
  },
  CRITICAL: {
    color: 'risk-critical',
    bg: 'bg-risk-critical/20',
    border: 'border-risk-critical/30',
    text: 'text-risk-critical',
    icon: AlertOctagon,
    label: 'Critical Risk',
  },
}

export default function RiskBadge({ level = 'LOW', size = 'md', showLabel = true }) {
  const config = riskConfig[level] || riskConfig.LOW
  const Icon = config.icon

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs gap-1',
    md: 'px-3 py-1.5 text-sm gap-1.5',
    lg: 'px-5 py-2.5 text-base gap-2',
    xl: 'px-6 py-3 text-lg gap-3',
  }

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
    xl: 'w-6 h-6',
  }

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center font-semibold rounded-full border ${config.bg} ${config.border} ${config.text} ${sizeClasses[size]} ${
        level === 'CRITICAL' ? 'animate-pulse' : ''
      }`}
    >
      <Icon className={iconSizes[size]} />
      {showLabel && <span>{config.label}</span>}
    </motion.div>
  )
}
