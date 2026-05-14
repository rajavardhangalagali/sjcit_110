const express = require('express')
const router = express.Router()
const supabase = require('../lib/supabase')

// Create appointment
router.post('/appointments', async (req, res) => {
  try {
    const { user_id, diagnosis_id, doctor_name, doctor_specialty, clinic_name, appointment_date, appointment_time } = req.body

    const { data, error } = await supabase
      .from('appointments')
      .insert({
        user_id, diagnosis_id, doctor_name, doctor_specialty,
        clinic_name, appointment_date, appointment_time,
        status: 'pending',
      })
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create appointment' })
  }
})

// Get appointments for user
router.get('/appointments/:userId', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', req.params.userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json({ appointments: data })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Update appointment status
router.patch('/appointments/:id', async (req, res) => {
  try {
    const { status } = req.body
    const { data, error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
