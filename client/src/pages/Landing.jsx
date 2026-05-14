import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import {
  Mic, Brain, ShieldAlert, FileText, MapPin, Clock,
  ChevronRight, Sparkles, Activity, Zap
} from 'lucide-react'

const stats = [
  { label: 'Analysis Time', value: 10, suffix: 's', icon: Zap },
  { label: 'Accuracy', value: 87, suffix: '%', icon: Activity },
  { label: 'Languages', value: 4, suffix: '', icon: Sparkles },
]

const features = [
  {
    icon: Mic,
    title: 'Voice Input',
    desc: 'Speak symptoms in Kannada, Hindi, Tamil, or English',
    color: 'from-violet-500 to-purple-600',
  },
  {
    icon: Brain,
    title: 'AI Imaging',
    desc: 'Gemini Vision analyzes X-rays, CT, MRI, & skin photos',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: ShieldAlert,
    title: 'Risk Level',
    desc: 'Clear LOW, MEDIUM, HIGH, CRITICAL classification',
    color: 'from-orange-500 to-red-500',
  },
  {
    icon: FileText,
    title: 'Instant Report',
    desc: 'Full diagnostic report generated in your language',
    color: 'from-emerald-500 to-green-500',
  },
  {
    icon: MapPin,
    title: 'Doctor Finder',
    desc: 'Find the nearest specialist with ratings on map',
    color: 'from-pink-500 to-rose-500',
  },
  {
    icon: Clock,
    title: 'Health History',
    desc: 'Track all past diagnoses in your personal dashboard',
    color: 'from-amber-500 to-yellow-500',
  },
]

function AnimatedCounter({ target, suffix, duration = 2000 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true
          let start = 0
          const increment = target / (duration / 16)
          const timer = setInterval(() => {
            start += increment
            if (start >= target) {
              setCount(target)
              clearInterval(timer)
            } else {
              setCount(Math.floor(start))
            }
          }, 16)
        }
      },
      { threshold: 0.5 }
    )

    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target, duration])

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleCTA = () => {
    navigate(user ? '/chat' : '/login')
  }

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center hero-gradient">
        {/* Floating Orbs */}
        <div className="floating-orb w-96 h-96 bg-electric top-10 -left-48" />
        <div className="floating-orb w-72 h-72 bg-purple-500 bottom-20 -right-36" style={{ animationDelay: '2s' }} />
        <div className="floating-orb w-48 h-48 bg-cyan-500 top-1/2 left-1/3" style={{ animationDelay: '4s' }} />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center pt-24 pb-16">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-electric/10 border border-electric/20 text-electric text-sm font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            AI for Social Good — Healthcare Diagnostics
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 leading-tight text-balance"
          >
            Upload any scan.{' '}
            <span className="gradient-text">AI detects instantly.</span>{' '}
            Report in seconds.
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 text-balance"
          >
            India has 1 radiologist per 1,00,000 people. Scan turnaround times have doubled.
            ArogyaAI bridges that gap — putting AI-powered radiology in every clinic.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={handleCTA}
              className="group relative px-8 py-4 bg-electric text-white font-bold text-lg rounded-2xl transition-all duration-300 hover:shadow-2xl hover:shadow-electric/30 active:scale-95 animate-glow"
            >
              <span className="flex items-center gap-2">
                Start Free Diagnosis
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-secondary px-8 py-4 text-lg"
            >
              Learn More
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex items-center justify-center gap-8 sm:gap-16 mt-16"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold gradient-text">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <p className="text-white/40 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Everything You Need, <span className="gradient-text">In One Platform</span>
          </h2>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            From symptom to diagnosis. From confusion to clarity. From waiting to knowing.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card-hover p-6 group cursor-default"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Problem Statement Section */}
      <section className="py-24 px-4 sm:px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8 sm:p-12 text-center"
        >
          <h2 className="text-2xl sm:text-3xl font-bold mb-6">The Problem We're Solving</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { stat: '1:1L', label: 'Doctor-to-patient ratio in India' },
              { stat: '2x', label: 'Scan turnaround time increase' },
              { stat: '10%', label: 'Fractures missed initially' },
              { stat: '83%', label: 'Diagnostics unorganized' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-2xl sm:text-3xl font-bold gradient-text mb-2">{item.stat}</p>
                <p className="text-white/40 text-xs sm:text-sm">{item.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Activity className="w-5 h-5 text-electric" />
          <span className="font-bold">ArogyaAI</span>
        </div>
        <p className="text-white/30 text-sm">
          Built for Everyone — AI for Social Good • Healthcare Diagnostics Hackathon
        </p>
        <p className="text-white/20 text-xs mt-2">
          © {new Date().getFullYear()} ArogyaAI. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
