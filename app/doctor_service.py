import json
import os
import uuid
from typing import List, Dict, Any, Optional

DATA_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "doctors.json")

def load_doctors() -> List[Dict[str, Any]]:
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            content = f.read().strip()
            if not content:
                return []
            return json.loads(content)
    except Exception as e:
        print(f"Error loading doctors.json: {e}")
        return []

def save_doctors(doctors: List[Dict[str, Any]]) -> bool:
    try:
        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(doctors, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"Error saving doctors.json: {e}")
        return False

def add_doctor(doc_data: Dict[str, Any]) -> Dict[str, Any]:
    doctors = load_doctors()
    
    def safe_str(val: Any, default: str = "") -> str:
        if val is None:
            return default
        return str(val).strip()

    phone_val = safe_str(doc_data.get("phone"))
    wa_val = safe_str(doc_data.get("whatsapp")) or phone_val

    new_doc = {
        "id": doc_data.get("id") or f"doc_{uuid.uuid4().hex[:8]}",
        "name": safe_str(doc_data.get("name")),
        "specialty": safe_str(doc_data.get("specialty"), "General Physician"),
        "qualification": safe_str(doc_data.get("qualification"), "MBBS"),
        "clinic_name": safe_str(doc_data.get("clinic_name"), "Local Health Clinic"),
        "locality": safe_str(doc_data.get("locality")),
        "distance": safe_str(doc_data.get("distance"), "Nearby"),
        "phone": phone_val,
        "whatsapp": wa_val,
        "timings": safe_str(doc_data.get("timings"), "10:00 AM - 7:00 PM"),
        "experience_years": doc_data.get("experience_years", 5),
        "consultation_fee": safe_str(doc_data.get("consultation_fee"), "Standard")
    }
    doctors.insert(0, new_doc)
    save_doctors(doctors)
    return new_doc

def delete_doctor(doc_id: str) -> bool:
    doctors = load_doctors()
    filtered = [d for d in doctors if d.get("id") != doc_id]
    if len(filtered) != len(doctors):
        save_doctors(filtered)
        return True
    return False

def get_sample_doctors() -> List[Dict[str, Any]]:
    """Sample doctors template ready to load if the user wants quick demonstration data."""
    return [
        {
            "id": "doc_sample_1",
            "name": "Dr. Ananya Roy",
            "specialty": "General Physician / Fever Specialist",
            "qualification": "MBBS, MD (General Medicine)",
            "clinic_name": "LifeCare Multispeciality Clinic",
            "locality": "Sector 14, Main Market",
            "distance": "0.6 km away",
            "phone": "+91 98765 01234",
            "whatsapp": "9876501234",
            "timings": "09:30 AM - 01:00 PM, 05:00 PM - 08:30 PM",
            "experience_years": 14,
            "consultation_fee": "₹500"
        },
        {
            "id": "doc_sample_2",
            "name": "Dr. Rajesh K. Varma",
            "specialty": "Consultant Pulmonologist & Chest Physician",
            "qualification": "MBBS, DNB (Respiratory Medicine)",
            "clinic_name": "Aura Chest & Allergy Center",
            "locality": "Green Glen Layout",
            "distance": "1.2 km away",
            "phone": "+91 98234 56789",
            "whatsapp": "9823456789",
            "timings": "10:00 AM - 02:00 PM, 06:00 PM - 09:00 PM",
            "experience_years": 18,
            "consultation_fee": "₹700"
        },
        {
            "id": "doc_sample_3",
            "name": "Dr. Priya Sundaram",
            "specialty": "Pediatrician & Family Health",
            "qualification": "MBBS, DCH, DNB (Pediatrics)",
            "clinic_name": "Bloom Children & Family Health",
            "locality": "BTM 2nd Stage",
            "distance": "1.8 km away",
            "phone": "+91 97456 12345",
            "whatsapp": "9745612345",
            "timings": "09:00 AM - 12:30 PM, 04:30 PM - 07:30 PM",
            "experience_years": 11,
            "consultation_fee": "₹600"
        }
    ]
