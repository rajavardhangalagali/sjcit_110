require('dotenv').config()

const express = require('express')
const cors = require('cors')

const chatRoute = require('./routes/chat')
const analyzeRoute = require('./routes/analyze')
const reportRoute = require('./routes/report')
const appointmentsRoute = require('./routes/appointments')
const heatmapRoute = require('./routes/heatmap')

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Routes
app.use('/api', chatRoute)
app.use('/api', analyzeRoute)
app.use('/api', reportRoute)
app.use('/api', appointmentsRoute)
app.use('/api', heatmapRoute)

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`🚀 ArogyaAI server running on port ${PORT}`)
})
