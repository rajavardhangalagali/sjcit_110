const express = require('express')
const router = express.Router()
const { GoogleGenAI } = require('@google/genai')
const supabase = require('../lib/supabase')

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY_3 })

router.post('/report', async (req, res) => {
  try {
    const { diagnosisId, language } = req.body

    if (!diagnosisId) {
      return res.status(400).json({ error: 'Diagnosis ID is required' })
    }

    // Fetch diagnosis from Supabase
    const { data: diagnosis, error: fetchErr } = await supabase
      .from('diagnoses')
      .select('*')
      .eq('id', diagnosisId)
      .single()

    if (fetchErr || !diagnosis) {
      return res.status(404).json({ error: 'Diagnosis not found' })
    }

    const langMap = { en: 'English', kn: 'Kannada', hi: 'Hindi', ta: 'Tamil' }
    const langName = langMap[language] || 'English'

    const prompt = `You are a senior radiologist. Write a complete diagnostic report for this patient.

Findings: ${diagnosis.ai_findings}
Risk Level: ${diagnosis.risk_level}
Scan Type: ${diagnosis.scan_type}
Symptoms: ${diagnosis.symptoms}
Confidence Score: ${diagnosis.confidence_score}

Write the full report in ${langName}.
Format with these sections:
1. Patient Summary
2. Imaging Findings
3. Region of Concern
4. Differential Diagnosis
5. Clinical Impression
6. Recommendations

Also include a brief "FOR DOCTOR" summary at the end with:
- Condition
- Risk Level
- Key Finding (one line)
- Action Required

End with this disclaimer: "This report is AI-generated and is intended to assist qualified radiologists. Validate all findings with a licensed medical professional before clinical action."`

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    })
    const reportText = response.text

    // Update diagnosis with report
    await supabase
      .from('diagnoses')
      .update({ report_text: reportText })
      .eq('id', diagnosisId)

    res.json({
      report_text: reportText,
      diagnosis,
    })
  } catch (err) {
    console.error('Report route error:', err)
    if (err.message?.includes('429') || err.message?.includes('RATE_LIMIT')) {
      return res.status(429).json({ error: 'AI busy — retry in 10 seconds' })
    }
    res.status(500).json({ error: err.message || 'Report generation failed' })
  }
})

module.exports = router
