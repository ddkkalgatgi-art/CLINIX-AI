import os
from fastapi import FastAPI, HTTPException, Query
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional, Union

from app.ai_engine import (
    TRIAGE_GRAPH,
    process_triage_step,
    get_medicines_advice,
    get_api_key,
    set_api_key,
    CONFIG,
    query_gemini_api,
    translate_text_with_gemini
)
from app.doctor_service import (
    load_doctors,
    save_doctors,
    add_doctor,
    delete_doctor,
    get_sample_doctors
)

app = FastAPI(
    title="CLINIX AI - Clinical Diagnostic Assistant",
    description="Interactive Medical Triage AI, Multilingual Intake & Local Doctor Directory",
    version="2.1.0"
)

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

# Mount static folder
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# ----------------- Extended Models -----------------
class PatientInfo(BaseModel):
    name: Optional[str] = None
    age: Optional[Union[int, str]] = None
    gender: Optional[str] = None
    mobile: Optional[str] = None
    email: Optional[str] = None
    language: Optional[str] = "en"
    lang: Optional[str] = None
    department: Optional[str] = None
    chief_complaint: Optional[Union[str, List[str]]] = None
    chief_complaints: Optional[List[str]] = None
    custom_complaint: Optional[str] = None
    existing_conditions: Optional[Union[str, List[str]]] = None
    allergies: Optional[Union[str, List[str]]] = None
    current_medicines: Optional[Union[str, List[str]]] = None

class TriageStepRequest(BaseModel):
    history: List[Dict[str, Any]] = []
    current_step: int = 1
    selected_id: Union[str, List[str]]
    selected_labels: Optional[Union[str, List[str]]] = None
    patient: Optional[Dict[str, Any]] = None
    language: Optional[str] = "en"
    lang: Optional[str] = None

class MedicineRequest(BaseModel):
    summary: Dict[str, Any]
    language: Optional[str] = "en"
    lang: Optional[str] = None
    patient: Optional[Dict[str, Any]] = None

class TranslateRequest(BaseModel):
    text: str
    target_lang: str

class DoctorCreateRequest(BaseModel):
    name: str
    specialty: str
    qualification: Optional[str] = "MBBS"
    clinic_name: Optional[str] = "Clinic"
    locality: str
    distance: Optional[str] = "Nearby"
    phone: str
    whatsapp: Optional[str] = None
    timings: Optional[str] = "10:00 AM - 07:00 PM"
    experience_years: Optional[int] = 5
    consultation_fee: Optional[str] = "Standard"

class SettingsUpdateRequest(BaseModel):
    gemini_api_key: str
    gemini_model: Optional[str] = "gemini-1.5-flash"


# ----------------- Routes -----------------

@app.get("/")
def root():
    index_path = os.path.join(STATIC_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "CLINIX AI Backend running. index.html not found yet."}


# ----------------- Triage AI Endpoints -----------------

@app.get("/api/chat/init")
def chat_init(lang: Optional[str] = "en", language: Optional[str] = None):
    """Initializes the triage session with the root question and options."""
    active_lang = lang or language or "en"
    root_node = TRIAGE_GRAPH["root"]
    return {
        "status": "success",
        "data": {
            "type": "question",
            "question_id": root_node.get("question_id", "q_root"),
            "question_ids": [root_node.get("question_id", "q_root")],
            "question": root_node["question"],
            "step": root_node["step"],
            "total_steps": root_node["total_steps"],
            "is_multi_select": root_node["is_multi_select"],
            "options": root_node["options"],
            "lang": active_lang
        }
    }


@app.post("/api/chat/next")
def chat_next(req: TriageStepRequest):
    """Processes the patient's selected symptoms and yields next question or diagnostic summary."""
    try:
        active_lang = req.lang or req.language or "en"
        result = process_triage_step(
            history=req.history,
            current_step=req.current_step,
            selected_id=req.selected_id,
            patient=req.patient,
            language=active_lang
        )
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/chat/request-medicine")
def request_medicine(req: MedicineRequest):
    """
    Dedicated endpoint: Only called when the patient explicitly requests AI medicine recommendations.
    Returns safe OTC medications, strict dosage guidelines, and medical contraindications.
    """
    try:
        active_lang = req.lang or req.language or "en"
        med_info = get_medicines_advice(req.summary, language=active_lang, patient=req.patient)
        return {"status": "success", "data": med_info}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/translate")
def translate_api(req: TranslateRequest):
    """Translates medical text via Gemini API if configured."""
    translated = translate_text_with_gemini(req.text, req.target_lang)
    return {
        "status": "success",
        "original": req.text,
        "translated": translated,
        "has_gemini": bool(get_api_key())
    }


# ----------------- Doctors Directory Endpoints -----------------

@app.get("/api/doctors")
def list_doctors(
    search: Optional[str] = None,
    specialty: Optional[str] = None,
    locality: Optional[str] = None
):
    """Returns local doctors list with optional filtering."""
    doctors = load_doctors()
    
    if search:
        s = search.lower()
        doctors = [
            d for d in doctors
            if s in d.get("name", "").lower()
            or s in d.get("specialty", "").lower()
            or s in d.get("clinic_name", "").lower()
            or s in d.get("locality", "").lower()
        ]

    if specialty and specialty.lower() != "all":
        sp = specialty.lower()
        doctors = [d for d in doctors if sp in d.get("specialty", "").lower()]

    if locality and locality.strip():
        loc = locality.lower()
        doctors = [d for d in doctors if loc in d.get("locality", "").lower()]

    return {"status": "success", "count": len(doctors), "doctors": doctors}


@app.post("/api/doctors")
def create_doctor(doc: DoctorCreateRequest):
    """Adds a new doctor to the local database."""
    created = add_doctor(doc.model_dump())
    return {"status": "success", "doctor": created}


@app.delete("/api/doctors/{doc_id}")
def remove_doctor(doc_id: str):
    """Removes a doctor from the directory."""
    success = delete_doctor(doc_id)
    if not success:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return {"status": "success", "message": "Doctor removed"}


@app.post("/api/doctors/load-sample")
def load_sample():
    """Loads sample local doctor records for testing/demonstration."""
    sample_data = get_sample_doctors()
    save_doctors(sample_data)
    return {"status": "success", "message": "Sample doctors loaded", "count": len(sample_data)}


@app.post("/api/doctors/clear")
def clear_doctors():
    """Clears all doctors (keeps it empty as user requested)."""
    save_doctors([])
    return {"status": "success", "message": "Doctor database reset to empty"}


# ----------------- AI Model Settings -----------------

@app.get("/api/settings")
def get_settings():
    """Returns current AI configuration status."""
    key = get_api_key()
    return {
        "status": "success",
        "has_gemini_key": bool(key),
        "active_model": CONFIG["gemini_model"],
        "key_hint": f"...{key[-4:]}" if key and len(key) >= 4 else "Not configured (Using Calibrated Medical Engine)"
    }


@app.post("/api/settings")
def update_settings(settings: SettingsUpdateRequest):
    """Updates the Gemini API key and tests connection."""
    key = settings.gemini_api_key.strip()
    set_api_key(key)
    if settings.gemini_model:
        CONFIG["gemini_model"] = settings.gemini_model.strip()

    verified = False
    if key:
        test_res = query_gemini_api("Respond with JSON: {\"status\": \"ok\"}", "You are a test agent.")
        verified = bool(test_res)

    return {
        "status": "success",
        "has_gemini_key": bool(key),
        "verified": verified,
        "active_model": CONFIG["gemini_model"]
    }
