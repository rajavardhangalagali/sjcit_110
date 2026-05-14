import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import VoiceInput from '../components/VoiceInput'
import ImageUploader from '../components/ImageUploader'
import {
  Send, Bot, User, ChevronRight, Loader2,
  Languages, Stethoscope, Upload, CheckCircle2
} from 'lucide-react'
import toast from 'react-hot-toast'

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'kn', label: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ta', label: 'தமிழ்', flag: '🇮🇳' },
]

const SCAN_TYPES = [
  { value: 'xray', label: 'X-Ray' },
  { value: 'ct', label: 'CT Scan' },
  { value: 'mri', label: 'MRI' },
  { value: 'skin', label: 'Skin Photo' },
  { value: 'report', label: 'Medical Report' },
]

const STEPS = [
  { id: 1, label: 'Symptoms', icon: Stethoscope },
  { id: 2, label: 'Follow-up', icon: Bot },
  { id: 3, label: 'Upload Scan', icon: Upload },
]

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

export default function Chat() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [language, setLanguage] = useState('en')
  const [symptoms, setSymptoms] = useState('')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState([])
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [currentQIndex, setCurrentQIndex] = useState(0)
  const [scanUrl, setScanUrl] = useState('')
  const [scanType, setScanType] = useState('xray')
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hello! I\'m your ArogyaAI assistant. Please describe your symptoms in detail — you can type or use voice input in your preferred language.' }
  ])

  // Step 1 → Step 2: Send symptoms to get follow-up questions
  const handleSymptomsSubmit = async () => {
    if (!symptoms.trim()) {
      toast.error('Please describe your symptoms')
      return
    }

    setMessages(prev => [...prev, { role: 'user', text: symptoms }])
    setLoading(true)

    try {
      const res = await fetch(`${API}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms, language }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to get follow-up questions')
      }

      const data = await res.json()
      const qs = data.questions || []

      setQuestions(qs)
      setMessages(prev => [
        ...prev,
        { role: 'ai', text: 'Thank you. I have a few follow-up questions to better understand your condition:' },
        { role: 'ai', text: qs[0] || 'Could you provide more details about when these symptoms started?' }
      ])
      setStep(2)
      setCurrentQIndex(0)
    } catch (err) {
      toast.error(err.message)
      setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I encountered an error. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Answer follow-up questions one at a time
  const handleAnswerSubmit = () => {
    if (!currentAnswer.trim()) return

    const newAnswers = [...answers, currentAnswer]
    setAnswers(newAnswers)
    setMessages(prev => [...prev, { role: 'user', text: currentAnswer }])
    setCurrentAnswer('')

    const nextIndex = currentQIndex + 1
    if (nextIndex < questions.length) {
      setCurrentQIndex(nextIndex)
      setMessages(prev => [...prev, { role: 'ai', text: questions[nextIndex] }])
    } else {
      setMessages(prev => [...prev, { role: 'ai', text: 'Thank you for the information! Now please upload your medical scan for AI analysis.' }])
      setStep(3)
    }
  }

  // Step 3: Handle image upload + analyze
  const handleUploadComplete = ({ signedUrl }) => {
    setScanUrl(signedUrl)
    setMessages(prev => [...prev, { role: 'ai', text: '✅ Scan uploaded successfully! Select the scan type and click "Analyze" to begin AI diagnosis.' }])
  }

  const handleAnalyze = async () => {
    setAnalyzing(true)
    setMessages(prev => [...prev, { role: 'ai', text: '🔬 Analyzing your scan with AI... This may take a few seconds.' }])

    try {
      const res = await fetch(`${API}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms,
          answers,
          language,
          scanUrl,
          scanType,
          userId: user?.id,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Analysis failed')
      }

      const data = await res.json()

      toast.success('Analysis complete!')
      navigate('/result', {
        state: {
          diagnosis: data,
          scanUrl,
          scanType,
          symptoms,
          language,
        },
      })
    } catch (err) {
      toast.error(err.message)
      setMessages(prev => [...prev, { role: 'ai', text: `❌ Error: ${err.message}. Please try again.` }])
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="page-container pb-8"
    >
      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2 sm:gap-4 mb-8 pt-4">
        {STEPS.map((s, i) => {
          const Icon = s.icon
          const isActive = step === s.id
          const isComplete = step > s.id

          return (
            <div key={s.id} className="flex items-center gap-2 sm:gap-4">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-300 ${
                isActive ? 'bg-electric/20 border border-electric/30 text-electric' :
                isComplete ? 'bg-risk-low/20 border border-risk-low/30 text-risk-low' :
                'bg-white/5 border border-white/10 text-white/30'
              }`}>
                {isComplete ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                <span className="text-sm font-medium hidden sm:inline">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight className={`w-4 h-4 ${step > s.id ? 'text-risk-low' : 'text-white/20'}`} />
              )}
            </div>
          )
        })}
      </div>

      <div className="max-w-3xl mx-auto grid grid-cols-1 gap-6">
        {/* Chat Messages */}
        <div className="glass-card p-4 sm:p-6 max-h-[50vh] overflow-y-auto space-y-3">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'ai' && (
                <div className="w-8 h-8 rounded-lg bg-electric/20 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-electric" />
                </div>
              )}
              <div className={msg.role === 'ai' ? 'chat-bubble-ai' : 'chat-bubble-user'}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-white/60" />
                </div>
              )}
            </motion.div>
          ))}

          {(loading || analyzing) && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-lg bg-electric/20 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-electric" />
              </div>
              <div className="chat-bubble-ai flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-electric" />
                <span className="text-sm text-white/50">
                  {analyzing ? 'Analyzing scan...' : 'Thinking...'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card p-4 sm:p-6 space-y-4"
            >
              {/* Language Selector */}
              <div className="flex items-center gap-3">
                <Languages className="w-4 h-4 text-white/40" />
                <div className="flex gap-2">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => setLanguage(lang.code)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        language === lang.code
                          ? 'bg-electric/20 text-electric border border-electric/30'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {lang.flag} {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptom Textarea + Voice */}
              <div className="flex gap-3">
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="input-field resize-none h-28 flex-1"
                  placeholder="Describe your symptoms in detail... (e.g., chest pain for 3 days, difficulty breathing at night)"
                />
                <div className="flex flex-col gap-2">
                  <VoiceInput
                    language={language}
                    onTranscript={(text) => setSymptoms(text)}
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                onClick={handleSymptomsSubmit}
                disabled={loading || !symptoms.trim()}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {loading ? 'Processing...' : 'Submit Symptoms'}
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card p-4 sm:p-6"
            >
              <div className="flex gap-3">
                <input
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAnswerSubmit()}
                  className="input-field flex-1"
                  placeholder="Type your answer..."
                />
                <VoiceInput
                  language={language}
                  onTranscript={(text) => setCurrentAnswer(text)}
                />
                <button
                  onClick={handleAnswerSubmit}
                  disabled={!currentAnswer.trim()}
                  className="btn-primary px-4"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-white/30 text-xs mt-2">
                Question {currentQIndex + 1} of {questions.length}
              </p>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card p-4 sm:p-6 space-y-4"
            >
              <ImageUploader onUploadComplete={handleUploadComplete} disabled={analyzing} />

              {/* Scan Type Selector */}
              <div>
                <label className="text-white/60 text-sm mb-2 block">Scan Type</label>
                <div className="flex gap-2 flex-wrap">
                  {SCAN_TYPES.map((st) => (
                    <button
                      key={st.value}
                      onClick={() => setScanType(st.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        scanType === st.value
                          ? 'bg-electric/20 text-electric border border-electric/30'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={(!scanUrl && false) || analyzing} // Removed strict check for scanUrl
                className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 mb-3"
              >
                {analyzing ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing Scan...</>
                ) : (
                  <><Stethoscope className="w-5 h-5" /> Analyze Scan with AI</>
                )}
              </button>
              
              {!scanUrl && (
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="btn-secondary w-full flex items-center justify-center gap-2 py-3.5"
                >
                  {analyzing ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Thinking...</>
                  ) : (
                    <><Bot className="w-5 h-5" /> I don't have a scan — Get AI Suggestion</>
                  )}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
