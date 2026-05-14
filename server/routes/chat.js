const express = require('express')
const router = express.Router()
const { GoogleGenAI } = require('@google/genai')

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY_1 })

router.post('/chat', async (req, res) => {
  try {
    const { symptoms, language } = req.body

    if (!symptoms) {
      return res.status(400).json({ error: 'Symptoms are required' })
    }

    const langMap = { en: 'English', kn: 'Kannada', hi: 'Hindi', ta: 'Tamil' }
    const langName = langMap[language] || 'English'

    const prompt = `You are a medical AI assistant. The patient has described these symptoms: "${symptoms}".
Ask 3 smart follow-up questions to clarify the condition and help with diagnosis.
Ask in ${langName}. 
Return ONLY a valid JSON array of 3 questions, no other text.
Example format: ["question1", "question2", "question3"]`

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    })
    const responseText = response.text

    // Parse JSON from response
    let questions
    try {
      // Try to extract JSON array from the response
      const jsonMatch = responseText.match(/\[[\s\S]*?\]/)
      questions = jsonMatch ? JSON.parse(jsonMatch[0]) : [responseText]
    } catch {
      // Fallback: split by numbered list
      questions = responseText
        .split(/\d+[\.\)]\s*/)
        .filter(q => q.trim())
        .slice(0, 3)
        .map(q => q.trim())
    }

    res.json({ questions })
  } catch (err) {
    console.error('Chat route error:', err)
    if (err.message?.includes('429') || err.message?.includes('RATE_LIMIT')) {
      return res.status(429).json({ error: 'AI busy — retry in 10 seconds' })
    }
    res.status(500).json({ error: err.message || 'Failed to generate questions' })
  }
})

module.exports = router
