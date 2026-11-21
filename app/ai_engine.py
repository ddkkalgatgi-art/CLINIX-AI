import os
import json
import logging
import httpx
from typing import Dict, Any, List, Optional, Union
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("clinix_ai")

CONFIG = {
    "gemini_api_key": os.getenv("GEMINI_API_KEY", "").strip(),
    "gemini_model": os.getenv("GEMINI_MODEL", "gemini-1.5-flash").strip()
}

def get_api_key() -> str:
    return CONFIG["gemini_api_key"] or os.getenv("GEMINI_API_KEY", "").strip()

def set_api_key(key: str) -> None:
    CONFIG["gemini_api_key"] = key.strip()

# Language name mapping for prompts
LANG_NAMES = {
    "en": "English",
    "hi": "Hindi (हिन्दी)",
    "ta": "Tamil (தமிழ்)",
    "te": "Telugu (తెలుగు)",
    "bn": "Bengali (বাংলা)",
    "mr": "Marathi (मराठी)",
    "kn": "Kannada (ಕನ್ನಡ)"
}

# =========================================================================
# MEDICAL CLINICAL TRIAGE KNOWLEDGE GRAPH
# =========================================================================

TRIAGE_GRAPH = {
    "root": {
        "question": "Welcome to CLINIX AI Triage. To help identify your condition accurately, what is the primary symptom or discomfort you are experiencing?",
        "step": 1,
        "total_steps": 4,
        "is_multi_select": False,
        "options": [
            {"id": "cat_fever", "label": "High Fever & Chills", "icon": "🌡️", "desc": "Temperature spikes, shivering, weakness"},
            {"id": "cat_respiratory", "label": "Cough, Cold & Throat Pain", "icon": "🤧", "desc": "Sore throat, runny nose, congestion"},
            {"id": "cat_gastric", "label": "Stomach Pain, Vomiting & Nausea", "icon": "🤢", "desc": "Loose motions, abdominal cramps, acidity"},
            {"id": "cat_headache_body", "label": "Headache & Extreme Body Ache", "icon": "🤕", "desc": "Migraine, throbbing pain, fatigue"},
            {"id": "cat_chest_breathing", "label": "Chest Tightness & Breathing Issue", "icon": "🫁", "desc": "Shortness of breath, wheezing"},
            {"id": "cat_skin_allergy", "label": "Skin Rash, Itching & Hives", "icon": "🔴", "desc": "Red patches, welts, skin irritation"}
        ]
    },
    
    # ----------------- FEVER PATH -----------------
    "cat_fever": {
        "question": "How long have you had this fever, and what does the fever pattern feel like?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": False,
        "options": [
            {"id": "fever_sudden_high", "label": "Sudden onset high fever (102°F+) with shivering", "icon": "⚡", "desc": "Started abruptly within 24-48 hours"},
            {"id": "fever_intermittent_chills", "label": "Intermittent fever with violent teeth-chattering chills & sweating", "icon": "❄️", "desc": "Comes and goes in periodic cycles"},
            {"id": "fever_continuous_step", "label": "Gradual continuous fever rising higher in the evenings", "icon": "📈", "desc": "Step-ladder rise over 3-7 days with dull headache"},
            {"id": "fever_mild_lingering", "label": "Mild low-grade fever (99°F - 100.5°F) with general fatigue", "icon": "⏳", "desc": "Has persisted for several days"}
        ]
    },
    "fever_sudden_high": {
        "question": "Which of these specific symptoms accompany your high fever? (Select all that apply)",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_retro_orbital", "label": "Intense pain behind the eyes & extreme joint/bone ache ('breakbone')", "icon": "👁️"},
            {"id": "sym_petechiae", "label": "Red pinhead spots on skin or mild gum bleeding", "icon": "🔴"},
            {"id": "sym_dry_cough", "label": "Dry cough, sore throat, and nasal congestion", "icon": "🤧"},
            {"id": "sym_stomach_nausea", "label": "Nausea, vomiting, or loss of appetite", "icon": "🤢"}
        ]
    },
    "fever_intermittent_chills": {
        "question": "Do you notice any of these typical accompanying symptoms?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_profuse_sweating", "label": "Profuse drenching sweat after fever drops", "icon": "💦"},
            {"id": "sym_mosquito_exposure", "label": "Recent travel or exposure to mosquito bites", "icon": "🦟"},
            {"id": "sym_intense_shiver", "label": "Severe uncontrollable shivering prior to fever spike", "icon": "🥶"},
            {"id": "sym_bitter_taste", "label": "Bitter mouth taste and yellowish urine", "icon": "🟡"}
        ]
    },
    "fever_continuous_step": {
        "question": "Are you experiencing any abdominal or stomach-related symptoms?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_constipation_diarrhea", "label": "Constipation early on, followed by loose motions or bloating", "icon": "🚽"},
            {"id": "sym_coated_tongue", "label": "Coated white tongue with loss of appetite", "icon": "👅"},
            {"id": "sym_dull_frontal_headache", "label": "Persistent frontal headache and deep exhaustion", "icon": "🤕"},
            {"id": "sym_street_food", "label": "Consumed outside/street food or untreated water recently", "icon": "🍲"}
        ]
    },
    "fever_mild_lingering": {
        "question": "What other issues are most prominent with this lingering low-grade fever?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_nasal_drip", "label": "Post-nasal drip, sinus pressure, and clear nasal discharge", "icon": "👃"},
            {"id": "sym_burning_urination", "label": "Burning sensation or frequent urge to urinate", "icon": "🚽"},
            {"id": "sym_night_sweats", "label": "Night sweats, dry cough, and unintentional weight loss", "icon": "🌙"},
            {"id": "sym_mild_throat", "label": "Mild scratchy throat and tiredness", "icon": "🥱"}
        ]
    },

    # ----------------- RESPIRATORY PATH -----------------
    "cat_respiratory": {
        "question": "What kind of cough or throat problem are you having?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": False,
        "options": [
            {"id": "resp_dry_throat", "label": "Severe throat pain while swallowing with high fever", "icon": "🔥", "desc": "Tonsils may look swollen or red"},
            {"id": "resp_wet_mucus", "label": "Productive deep chest cough with yellow/green phlegm", "icon": "🫁", "desc": "Chest heaviness and wheezing sounds"},
            {"id": "resp_sneezing_head", "label": "Frequent sneezing, runny nose, and watery itchy eyes", "icon": "🤧", "desc": "Allergy or classic common cold"}
        ]
    },
    "resp_dry_throat": {
        "question": "Which additional symptoms are present with your throat pain?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_swollen_lymph", "label": "Swollen tender neck lymph glands", "icon": "🟡"},
            {"id": "sym_tonsil_spots", "label": "White patches or pus pockets on tonsils", "icon": "⚪"},
            {"id": "sym_voice_loss", "label": "Hoarseness or temporary loss of voice", "icon": "🔇"},
            {"id": "sym_ear_pain", "label": "Referred pain to the ears when swallowing", "icon": "👂"}
        ]
    },
    "resp_wet_mucus": {
        "question": "How long has this productive chest cough been present?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_cough_under_week", "label": "Started less than 1 week ago after a cold", "icon": "📅"},
            {"id": "sym_cough_wheeze", "label": "Noticeable whistling or wheezing sound when breathing out", "icon": "🌬️"},
            {"id": "sym_chest_soreness", "label": "Soreness in chest muscles due to hard coughing", "icon": "🩹"},
            {"id": "sym_mild_fever", "label": "Associated with mild feverish feeling", "icon": "🌡️"}
        ]
    },
    "resp_sneezing_head": {
        "question": "Do any of these allergic or cold triggers match your situation?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_dust_pollen", "label": "Worsens around dust, pets, or morning weather change", "icon": "🌾"},
            {"id": "sym_nasal_block", "label": "Both nostrils blocked, sinus facial pressure", "icon": "👃"},
            {"id": "sym_no_fever", "label": "No significant fever, mostly sneezing and runny nose", "icon": "✅"},
            {"id": "sym_itching_palate", "label": "Itching in roof of mouth or inner ears", "icon": "👂"}
        ]
    },

    # ----------------- GASTRIC PATH -----------------
    "cat_gastric": {
        "question": "What is the primary nature of your stomach discomfort?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": False,
        "options": [
            {"id": "gast_loose_motions", "label": "Watery loose stools with stomach cramps & nausea", "icon": "🚽", "desc": "Frequent bathroom visits within the last 24 hrs"},
            {"id": "gast_upper_burning", "label": "Burning sensation in upper stomach & acid regurgitation", "icon": "🔥", "desc": "Heartburn, sour burps, worsened on empty stomach"},
            {"id": "gast_sharp_cramps", "label": "Sharp lower abdominal cramps with nausea and vomiting", "icon": "⚡", "desc": "Sudden intense colic pain"}
        ]
    },
    "gast_loose_motions": {
        "question": "Select any other symptoms accompanying the loose motions:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_vomiting_food", "label": "Repeated vomiting or inability to keep water down", "icon": "🤮"},
            {"id": "sym_fever_chills_gastric", "label": "Mild fever or shivering alongside loose stools", "icon": "🌡️"},
            {"id": "sym_thirst_drymouth", "label": "Extreme thirst, dry mouth, or dark-colored urine", "icon": "💧"},
            {"id": "sym_recent_outside_food", "label": "Ate food from restaurant/street vendor in past 24-48 hrs", "icon": "🍔"}
        ]
    },
    "gast_upper_burning": {
        "question": "When does this burning pain bother you most?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_empty_stomach", "label": "Worse on empty stomach or late at night", "icon": "🌙"},
            {"id": "sym_after_spicy", "label": "Triggered after consuming spicy, oily food, or tea/coffee", "icon": "🌶️"},
            {"id": "sym_nausea_bloating", "label": "Feeling uncomfortably full or bloated after small meals", "icon": "🎈"},
            {"id": "sym_relieved_antacid", "label": "Temporarily relieved by drinking cold milk or antacid syrup", "icon": "🥛"}
        ]
    },
    "gast_sharp_cramps": {
        "question": "Which of these describe your pain and general condition?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_pain_lower_right", "label": "Severe pain localized specifically to the lower right abdomen", "icon": "⚠️"},
            {"id": "sym_fever_nausea", "label": "Fever accompanied by sudden nausea", "icon": "🌡️"},
            {"id": "sym_gas_passing", "label": "Pain comes in waves and eases slightly after passing gas", "icon": "💨"},
            {"id": "sym_pain_walking", "label": "Pain sharpens when coughing or walking", "icon": "🚶"}
        ]
    },

    # ----------------- HEADACHE & BODY ACHE -----------------
    "cat_headache_body": {
        "question": "How would you describe your headache or body pain?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": False,
        "options": [
            {"id": "head_throbbing_oneside", "label": "Throbbing, pulsating pain on one side of the head with light sensitivity", "icon": "⚡", "desc": "Classic migraine pattern"},
            {"id": "head_tight_band", "label": "Dull, tight band-like pressure wrapping around forehead and neck", "icon": "🤕", "desc": "Tension headache due to stress or screen strain"},
            {"id": "head_fever_bodyache", "label": "Diffuse severe muscle/joint ache accompanied by feverish feeling", "icon": "🌡️", "desc": "Whole-body viral myalgia"}
        ]
    },
    "head_throbbing_oneside": {
        "question": "Do you experience any of these sensory triggers or symptoms?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_nausea_light", "label": "Nausea, vomiting, or desire to lie in a dark, quiet room", "icon": "🌑"},
            {"id": "sym_visual_aura", "label": "Visual zigzag lines, flashes, or blind spots before pain started", "icon": "✨"},
            {"id": "sym_worsened_movement", "label": "Pain intensifies with routine physical movement like stairs", "icon": "🧗"},
            {"id": "sym_sound_sensitivity", "label": "Sensitivity to normal sounds and loud noises", "icon": "🔊"}
        ]
    },
    "head_tight_band": {
        "question": "Which contributing factors are present?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_screen_strain", "label": "Prolonged screen time or lack of adequate sleep", "icon": "💻"},
            {"id": "sym_neck_stiffness", "label": "Tightness in neck and shoulder muscles", "icon": "💆"},
            {"id": "sym_stress_fatigue", "label": "High mental stress or anxiety over recent days", "icon": "🧠"},
            {"id": "sym_mild_dull", "label": "Constant dull ache without nausea or vomiting", "icon": "📉"}
        ]
    },
    "head_fever_bodyache": {
        "question": "What other viral symptoms are you feeling?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_eye_joint_pain", "label": "Pain behind eyes, backache, and heavy limb feeling", "icon": "👁️"},
            {"id": "sym_chills_weakness", "label": "Chills, extreme fatigue, inability to get out of bed", "icon": "🛌"},
            {"id": "sym_scratchy_throat", "label": "Mild throat irritation or dry cough", "icon": "🤧"},
            {"id": "sym_loss_taste", "label": "Dulled sense of taste or smell", "icon": "🍽️"}
        ]
    },

    # ----------------- CHEST & BREATHING -----------------
    "cat_chest_breathing": {
        "question": "What is the nature of your breathing difficulty or chest sensation?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": False,
        "options": [
            {"id": "chest_wheeze_asthma", "label": "Wheezing sound, chest tightness triggered by cold air or dust", "icon": "🌬️", "desc": "History of asthma, bronchitis or allergies"},
            {"id": "chest_cough_fever", "label": "Shortness of breath accompanied by fever and deep chest cough", "icon": "🫁", "desc": "Suspected chest infection or pneumonia"},
            {"id": "chest_pressure_arm", "label": "Crushing chest tightness or heaviness radiating to left arm/jaw", "icon": "🚨", "desc": "URGENT: Cardiac alert requires immediate ER attention"}
        ]
    },
    "chest_wheeze_asthma": {
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_dry_night_cough", "label": "Cough that gets worse late at night or early morning", "icon": "🌙"},
            {"id": "sym_inhaler_relief", "label": "Relieved somewhat with bronchodilator / steam inhalation", "icon": "💨"},
            {"id": "sym_difficulty_exhaling", "label": "Takes noticeable effort to breathe out completely", "icon": "😮‍💨"},
            {"id": "sym_seasonal_recurrence", "label": "Happens every year during season change", "icon": "🍂"}
        ]
    },
    "chest_cough_fever": {
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_purulent_phlegm", "label": "Thick rusty or yellowish-green sputum", "icon": "🧪"},
            {"id": "sym_pain_deep_breath", "label": "Sharp stabbing pain when taking a deep breath (pleuritic)", "icon": "🗡️"},
            {"id": "sym_rapid_breathing", "label": "Noticeably fast shallow breathing and high pulse", "icon": "⚡"},
            {"id": "sym_sweats_shivering", "label": "High fever with shaking chills", "icon": "🥶"}
        ]
    },
    "chest_pressure_arm": {
        "question": "Select any immediate critical symptoms present:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_sweat_lightheaded", "label": "Cold sweat, nausea, dizziness or fainting feeling", "icon": "😰"},
            {"id": "sym_radiating_pain", "label": "Pain spreading to neck, jaw, back, or one/both arms", "icon": "⚡"},
            {"id": "sym_breathless_rest", "label": "Shortness of breath even while sitting completely still", "icon": "🫁"}
        ]
    },

    # ----------------- SKIN & ALLERGY -----------------
    "cat_skin_allergy": {
        "question": "How does the skin rash or reaction appear?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": False,
        "options": [
            {"id": "skin_hives_urticaria", "label": "Raised red itchy wheals (hives) that shift locations quickly", "icon": "🔴", "desc": "Sudden allergic reaction / Urticaria"},
            {"id": "skin_fever_rash", "label": "Widespread fine red spots or rash accompanied by fever", "icon": "🌡️", "desc": "Suspected viral exanthem (Dengue, Measles, etc.)"},
            {"id": "skin_dry_scaly", "label": "Dry, red, itchy scaly patches in skin folds or hands", "icon": "🩹", "desc": "Eczema or Contact Dermatitis"}
        ]
    },
    "skin_hives_urticaria": {
        "question": "Do you have any of these potential triggers or allergy warnings?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_new_food_drug", "label": "Consumed a new food, seafood, nuts, or medication recently", "icon": "🦐"},
            {"id": "sym_lip_swelling", "label": "Mild swelling of lips, eyelids, or face (Angioedema)", "icon": "⚠️"},
            {"id": "sym_intense_itching", "label": "Severe itching worse at night or with heat", "icon": "🔥"},
            {"id": "sym_no_throat_tightness", "label": "Breathing and swallowing are normal (no throat tightness)", "icon": "✅"}
        ]
    },
    "skin_fever_rash": {
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_high_body_temp", "label": "High temperature (>101°F) for past 2-4 days", "icon": "🌡️"},
            {"id": "sym_retro_orbital_rash", "label": "Severe joint pain and headache behind eyes", "icon": "👁️"},
            {"id": "sym_body_itching_late", "label": "Rash appeared as fever began to subside (recovery phase)", "icon": "⏳"},
            {"id": "sym_swollen_glands", "label": "Swollen glands or redness in eyes", "icon": "👀"}
        ]
    },
    "skin_dry_scaly": {
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_chemical_contact", "label": "Exposure to detergents, strong soaps, or chemicals", "icon": "🧴"},
            {"id": "sym_cracking_skin", "label": "Skin cracking, flaking, or occasional oozing", "icon": "🩹"},
            {"id": "sym_chronic_recurrence", "label": "Longstanding dry skin problem that flares up", "icon": "📅"}
        ]
    }
}

SEVERITY_STEP = {
    "question": "Before we prepare your clinical diagnostic summary, please indicate your current energy and alert level:",
    "step": 4,
    "total_steps": 4,
    "is_multi_select": False,
    "options": [
        {"id": "sev_mild", "label": "Mild to Moderate - Able to walk and drink fluids, but uncomfortable", "icon": "🟢", "desc": "No fainting or severe dehydration"},
        {"id": "sev_significant", "label": "Significant Discomfort - Very weak, bedridden, finding it hard to eat/drink", "icon": "🟡", "desc": "High fatigue, needs active rest and monitoring"},
        {"id": "sev_urgent", "label": "High Distress - Severe breathlessness, persistent vomiting, or dizziness", "icon": "🔴", "desc": "Requires immediate medical consultation"}
    ]
}


# =========================================================================
# CLINICAL DIAGNOSTIC DECISION ENGINE
# =========================================================================

def determine_diagnosis(history: List[Dict[str, Any]], patient: Optional[Dict[str, Any]] = None, language: str = "en") -> Dict[str, Any]:
    """Analyzes the collected answer history and generates a structured clinical diagnostic summary."""
    user_choices = []
    selected_labels = []
    for h in history:
        choices = h.get("selected", [])
        if isinstance(choices, list):
            user_choices.extend(choices)
        elif choices:
            user_choices.append(choices)
        
        lbls = h.get("selected_labels", [])
        if isinstance(lbls, list):
            selected_labels.extend(lbls)
        elif lbls:
            selected_labels.append(lbls)

    # Base payload structure
    base = {
        "type": "summary",
        "patient": patient or {},
        "language": language,
        "medicine_status": "withheld_by_default",
        "medicines_available": True
    }

    if language != "en" and not get_api_key():
        base["translation_note"] = f"Note: Generative AI translation to {LANG_NAMES.get(language, language)} will activate when a Gemini API key is configured in settings. Currently displayed in English reference."

    # Emergency check for cardiac or extreme respiratory distress
    if "chest_pressure_arm" in user_choices or "sym_radiating_pain" in user_choices or "sym_sweat_lightheaded" in user_choices or (patient and patient.get("chief_complaint") == "chest_pain"):
        base.update({
            "recognized_condition": "URGENT: Possible Acute Coronary Syndrome (Cardiac Alert)",
            "condition_type": "Emergency Cardiovascular Condition",
            "confidence_score": "High Risk / Immediate Attention",
            "urgency_level": "Emergency - Hospitalization Required",
            "urgency_badge": "emergency",
            "identified_symptoms": selected_labels or ["Crushing chest tightness", "Radiating discomfort", "Shortness of breath"],
            "clinical_notes": "The symptoms reported (pressure radiating to arm/neck, cold sweats, breathlessness) represent potential acute cardiac compromise. Emergency evaluation is critical.",
            "lifestyle_and_care": [
                "Call local emergency medical services (e.g. 108 / 112 / 911) immediately",
                "Sit in a comfortable upright or semi-reclined position; do not exert yourself",
                "Loosen tight clothing around chest and neck",
                "Have someone stay with you until emergency medical responders arrive"
            ],
            "red_flags": ["Loss of consciousness", "Crushing center chest pain lasting > 5 mins", "Severe sweating and pale clammy skin"],
            "medicines_available": False,
            "emergency_notice": "Do NOT take OTC medications without direct emergency medical supervision."
        })
        return base

    # Dengue Fever Path
    if ("cat_fever" in user_choices or "cat_headache_body" in user_choices) and (
        "sym_retro_orbital" in user_choices or "sym_eye_joint_pain" in user_choices or "skin_fever_rash" in user_choices or "fever_sudden_high" in user_choices
    ):
        if "sym_retro_orbital" in user_choices or "sym_petechiae" in user_choices:
            base.update({
                "recognized_condition": "Suspected Dengue Fever (Arboviral Infection)",
                "condition_type": "Vector-Borne Viral Fever",
                "confidence_score": "88%",
                "urgency_level": "Moderate - Needs CBC / Platelet Monitoring",
                "urgency_badge": "warning",
                "identified_symptoms": selected_labels,
                "clinical_notes": "Patient reports sudden onset high fever with classic retro-orbital (behind eye) pain, marked musculoskeletal aches ('breakbone fever'), and potential cutaneous petechiae.",
                "lifestyle_and_care": [
                    "Complete bed rest and isolation under mosquito netting",
                    "Aggressive oral fluid hydration: 2.5 to 3 liters daily (ORS, tender coconut water, clear broths)",
                    "Tepid sponging with lukewarm water for fever > 101°F (never use ice-cold water)",
                    "Get a Complete Blood Count (CBC) and Dengue NS1 / IgM test done at a nearby clinic"
                ],
                "red_flags": [
                    "Persistent abdominal pain or repeated vomiting",
                    "Spontaneous bleeding from gums or nose",
                    "Drowsiness, confusion, or drop in urine output (< 4 times a day)"
                ]
            })
            return base

    # Malaria Path
    if "fever_intermittent_chills" in user_choices or "sym_profuse_sweating" in user_choices or "sym_intense_shiver" in user_choices:
        base.update({
            "recognized_condition": "Suspected Malaria (Plasmodial Infection)",
            "condition_type": "Parasitic Febrile Illness",
            "confidence_score": "86%",
            "urgency_level": "Moderate to High - Doctor Blood Smear Needed",
            "urgency_badge": "warning",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Symptom pattern shows cyclical fever paroxysms: cold stage (intense shivering), hot stage (high fever), and sweating stage with profound weakness.",
            "lifestyle_and_care": [
                "Undergo peripheral blood smear (PBS) and Malaria Rapid Diagnostic Test (RDT) urgently",
                "Keep patient warm during shivering stage with clean blankets, then remove heavy blankets during the fever spike",
                "Maintain electrolyte hydration with ORS and electrolyte fluids",
                "Do not delay antimalarial therapy once confirmed by doctor"
            ],
            "red_flags": ["Dark/blackish urine (blackwater fever)", "Extreme lethargy or delirium", "Jaundice (yellowing of eyes)"]
        })
        return base

    # Typhoid / Enteric Fever Path
    if "fever_continuous_step" in user_choices or "sym_constipation_diarrhea" in user_choices or "sym_coated_tongue" in user_choices:
        base.update({
            "recognized_condition": "Probable Typhoid (Enteric Fever)",
            "condition_type": "Bacterial Gastrointestinal Infection",
            "confidence_score": "84%",
            "urgency_level": "Moderate - Antibiotic Evaluation Required",
            "urgency_badge": "warning",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Characterized by step-ladder gradual fever elevation over days, coated tongue, dull frontal headache, and gastrointestinal involvement.",
            "lifestyle_and_care": [
                "Consult a physician for Blood Culture and Widal test verification",
                "Strict adherence to boiled and cooled water only; avoid raw salads or unpasteurized dairy",
                "Consume soft, bland, easily digestible food (khichdi, porridge, stewed fruits)",
                "Rest adequately to prevent intestinal strain"
            ],
            "red_flags": ["Severe acute abdominal tenderness", "Blood in stool", "High persistent fever unresponsive to antipyretics"]
        })
        return base

    # Acute Gastroenteritis / Food Poisoning Path
    if "cat_gastric" in user_choices or "gast_loose_motions" in user_choices or "sym_vomiting_food" in user_choices:
        base.update({
            "recognized_condition": "Acute Gastroenteritis / Infectious Diarrhea",
            "condition_type": "Gastrointestinal Infection",
            "confidence_score": "90%",
            "urgency_level": "Mild to Moderate - Focus on Hydration",
            "urgency_badge": "moderate",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Acute onset of frequent loose bowel movements, intestinal cramping, and nausea/vomiting, commonly triggered by viral pathogens or food contamination.",
            "lifestyle_and_care": [
                "Primary therapy: WHO-formula Oral Rehydration Salts (ORS) - sip 200ml slowly after each loose stool",
                "Maintain hydration with rice water, coconut water, and diluted buttermilk",
                "Adopt BRAT diet (Bananas, Rice, Applesauce, Toast); strictly avoid dairy, oily, and fried foods",
                "Rest digestive system; avoid solid heavy meals for 24 hours"
            ],
            "red_flags": ["Inability to keep any liquids down for > 12 hours", "Blood or black tarry appearance in stool", "Extreme dizziness upon standing"]
        })
        return base

    # GERD / Hyperacidity Path
    if "gast_upper_burning" in user_choices or "sym_empty_stomach" in user_choices or "sym_after_spicy" in user_choices:
        base.update({
            "recognized_condition": "Gastroesophageal Reflux (GERD) / Acid Peptic Disease",
            "condition_type": "Gastric Hyperacidity Disorder",
            "confidence_score": "92%",
            "urgency_level": "Mild - Manageable with Diet & Lifestyle",
            "urgency_badge": "mild",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Upper epigastric burning pain, retrosternal heartburn, and sour regurgitation triggered by diet, prolonged fasting, or recumbency.",
            "lifestyle_and_care": [
                "Eat smaller, frequent meals instead of heavy portions; never skip breakfast",
                "Avoid laying down for at least 2 to 3 hours following food intake",
                "Elevate the head of your bed by 6 inches while sleeping",
                "Eliminate irritants: tobacco, alcohol, citrus, tomatoes, caffeine, and deep-fried foods"
            ],
            "red_flags": ["Difficulty or pain when swallowing food", "Unexplained weight loss", "Black stools or vomiting coffee-ground material"]
        })
        return base

    # Acute Bronchitis / Chest Infection
    if "chest_cough_fever" in user_choices or "resp_wet_mucus" in user_choices or "sym_purulent_phlegm" in user_choices:
        base.update({
            "recognized_condition": "Acute Bronchitis / Lower Respiratory Infection",
            "condition_type": "Respiratory Inflammatory Condition",
            "confidence_score": "87%",
            "urgency_level": "Moderate - Monitor Breathing & Oxygen",
            "urgency_badge": "moderate",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Inflammation of bronchial airways causing productive cough with discolored phlegm, chest tightness, and low-grade febrile response.",
            "lifestyle_and_care": [
                "Warm steam inhalation 2 to 3 times a day for 10 minutes to loosen bronchial secretions",
                "Drink warm water, herbal teas with ginger and honey",
                "Avoid exposure to cold drafts, air conditioner direct blow, cigarette smoke, and pollution",
                "Monitor oxygen saturation (SpO2) with a pulse oximeter (> 95% is normal)"
            ],
            "red_flags": ["SpO2 dropping below 94%", "Noticeable shortness of breath while resting", "Coughing up blood streaks"]
        })
        return base

    # Strep Pharyngitis / Acute Tonsillitis
    if "resp_dry_throat" in user_choices or "sym_tonsil_spots" in user_choices or "sym_swollen_lymph" in user_choices:
        base.update({
            "recognized_condition": "Acute Pharyngo-Tonsillitis (Sore Throat Infection)",
            "condition_type": "Upper Respiratory Tract Infection",
            "confidence_score": "89%",
            "urgency_level": "Mild to Moderate - Doctor Exam Advised",
            "urgency_badge": "moderate",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Marked erythema and inflammation of the posterior pharynx and tonsils causing painful deglutition (swallowing) and cervical lymphadenopathy.",
            "lifestyle_and_care": [
                "Warm salt water gargles (1/2 teaspoon salt in 1 glass warm water) 3-4 times daily",
                "Warm soothing soups, herbal broths, and honey-lemon tea",
                "Vocal rest and avoiding very cold or acidic drinks",
                "If white patches or high fever persist for 48 hours, consult a physician for throat swab/antibiotic evaluation"
            ],
            "red_flags": ["Difficulty opening mouth (trismus)", "Severe difficulty swallowing even saliva", "Stridor or noisy breathing"]
        })
        return base

    # Allergic Rhinitis / Common Cold
    if "cat_respiratory" in user_choices or "resp_sneezing_head" in user_choices or "sym_dust_pollen" in user_choices:
        base.update({
            "recognized_condition": "Allergic Rhinitis / Acute Nasopharyngitis (Common Cold)",
            "condition_type": "Upper Respiratory Viral / Allergic Condition",
            "confidence_score": "92%",
            "urgency_level": "Mild - Self-Limiting Condition",
            "urgency_badge": "mild",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Nasal mucosa hyper-reactivity or viral infection resulting in rhinorrhea (runny nose), paroxysmal sneezing, nasal congestion, and mild fatigue.",
            "lifestyle_and_care": [
                "Saline nasal rinse / saline spray (Isotonic) to flush nasal passages",
                "Maintain good indoor humidity; avoid direct exposure to fans/blowers",
                "Drink warm fluids frequently; keep well-rested",
                "Wash pillowcases and avoid known dust or animal dander triggers"
            ],
            "red_flags": ["Severe localized facial/forehead pain (acute sinusitis)", "High fever developing after day 4", "Ear discharge or acute ear pain"]
        })
        return base

    # Migraine / Tension Headache
    if "cat_headache_body" in user_choices or "head_throbbing_oneside" in user_choices or "head_tight_band" in user_choices:
        is_migraine = "head_throbbing_oneside" in user_choices or "sym_nausea_light" in user_choices
        base.update({
            "recognized_condition": "Migraine Cephalea" if is_migraine else "Tension-Type Headache",
            "condition_type": "Neurological / Primary Headache Disorder",
            "confidence_score": "88%",
            "urgency_level": "Mild to Moderate - Rest in Dark Room",
            "urgency_badge": "mild",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Unilateral throbbing headache with photophobia/phonophobia (migraine) or bilateral pressing tightness linked with fatigue, stress, or posture.",
            "lifestyle_and_care": [
                "Rest in a quiet, dark, and well-ventilated room",
                "Apply a cold gel pack or cooling forehead strip to the temple or forehead",
                "Hydrate thoroughly; drink 500ml water immediately",
                "Take a break from all digital screens, blue light, and bright fluorescent lighting"
            ],
            "red_flags": ["Sudden 'thunderclap' headache reaching maximum intensity in seconds", "Headache accompanied by slurred speech, limb weakness, or vision loss", "Stiff neck preventing chin from touching chest"]
        })
        return base

    # Skin Rash / Urticaria / Allergy
    if "cat_skin_allergy" in user_choices or "skin_hives_urticaria" in user_choices:
        base.update({
            "recognized_condition": "Acute Urticaria (Hives) / Allergic Dermatitis",
            "condition_type": "Dermatological Allergic Reaction",
            "confidence_score": "87%",
            "urgency_level": "Mild to Moderate - Watch for Breathing Symptoms",
            "urgency_badge": "moderate",
            "identified_symptoms": selected_labels,
            "clinical_notes": "Transient pruritic erythematous wheals caused by mast cell histamine release following allergic or environmental exposure.",
            "lifestyle_and_care": [
                "Apply cool compresses or calamine lotion to soothe intense itching",
                "Wear loose, breathable cotton clothing; avoid synthetic fabrics and wool",
                "Take lukewarm or cool baths; avoid harsh scented soaps",
                "Avoid scratching to prevent secondary skin bacterial infections"
            ],
            "red_flags": ["Swelling of the lips, tongue, or throat (Angioedema)", "Any difficulty breathing, wheezing, or hoarse voice (Anaphylaxis - Seek ER instantly)"]
        })
        return base

    # Default General Viral Illness
    base.update({
        "recognized_condition": "Acute Viral Syndrome / Seasonal Viral Fever",
        "condition_type": "Systemic Febrile Illness",
        "confidence_score": "85%",
        "urgency_level": "Mild to Moderate - Supportive Care",
        "urgency_badge": "moderate",
        "identified_symptoms": selected_labels or ["Generalized fever", "Body aches", "Fatigue"],
        "clinical_notes": "Clinical profile indicates an acute viral illness causing systemic symptoms including malaise, temperature fluctuations, and generalized discomfort.",
        "lifestyle_and_care": [
            "Complete physical bed rest for at least 48 to 72 hours",
            "Liberal fluid intake (minimum 2.5 liters/day): water, fresh fruit juices, and warm soups",
            "Tepid sponging if temperature reaches or exceeds 101°F",
            "Maintain light, nutritious diet rich in vitamin C and easy proteins"
        ],
        "red_flags": ["Fever continuing beyond 4 days without reduction", "Shortness of breath or chest pain", "Persistent vomiting or inability to retain fluids"]
    })
    return base


def get_medicines_advice(summary: Dict[str, Any]) -> Dict[str, Any]:
    """Generates standard Over-The-Counter medical guidelines ONLY when explicitly requested by user."""
    condition = summary.get("recognized_condition", "")
    condition_lower = condition.lower()
    
    disclaimer = (
        "⚠️ CLINIX AI CLINICAL DISCLAIMER:\n"
        "These recommendations are for informational Over-The-Counter (OTC) symptomatic relief only. "
        "They do NOT constitute an official medical prescription. Prescription medicines (antibiotics, steroids, etc.) "
        "can only be prescribed by a licensed doctor. Consult a doctor near your locality before administering to pregnant individuals, children, or elderly patients."
    )

    if "dengue" in condition_lower:
        return {
            "condition": condition,
            "disclaimer": disclaimer,
            "contraindication_warning": "CRITICAL: Do NOT take Aspirin, Ibuprofen, Diclofenac, or other NSAIDs! They can severely impair platelet aggregation and cause fatal internal bleeding.",
            "otc_medications": [
                {
                    "name": "Paracetamol (Acetaminophen) 500mg - 650mg",
                    "purpose": "First-line antipyretic for fever reduction and bone/joint pain relief",
                    "dosage_guide": "1 tablet every 6 to 8 hours as needed for temperature > 100°F (Max 3 grams per 24 hours).",
                    "precautions": "Take after food. Avoid if having chronic liver disease. Do not combine with other Paracetamol-containing cold syrups."
                },
                {
                    "name": "Oral Rehydration Salts (ORS) - WHO Formula",
                    "purpose": "Essential to prevent plasma leakage and maintain vital circulating volume",
                    "dosage_guide": "Dissolve 1 sachet in exactly 1 Liter of clean drinking water. Sip continuously throughout the day (target 2-3 Liters total).",
                    "precautions": "Do not boil the prepared ORS solution. Consume within 24 hours of preparation."
                },
                {
                    "name": "Papaya Leaf Extract Tablets (Optional Supplement)",
                    "purpose": "Supportive herbal supplement traditionally used to aid platelet count stabilization",
                    "dosage_guide": "As per packaging instructions (typically 1 tablet twice daily after meals).",
                    "precautions": "Complementary only; not a replacement for medical platelet monitoring."
                }
            ],
            "next_step": "Please visit a nearby clinic to get a Complete Blood Count (CBC) test within 24 hours."
        }
    
    elif "malaria" in condition_lower:
        return {
            "condition": condition,
            "disclaimer": disclaimer,
            "contraindication_warning": "Antimalarial drugs (such as Artemisinin Combination Therapy or Chloroquine) strictly require laboratory confirmation and a doctor's prescription.",
            "otc_medications": [
                {
                    "name": "Paracetamol 650mg",
                    "purpose": "Symptomatic control of high fever spikes and body aches during hot stage",
                    "dosage_guide": "1 tablet every 6-8 hours with plenty of water (Maximum 3g/day).",
                    "precautions": "Never exceed recommended dosage to prevent hepatic toxicity."
                },
                {
                    "name": "ORS (Oral Rehydration Solution) / Electrolytes",
                    "purpose": "Replace heavy fluid and sodium loss incurred during the intense sweating phase",
                    "dosage_guide": "1 to 2 liters daily in divided sips.",
                    "precautions": "Ensure hygienic clean or boiled water is used."
                }
            ],
            "next_step": "Urgent doctor consultation is recommended for blood smear / rapid antigen test to prescribe targeted antimalarial drugs."
        }

    elif "gastroenteritis" in condition_lower or "diarrhea" in condition_lower:
        return {
            "condition": condition,
            "disclaimer": disclaimer,
            "contraindication_warning": "Avoid anti-motility drugs (like Loperamide) if you have high fever or blood in stool, as they can trap infectious bacteria in the gut.",
            "otc_medications": [
                {
                    "name": "Oral Rehydration Salts (ORS - WHO Formulation)",
                    "purpose": "Gold standard therapy to prevent and treat dehydration from loose stools",
                    "dosage_guide": "Drink 200ml to 300ml after each episode of loose stool or vomiting.",
                    "precautions": "Prepare in exactly 1 Liter water; do not mix in milk or sugary sodas."
                },
                {
                    "name": "Probiotic Capsules / Sachets (e.g., Saccharomyces boulardii / Lactobacillus)",
                    "purpose": "Restores beneficial gut flora and shortens diarrhea duration",
                    "dosage_guide": "1 sachet or capsule twice daily mixed in room temperature water or yogurt.",
                    "precautions": "Safe OTC digestive support; continue for 3-5 days."
                },
                {
                    "name": "Zinc Supplement 20mg",
                    "purpose": "Supports mucosal recovery and reduces diarrheal severity",
                    "dosage_guide": "1 tablet once daily for 7-10 days.",
                    "precautions": "Take with meals to prevent mild nausea."
                }
            ],
            "next_step": "If vomiting prevents you from retaining fluids or if stool contains blood, consult a nearby physician immediately for IV rehydration."
        }

    elif "gerd" in condition_lower or "acidity" in condition_lower:
        return {
            "condition": condition,
            "disclaimer": disclaimer,
            "contraindication_warning": "Antacids provide rapid temporary relief; long-term frequent symptoms require doctor evaluation for H. pylori or ulcer disease.",
            "otc_medications": [
                {
                    "name": "Antacid Suspension (Magaldrate + Simethicone / Gelusil / Digene)",
                    "purpose": "Rapid neutralization of excess stomach hydrochloric acid and gas relief",
                    "dosage_guide": "10ml - 15ml taken 30 to 60 minutes after meals and before bedtime as needed.",
                    "precautions": "Shake well before use. Do not take other oral medications within 2 hours of antacids."
                },
                {
                    "name": "Famotidine 20mg or Pantoprazole 40mg (OTC H2-blocker / PPI)",
                    "purpose": "Reduces daily stomach acid production to allow esophageal healing",
                    "dosage_guide": "1 tablet once daily, taken 30 minutes before morning breakfast with plain water.",
                    "precautions": "Use short term (up to 7-14 days). Consult a physician if symptoms persist."
                }
            ],
            "next_step": "Consult your local doctor if chest burning does not ease or is accompanied by difficulty swallowing."
        }

    elif "pharyng" in condition_lower or "throat" in condition_lower or "cold" in condition_lower:
        return {
            "condition": condition,
            "disclaimer": disclaimer,
            "contraindication_warning": "Most colds and sore throats are viral: antibiotics will NOT help and may cause adverse effects unless a doctor diagnoses bacterial strep.",
            "otc_medications": [
                {
                    "name": "Throat Lozenges (Amylmetacresol + Dichlorobenzyl alcohol / Strepsils)",
                    "purpose": "Topical soothing antiseptic for pharyngeal scratchiness and swallowing pain",
                    "dosage_guide": "Dissolve 1 lozenge slowly in mouth every 3 to 4 hours as needed (Max 6-8/day).",
                    "precautions": "Do not chew or swallow whole."
                },
                {
                    "name": "Cetirizine 10mg or Levocetirizine 5mg",
                    "purpose": "Reduces nasal congestion, excessive sneezing, and runny nose",
                    "dosage_guide": "1 tablet once daily at night before sleep.",
                    "precautions": "May cause mild drowsiness; avoid driving or operating heavy equipment."
                },
                {
                    "name": "Paracetamol 500mg",
                    "purpose": "Relieves sore throat ache, frontal headache, and feverish malaise",
                    "dosage_guide": "1 tablet every 6 to 8 hours as needed.",
                    "precautions": "Do not exceed 3000mg per day."
                },
                {
                    "name": "Saline Nasal Spray (Isotonic 0.9%)",
                    "purpose": "Clears nasal congestion naturally without rebound swelling",
                    "dosage_guide": "2 sprays in each nostril 3 to 4 times a day.",
                    "precautions": "Safe, non-habit forming."
                }
            ],
            "next_step": "If you notice high fever or white spots on the tonsils, contact a local doctor for physical examination."
        }

    return {
        "condition": condition,
        "disclaimer": disclaimer,
        "contraindication_warning": "Always check for allergies to medications before taking any tablet. Stay well hydrated.",
        "otc_medications": [
            {
                "name": "Paracetamol 500mg / 650mg",
                "purpose": "Safe first-line antipyretic for fever reduction and body pain relief",
                "dosage_guide": "1 tablet every 6-8 hours with water after food (Max 3g/24 hours).",
                "precautions": "Avoid alcohol consumption. Do not duplicate with multi-symptom cold medicines containing acetaminophen."
            },
            {
                "name": "Oral Rehydration Salts (ORS)",
                "purpose": "Replenishes essential electrolytes lost during illness or sweating",
                "dosage_guide": "Mix 1 sachet in 1 liter clean water; sip regularly.",
                "precautions": "Always maintain hygienic water source."
            },
            {
                "name": "Vitamin C (Ascorbic Acid 500mg) + Zinc",
                "purpose": "Nutritional immune support to aid natural recovery",
                "dosage_guide": "1 chewable tablet once daily after meal.",
                "precautions": "Drink ample water."
            }
        ],
        "next_step": "Please consult a registered physician in your locality for accurate physical diagnosis and prescription medications."
    }


# =========================================================================
# REAL GEMINI AI INTEGRATION (LLM Reasoning & Translation)
# =========================================================================

def query_gemini_api(prompt: str, system_instruction: str) -> Optional[str]:
    """Queries Google Gemini API synchronously with fallback handling."""
    api_key = get_api_key()
    if not api_key:
        return None

    model = CONFIG["gemini_model"]
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}]
            }
        ],
        "systemInstruction": {
            "parts": [{"text": system_instruction}]
        },
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json"
        }
    }

    try:
        with httpx.Client(timeout=12.0) as client:
            resp = client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                candidates = data.get("candidates", [])
                if candidates and "content" in candidates[0]:
                    parts = candidates[0]["content"].get("parts", [])
                    if parts and "text" in parts[0]:
                        return parts[0]["text"]
            else:
                logger.warning(f"Gemini API returned status {resp.status_code}: {resp.text}")
                return None
    except Exception as e:
        logger.error(f"Error querying Gemini API: {e}")
        return None


def translate_text_with_gemini(text: str, target_lang: str) -> str:
    """Translates a piece of text to target language via Gemini if API key is set."""
    if not text or target_lang == "en":
        return text
    api_key = get_api_key()
    if not api_key:
        return text

    target_lang_name = LANG_NAMES.get(target_lang, target_lang)
    prompt = f"Translate the following medical triage text naturally into {target_lang_name}. Return JSON: {{\"translated\": \"...\"}}.\nText: {text}"
    sys_inst = "You are a professional medical translator. Preserve clinical precision and respectful tone."
    res = query_gemini_api(prompt, sys_inst)
    if res:
        try:
            parsed = json.loads(res)
            return parsed.get("translated", text)
        except Exception:
            pass
    return text


def process_triage_step(
    history: List[Dict[str, Any]], 
    current_step: int, 
    selected_id: Any,
    patient: Optional[Dict[str, Any]] = None,
    language: str = "en"
) -> Dict[str, Any]:
    """
    Main triage handler:
    1. If user reached final check, compute diagnostic summary.
    2. If Gemini API is available and active, runs generative reasoning in the chosen language.
    3. Otherwise, navigates the clinical knowledge graph.
    """
    if current_step >= 3 and (isinstance(selected_id, str) and selected_id.startswith("sev_") or current_step >= 4):
        api_key = get_api_key()
        if api_key:
            lang_instruction = f"All text in the output JSON must be written in {LANG_NAMES.get(language, 'English')}." if language != "en" else ""
            patient_context = f"\nPatient details: {json.dumps(patient)}" if patient else ""

            prompt = f"""
            Analyze the following patient symptom triage history collected across multiple interactive rounds:
            {json.dumps(history, indent=2)}
            {patient_context}

            {lang_instruction}

            Produce a clinical diagnostic summary JSON strictly with this schema:
            {{
                "type": "summary",
                "recognized_condition": "Name of suspected disease or fever",
                "condition_type": "Category",
                "confidence_score": "Confidence percentage string e.g. 88%",
                "urgency_level": "Mild" or "Moderate" or "High / Urgent Doctor Attention",
                "urgency_badge": "mild" or "moderate" or "warning" or "emergency",
                "identified_symptoms": ["list", "of", "symptoms"],
                "clinical_notes": "2-3 sentences of clear medical assessment explaining why this condition is recognized.",
                "lifestyle_and_care": ["3-4 comforting non-medicinal steps: hydration, rest, cooling, isolation"],
                "red_flags": ["2-3 warning signs indicating patient must go to ER"],
                "medicine_status": "withheld_by_default",
                "medicines_available": true
            }}
            IMPORTANT RULE: Do NOT include medications in this summary. The medicine is withheld until explicitly requested.
            """
            system_inst = "You are CLINIX AI, an expert, calming medical diagnostic triage assistant. Provide precise, evidence-based triage JSON."
            gemini_res = query_gemini_api(prompt, system_inst)
            if gemini_res:
                try:
                    parsed = json.loads(gemini_res)
                    if parsed.get("recognized_condition"):
                        parsed["patient"] = patient or {}
                        parsed["language"] = language
                        return parsed
                except Exception as e:
                    logger.warning(f"Failed to parse Gemini summary JSON: {e}")

        # Fallback to Medical Decision Graph
        return determine_diagnosis(history, patient=patient, language=language)

    # Next step lookup from graph
    next_node = None
    if isinstance(selected_id, str) and selected_id in TRIAGE_GRAPH:
        next_node = TRIAGE_GRAPH[selected_id]
    elif isinstance(selected_id, list) and len(selected_id) > 0 and selected_id[0] in TRIAGE_GRAPH:
        next_node = TRIAGE_GRAPH[selected_id[0]]
    
    if next_node:
        return {
            "type": "question",
            "question": next_node["question"],
            "step": next_node.get("step", current_step + 1),
            "total_steps": 4,
            "is_multi_select": next_node.get("is_multi_select", False),
            "options": next_node.get("options", [])
        }

    # If we are at step 3, offer the final severity check step before diagnosis
    if current_step == 3:
        return {
            "type": "question",
            "question": SEVERITY_STEP["question"],
            "step": 4,
            "total_steps": 4,
            "is_multi_select": False,
            "options": SEVERITY_STEP["options"]
        }

    return determine_diagnosis(history, patient=patient, language=language)
