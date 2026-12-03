# CLINIX AI 2.0 — Multilingual Symptom Triage & Local Doctor Directory

CLINIX AI is a FastAPI + vanilla HTML/CSS/JavaScript web application for guided medical intake, symptom triage, and local clinic discovery with a soothing eye-comfort design (light mode and Eye-Care Night Mode).

## Features

- **8-Step Guided Patient Sign In & Triage Flow**:
  - **Step 1**: Language selection across 7 languages (`en`, `hi`, `ta`, `te`, `bn`, `mr`, `kn`) with Web Speech narration.
  - **Step 2**: Patient Sign In details (Name, Age, Gender, 10-digit Mobile, optional Email) with two-column illustration card.
  - **Steps 3–4**: Department selection (10 specialties) and multi-select Chief Complaints (16 common symptoms + voice/text input).
  - **Steps 5–8**: Multiple-choice AI triage stages (primary category, character & duration, associated symptoms, severity & emergency red-flag check, medical history/allergies/medicines, and structured assessment summary).
- **Doctor Sign In & Nearby Clinic Directory**:
  - Searchable, filterable directory of neighborhood doctors (`data/doctors.json`) with two-column header card, one-tap sample loading, and custom doctor creation.
- **Voice & Eye-Care Accessibility**:
  - Interactive Web Speech API (`speechSynthesis`) narration and speech-to-text microphone input.
  - Eye-Care Night Mode (`eye-care-dark`) paired with a fixed Tech AI background (`static/images/tech-bg.jpg`) and soothing sky blue & slate gradient overlays.
  - Live animated header ECG pulse SVG (respects `prefers-reduced-motion`).

## Project Structure

```text
CLINIX-AI 2.0/
├── app/
│   ├── ai_engine.py              # Gemini AI integration & calibrated triage decision graph
│   ├── doctor_service.py         # Local doctor directory & sample dataset manager
│   └── main.py                   # FastAPI REST endpoints & /static asset mounting
├── data/
│   └── doctors.json              # Persisted local clinic & specialist directory
├── static/
│   ├── css/
│   │   └── styles.css            # Pediatric Sky Blue theme, night mode, ECG pulse, split cards
│   ├── images/
│   │   ├── doctor.png            # Doctor Sign In header illustration
│   │   ├── patient.png           # Patient Sign In Steps 1-2 illustration
│   │   └── tech-bg.jpg           # Fixed full-screen Tech AI background
│   ├── js/
│   │   ├── app.js                # View switching, Web Speech voice controller, theme toggle
│   │   ├── doctors.js            # Doctor directory search, filters & modal management
│   │   ├── intake.js             # 8-step intake wizard & progress tracker
│   │   ├── translations.js       # Static UI strings across 7 languages
│   │   ├── triage.js             # Multi-select triage workflow & final summary renderer
│   │   └── triage_translations.js# Multilingual triage options & clinical prompts
│   └── index.html                # Single-page entry point
├── tests/
│   └── test_app.py               # Automated backend API & static verification tests
├── requirements.txt
└── run.py                        # Uvicorn development server launcher
```

## Quick Start

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the application:
   ```bash
   python run.py
   ```
3. Open `http://127.0.0.1:8000` in your browser.

## Testing

Run the automated test suite:
```bash
python tests/test_app.py
```
