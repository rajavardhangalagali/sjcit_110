const express = require('express')
const router = express.Router()
const { GoogleGenAI } = require('@google/genai')
const supabase = require('../lib/supabase')

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY_2 })

router.post('/analyze', async (req, res) => {
  try {
    const { symptoms, answers, language, scanUrl, scanType, userId } = req.body

    if (!symptoms) {
      return res.status(400).json({ error: 'Symptoms are required' })
    }

    let base64Image = null
    let mimeType = null

    // Download image and convert to base64 ONLY if scanUrl is provided
    if (scanUrl) {
      const fetch = (await import('node-fetch')).default
      const imageResponse = await fetch(scanUrl)
      const imageBuffer = Buffer.from(await imageResponse.arrayBuffer())
      base64Image = imageBuffer.toString('base64')
      mimeType = imageResponse.headers.get('content-type') || 'image/jpeg'
    }

    const answersText = Array.isArray(answers) ? answers.join('. ') : ''

    const prompt = scanUrl
      ? `You are a medical imaging AI specialist. Analyze this ${scanType || 'medical'} image.

Patient symptoms: ${symptoms}
Additional patient responses: ${answersText}

Detect any abnormalities in the scan image. Return ONLY valid JSON (no markdown, no code blocks):
{
  "findings": "detailed finding description",
  "risk_level": "LOW or MEDIUM or HIGH or CRITICAL",
  "confidence_score": 0.87,
  "region_of_concern": "specific region identified",
  "condition": "suspected condition name"
}

Important: 
- Be thorough in findings
- risk_level must be one of: LOW, MEDIUM, HIGH, CRITICAL
- confidence_score must be between 0 and 1
- If you cannot determine the condition, set risk_level to MEDIUM and explain in findings`
      : `You are a medical AI specialist. The patient has NOT provided a scan, but provided these symptoms:

Patient symptoms: ${symptoms}
Additional patient responses: ${answersText}

Analyze their condition and suggest what kind of medical scan or specialist they might need. Return ONLY valid JSON (no markdown, no code blocks):
{
  "findings": "detailed analysis of symptoms and recommended next steps",
  "risk_level": "LOW or MEDIUM or HIGH or CRITICAL",
  "confidence_score": 0.75,
  "region_of_concern": "body region suspected based on symptoms",
  "condition": "suspected condition name based on symptoms"
}

Important:
- Be clear that this is a symptom-based preliminary assessment.
- Suggest a specific scan (e.g. X-Ray, CT, MRI, etc.) to confirm.
- risk_level must be one of: LOW, MEDIUM, HIGH, CRITICAL`

    const aiContents = scanUrl && base64Image
      ? [
          { inlineData: { data: base64Image, mimeType } },
          prompt,
        ]
      : [prompt]

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: aiContents,
    })

    const responseText = response.text

    // Parse JSON
    let analysis
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*?\}/)
      analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : null
    } catch {
      analysis = null
    }

    if (!analysis) {
      analysis = {
        findings: responseText,
        risk_level: 'MEDIUM',
        confidence_score: 0.5,
        region_of_concern: 'Unable to determine',
        condition: 'Further review needed',
      }
    }

    // Ensure valid risk_level
    const validRisks = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
    if (!validRisks.includes(analysis.risk_level)) {
      analysis.risk_level = 'MEDIUM'
    }

    // Ensure confidence_score is valid
    analysis.confidence_score = Math.max(0, Math.min(1, Number(analysis.confidence_score) || 0.5))

    // Save to Supabase diagnoses table
    const { data: diagData, error: diagError } = await supabase
      .from('diagnoses')
      .insert({
        user_id: userId,
        symptoms,
        scan_url: scanUrl,
        scan_type: scanType,
        ai_findings: analysis.findings,
        risk_level: analysis.risk_level,
        confidence_score: analysis.confidence_score,
        language: language || 'en',
      })
      .select()
      .single()

    if (diagError) {
      console.error('Supabase insert error:', diagError)
    }

    // Insert anonymized heatmap data
    try {
      // Simple city detection (default Bangalore)
      await supabase.from('heatmap_data').insert({
        city: 'Bangalore',
        lat: 12.9716 + (Math.random() - 0.5) * 0.1,
        lng: 77.5946 + (Math.random() - 0.5) * 0.1,
        condition: analysis.condition,
        risk_level: analysis.risk_level,
      })
    } catch (heatErr) {
      console.error('Heatmap insert error:', heatErr)
    }

    res.json({
      diagnosisId: diagData?.id || null,
      findings: analysis.findings,
      risk_level: analysis.risk_level,
      confidence_score: analysis.confidence_score,
      condition: analysis.condition,
      region_of_concern: analysis.region_of_concern,
    })
  } catch (err) {
    console.error('Analyze route error:', err)
    if (err.message?.includes('429') || err.message?.includes('RATE_LIMIT')) {
      return res.status(429).json({ error: 'AI busy — retry in 10 seconds' })
    }
    res.status(500).json({ error: err.message || 'Analysis failed' })
  }
})

module.exports = router
