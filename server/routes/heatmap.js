const express = require('express')
const router = express.Router()
const supabase = require('../lib/supabase')

// Get heatmap data
router.get('/heatmap', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('heatmap_data')
      .select('lat, lng, condition, risk_level')
      .order('created_at', { ascending: false })
      .limit(500)

    if (error) throw error
    res.json({ points: data || [] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get nearby doctors via Google Maps Places API
router.get('/doctors', async (req, res) => {
  try {
    const { lat, lng, specialty } = req.query

    if (!lat || !lng) {
      return res.status(400).json({ error: 'lat and lng are required' })
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY
    if (!apiKey || apiKey === 'your_google_maps_key') {
      return res.status(503).json({ error: 'Google Maps API key not configured' })
    }

    const fetch = (await import('node-fetch')).default
    const query = specialty || 'radiologist'
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=5000&type=doctor&keyword=${query}&key=${apiKey}`

    const response = await fetch(url)
    const data = await response.json()

    if (data.status !== 'OK') {
      return res.json({ doctors: [] })
    }

    const doctors = (data.results || []).slice(0, 10).map((place) => ({
      name: place.name,
      address: place.vicinity,
      rating: place.rating || 0,
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng,
      specialty: query.charAt(0).toUpperCase() + query.slice(1),
      phone: null,
      open_now: place.opening_hours?.open_now || null,
    }))

    res.json({ doctors })
  } catch (err) {
    console.error('Doctors route error:', err)
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
