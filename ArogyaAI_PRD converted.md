

ArogyaAI
AI-Powered Medical Imaging Diagnostic System
Product Requirements Document (PRD)

## Field Details
## Version 1.0
Domain Artificial Intelligence for Social Good
Sub-Theme AI-Powered Healthcare Diagnostics
Problem Statement #1 — AI-Based Medical Imaging (X-ray, CT, MRI Analysis)
Tech Stack React.js + Node.js + Gemini API + Firebase + Google Maps
## Team Size 4 Members
## Hackathon Duration 24 Hours



## 1. Executive Summary

ArogyaAI is an AI-powered medical imaging diagnostic web platform that analyzes X-rays, CT
scans, and MRI images to detect abnormalities instantly. It assists radiologists and doctors by
reducing diagnostic errors, generating automated reports, and improving speed — turning days
of waiting into seconds.

India currently has only 1 radiologist per 1,00,000 people — far below global standards. Scan
turnaround times have doubled in recent years. Diseases progress while patients wait. ArogyaAI
solves this by putting AI-powered radiology inside every clinic and hospital.

"Upload any scan. AI detects instantly. Report generated in seconds."



## 2. Problem Statement

## 2.1 Real World Problem
## Problem Impact Data
Radiologist Shortage Scans wait days for reading 1 radiologist per 1,00,000 people in India
Diagnostic Delay Disease progresses untreated Turnaround times doubled in 2 years
Human Error Wrong or missed diagnosis Up to 10% of fractures missed initially
Unequal Access Small clinics have no specialist 83% of diagnostics are unorganised
Rising Demand Gap between supply and need
widens
India has 21.2 crore diabetics needing
monitoring

## 2.2 Hackathon Problem Statement
Develop an AI-driven diagnostic system that can analyze medical images such as X-rays, CT
Scans and MRI scans to accurately detect abnormalities (e.g., tumors, fractures, infections) at
an early stage, assisting radiologists in reducing diagnostic errors and improving speed.

## 2.3 Problem Statement Breakdown
## What It Says What We Build
AI-driven diagnostic system Gemini Vision API analyzes every uploaded scan
Analyze medical images Supports X-ray, CT scan, MRI, skin photos
Detect abnormalities accurately AI detects tumor, fracture, infection with confidence score
Early stage detection Catches subtle patterns invisible to tired human eye
Assisting radiologists Generates report for radiologist to validate in seconds
Reducing diagnostic errors AI second opinion reduces human error rate
Improving speed Instant report vs days of waiting



## 3. Solution Overview

3.1 What ArogyaAI Does
ArogyaAI is a web-based AI diagnostic assistant with two core layers:

- Chatbot Layer — AI agent collects patient symptoms and history through natural
conversation in any language
- Imaging Layer — AI analyzes uploaded medical scans, detects abnormalities, and
generates full diagnostic report

## 3.2 Core User Flow
## Step User Action System Action
1 Opens ArogyaAI website Landing page loads — clean, fast UI
2 Speaks or types symptoms Web Speech API captures voice — Gemini Agent activates
3 Answers follow-up questions Gemini Key 1 generates smart dynamic questions
4 Uploads X-ray / CT / MRI /
photo
File uploaded securely to backend
5 Waits for analysis Gemini Vision Key 2 analyzes scan — detects abnormality
6 Views diagnosis result Risk level shown — LOW / MEDIUM / HIGH / CRITICAL
7 Reads generated report Gemini Key 3 generates full report in user's language
8 Finds nearest doctor Google Maps shows nearest relevant specialist
9 Views disease heatmap Mapbox renders live outbreak map of city
10 Receives follow-up Firebase schedules 24hr check-in automatically



## 4. Features & Requirements

4.1 Core Features (Must Have)
## Feature Description Priority
## Voice + Text Symptom
## Input
User speaks or types symptoms in any
language — Kannada, Hindi, Tamil, English
## P0
AI Agent Conversation Gemini generates dynamic follow-up questions
based on previous answers
## P0
Medical Image Upload Supports X-ray, CT scan, MRI, skin photo
upload
## P0
AI Image Analysis Gemini Vision detects abnormality, highlights
region, gives confidence score
## P0
Risk Level Output Clear LOW / MEDIUM / HIGH / CRITICAL
classification shown
## P0
## Multilingual Report
## Generation
Full diagnostic report generated in Kannada,
Hindi, Tamil, or English
## P0
Nearest Doctor Finder Google Maps shows nearest relevant specialist
with ratings
## P0

4.2 Next Level Features (Should Have)
## Feature Description Priority
## Disease Outbreak
## Heatmap
Anonymous diagnosis data rendered as live
city-level disease map via Mapbox
## P1
Predictive Warning Gemini predicts if condition will worsen —
warns proactively
## P1
24hr Followup System Firebase schedules automatic agent check-in
after 24 hours
## P1
## Doctor Briefing
## Document
Separate concise report generated for doctor —
saves consultation time
## P1
## Agentic Autonomous
## Actions
Agent thinks, decides, acts without user
prompting each step
## P1

4.3 Bonus Features (Nice to Have)
## Feature Description Priority
Digital Health Twin Builds personal health profile — diagnosis gets
smarter over time
## P2

## Feature Description Priority
Medicine Scanner Scan barcode — AI checks interactions, side
effects, expiry
## P2
Family Health Dashboard Monitor multiple family members from one
account
## P2
Mental Health Layer Voice tone analysis detects stress and
depression patterns
## P2



## 5. Technical Architecture

## 5.1 Tech Stack
## Layer Technology Purpose
Frontend React.js + Tailwind CSS Web UI — all pages and components
Backend Node.js + Express Server — API routes and business logic
AI — Conversation Gemini API Key 1 Agent mode — symptom chat + follow-up
questions
AI — Image Analysis Gemini Vision API Key 2 Medical image analysis + abnormality
detection
AI — Report
## Generation
Gemini API Key 3 Report writing + multilingual output
Voice Input Web Speech API Browser-native — free, no extra API needed
Database Firebase Firestore Store diagnoses, user history, heatmap data
Authentication Firebase Auth User login and session management
Maps Google Maps API Nearest specialist finder
Heatmap Mapbox GL JS Live disease outbreak visualization
Frontend Hosting Vercel Free — instant deploy from GitHub
Backend Hosting Render Free tier — Node.js server deployment

5.2 Why 3 Gemini API Keys
Each Gemini API key on free tier allows 15 requests per minute. Using 3 separate keys across
3 different functions (conversation, imaging, reporting) ensures zero rate limit risk during live
demo. Each key handles its own workload independently.

## 5.3 System Architecture
## Component Communicates With Method
React Frontend Node.js Backend REST API calls
Node.js Backend Gemini Key 1 HTTPS — symptom + agent requests
Node.js Backend Gemini Vision Key 2 HTTPS — image + analysis requests
Node.js Backend Gemini Key 3 HTTPS — report generation requests
Node.js Backend Firebase Firestore Firebase SDK — read/write data
Node.js Backend Google Maps API HTTPS — location + specialist search
React Frontend Mapbox GL JS Client-side — heatmap rendering

## Component Communicates With Method
Firebase Scheduled Functions Cron — 24hr followup trigger



## 6. Website Pages

## Page Route What It Shows
Landing Page / Hero section, problem stats, features overview, CTA button
Chat / Diagnosis /chat AI agent conversation — voice input, follow-up questions,
image upload
Result /result Risk level, abnormality highlighted on scan, diagnosis summary
Report /report Full generated report in user's language — downloadable PDF
Map /map Nearest specialist on Google Maps + disease heatmap
History /history Past diagnoses saved — track health over time



## 7. Team Responsibilities

## Person Role Builds
Person 1 AI Integration Lead All 3 Gemini API integrations, prompt engineering, agent logic,
response parsing
Person 2 Backend Lead Node.js + Express server, all API routes, Firebase integration,
followup scheduler
Person 3 Frontend Lead React.js + Tailwind, all 6 pages, voice input, image upload UI,
result display
Person 4 Integrations Lead Firebase Firestore, Google Maps API, Mapbox heatmap,
authentication



- 24-Hour Build Timeline

## Time Milestone Who
Hour 0-2 Setup — accounts, API keys, project structure,
GitHub repo, environment variables
## All 4
Hour 2-6 Core built — Gemini chat working, image upload
working, basic UI pages done
All 4 parallel
Hour 6-12 Full flow connected — symptom to image to
diagnosis pipeline working end to end
## All 4
Hour 12-16 Report generation + Google Maps + Mapbox
heatmap working
## P1 + P2 + P4
Hour 16-18 Followup system + multilingual output + risk level
display polished
## P1 + P2
Hour 18-20 UI polish — clean design, responsive, demo-ready P3
Hour 20-22 Full flow bug testing + edge case handling + backup
plan
## All 4
Hour 22-24 Demo rehearsal + pitch practice + presentation slides All 4



- Demo Flow for Judges

Total demo time: 2 minutes. Every second planned.

## Time Action What Judge Sees
0:00 - 0:15 Open ArogyaAI website Clean, professional landing page with real statistics
0:15 - 0:30 Click Start Diagnosis — speak
symptoms in Kannada
Voice captured — Gemini agent responds
intelligently in Kannada
0:30 - 0:50 Answer 2-3 smart follow-up
questions
AI asking relevant questions like a real doctor
0:50 - 1:05 Upload chest X-ray Image uploaded — analysis begins instantly
1:05 - 1:20 Result appears Abnormality highlighted on scan — HIGH risk —
87% confidence
1:20 - 1:40 Full report shown in Kannada Complete radiology report — professional, detailed,
clear
1:40 - 1:55 Map + Heatmap shown Nearest pulmonologist on map + disease heatmap
of Bangalore
1:55 - 2:00 Hand phone to judge Judge speaks symptom — AI responds — judge
experiences it



## 10. Pitch Strategy

## 10.1 Opening Line
"India has 1 radiologist per 1,00,000 people. Scans wait days. Diseases progress.
People die from delays — not from disease. We built ArogyaAI to fix that."

## 10.2 Judge Questions — Prepared Answers
## Judge Asks You Answer
How accurate is your
model?
Gemini Vision is trained on massive medical data. For chest X-rays, AI
diagnostic tools achieve 87-94% accuracy — comparable to junior
radiologists. We show confidence score on every result.
How is this different from
## Google?
Google Search shows generic articles. ArogyaAI analyzes YOUR
specific scan, asks about YOUR symptoms, generates YOUR
personalised report in YOUR language, and finds YOUR nearest
doctor.
What about wrong diagnosis
liability?
ArogyaAI assists radiologists — it does not replace them. Every result
says Validate with a doctor. We are a decision support tool, not a
replacement.
Why Gemini and not custom
model?
Gemini Vision is trained on billions of medical images. Building custom
model in 24 hours would be less accurate. We focus on the system and
user experience — not reinventing what Google already perfected.
Can it scale? Yes. Firebase scales automatically. Gemini API scales on demand. No
infrastructure changes needed for 1 user or 1 million users.

## 10.3 Closing Line
"ArogyaAI is not an app. It is the radiologist that 1.4 billion people never had
access to."



## 11. Success Metrics

## Metric Target How Measured
Scan analysis time Under 10 seconds Timer from upload to result display
Report generation time Under 15 seconds Timer from analysis to report display
Languages supported 4 minimum Kannada, Hindi, Tamil, English tested
Demo uptime 100% during
judging
Pre-tested flow with backup API keys
Judge interaction At least 1 judge
uses app live
Hand phone during demo



## 12. Risks & Mitigations

## Risk Likelihood Mitigation
Gemini API rate limit during
demo
Low 3 separate API keys — each handles different
function
Slow internet at venue Medium Pre-cache demo scan results — offline fallback ready
Image analysis wrong result Low Use well-known test X-rays — pre-verified results
Voice input not working Low Text input always available as backup
Firebase down Very Low Local mock data ready as fallback
Team member gets sick Low Each person documents their work — cross-training
done by hour 16



ArogyaAI — Built for Everyone

From symptom to diagnosis. From confusion to clarity. From waiting to knowing.
AI for Social Good — Healthcare Diagnostics Hackathon 2025