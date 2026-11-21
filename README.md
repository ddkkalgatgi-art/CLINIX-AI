# CLINIX AI 2.0 🩺
**Intelligent Medical Triage AI & Local Doctor Directory**

CLINIX AI is a soothing, eye-friendly clinical web application designed to guide patients through structured, voice-narrated diagnostic symptom evaluations and connect them directly with verified local doctors.

---

## 🌟 Key Features

### 1. Dual Portal Architecture
- **🏥 Patient Portal**: Interactive AI symptom triage and diagnostic recognition.
- **👨‍⚕️ Doctor Portal**: Directory of local healthcare practitioners with one-tap Call and WhatsApp consultation links.

### 2. Guided Interactive Triage (No Open-Ended Typing)
- Instead of typing vague descriptions and asking for medicines, the AI chatbot presents **guided multiple-choice symptom options** across 4 adaptive clinical stages:
  1. **Primary Category**: High fever & chills, respiratory congestion, gastrointestinal discomfort, body aches, chest tightness, or skin allergies.
  2. **Character & Duration**: Onset speed, temperature trajectory, pain quality.
  3. **Associated Symptoms**: Multi-selection of accompanying clinical markers.
  4. **Severity & Alert Check**: Clinical assessment of patient energy, hydration, and emergency red flags.

### 3. Voice Format Narration (Web Speech TTS)
- When questions appear on screen, the AI speaks them aloud using the **Web Speech API** in a gentle, calming tone.
- Includes a one-tap voice mute/unmute toggle in the navbar and individual **🔊 Speak** replay buttons on every message bubble.

### 4. Disease Recognition & Medical Summary
- At the end of the triage flow, CLINIX AI recognizes and presents:
  - **Identified Condition / Fever**: e.g., *Suspected Dengue Fever*, *Acute Viral Influenza*, *Acute Gastroenteritis*, *Typhoid*, *Pharyngotonsillitis*, etc.
  - **Severity & Urgency Badge**: Mild, Moderate, or High / Urgent Doctor Attention.
  - **Identified Symptoms Summary**: Clear list of reported signs.
  - **Clinical Assessment Notes**: Evidence-based physician rationale.
  - **Non-Medicinal Comfort Measures**: Strict oral hydration (ORS), tepid sponging, bed rest, and dietary adjustments.
  - **Emergency Red Flag Warnings**: Clear alerts for when to seek immediate emergency care.

### 5. Ethical Medication Policy (Medicine Withheld by Default)
- **By default, medication is NOT shown in the summary.**
- Patients can take their report directly to a doctor, or explicitly click **"💊 Ask AI for Medicine Advice"**.
- When requested, safe Over-The-Counter (OTC) symptomatic relief (e.g., Paracetamol dosing limits, ORS instructions, throat lozenges) is provided with **strict contraindication warnings** (e.g., avoiding NSAIDs like Ibuprofen/Aspirin in suspected Dengue) and prescription disclaimers.

### 6. Doctor Directory for Your Locality
- As requested, the doctor directory starts **empty** until you enter your neighborhood data.
- Features:
  - **➕ Add Local Doctor**: Easily add clinic name, doctor's name, qualifications, locality, distance, fee, phone, and WhatsApp.
  - **One-Click WhatsApp Integration**: Pre-populates the WhatsApp chat with the patient's CLINIX AI diagnostic report.
  - **Demo Preview**: Includes a "Load Sample Doctors" button to preview how local listings look.
  - Data is saved directly in `data/doctors.json`.

### 7. Real AI Model Integration (Google Gemini)
- Native Google Gemini API client configured via `httpx`.
- Users can input their Gemini API key via the **⚙️ AI Settings** dialog in the navbar or via the `.env` file (`GEMINI_API_KEY=...`).
- When no API key is provided, the application runs smoothly on the built-in clinical triage decision graph covering 20+ disease pathways.

### 8. Eye-Comfort Soothing Design
- Soft clinical eucalyptus/teal tones (`#0d9488`, `#ccfbf1`), calming slate typography, and smooth card shadows designed to eliminate eye irritation and screen fatigue.
- Includes a dedicated **🌙 Eye-Care Night Mode** toggle for patients viewing in dark rooms.

---

## 🚀 How to Run

### Step 1: Launch the Backend
Open a terminal (PowerShell or Bash) in this project folder:
```powershell
python run.py
```
*(Dependencies: `fastapi`, `uvicorn`, `httpx`, `python-dotenv`, `pydantic` - all pre-installed).*

### Step 2: Open in Your Browser
Visit:
```
http://127.0.0.1:8000
```

---

## 📁 Project Structure

```
CLINIX-AI 2.0/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application & REST endpoints
│   ├── ai_engine.py         # Gemini API & Medical Triage Decision Engine
│   └── doctor_service.py    # Doctor directory CRUD & JSON persistence
├── data/
│   └── doctors.json         # Empty database for local doctor data
├── static/
│   ├── css/
│   │   └── styles.css       # Soothing eye-comfort clinical design
│   ├── js/
│   │   ├── app.js           # Portal switching & Web Speech TTS engine
│   │   ├── triage.js        # Chatbot multiple-choice triage & summary
│   │   └── doctors.js       # Doctor directory, WhatsApp integration, CRUD
│   └── index.html           # Single-page responsive interface
├── run.py                   # Server startup script
├── requirements.txt         # Python dependencies
├── .env.example             # Example environment configuration
└── README.md                # Documentation
```
