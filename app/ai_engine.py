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

NONE_OPTION = {"id": "opt_none", "label": "None of these", "icon": "✖️", "is_none": True}

# =========================================================================
# MEDICAL CLINICAL TRIAGE KNOWLEDGE GRAPH
# =========================================================================

TRIAGE_GRAPH = {
    "root": {
        "question_id": "q_root",
        "question": "Welcome to CLINIX AI Triage. What symptoms or discomfort are you experiencing?",
        "step": 1,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "cat_fever", "label": "High Fever & Chills", "icon": "🌡️", "desc": "Temperature spikes, shivering, weakness"},
            {"id": "cat_respiratory", "label": "Cough, Cold & Throat Pain", "icon": "🤧", "desc": "Sore throat, runny nose, congestion"},
            {"id": "cat_gastric", "label": "Stomach Pain, Vomiting & Nausea", "icon": "🤢", "desc": "Loose motions, abdominal cramps, acidity"},
            {"id": "cat_headache_body", "label": "Headache & Extreme Body Ache", "icon": "🤕", "desc": "Migraine, throbbing pain, fatigue"},
            {"id": "cat_chest_breathing", "label": "Chest Tightness & Breathing Issue", "icon": "🫁", "desc": "Shortness of breath, wheezing"},
            {"id": "cat_skin_allergy", "label": "Skin Rash, Itching & Hives", "icon": "🔴", "desc": "Red patches, welts, skin irritation"},
            NONE_OPTION
        ]
    },

    # ----------------- FEVER PATH -----------------
    "cat_fever": {
        "question_id": "q_cat_fever",
        "question": "How long have you had this fever, and what does the fever pattern feel like?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "fever_sudden_high", "label": "Sudden onset high fever (102°F+) with shivering", "icon": "⚡", "desc": "Started abruptly within 24-48 hours"},
            {"id": "fever_intermittent_chills", "label": "Intermittent fever with violent teeth-chattering chills & sweating", "icon": "❄️", "desc": "Comes and goes in periodic cycles"},
            {"id": "fever_continuous_step", "label": "Gradual continuous fever rising higher in the evenings", "icon": "📈", "desc": "Step-ladder rise over 3-7 days with dull headache"},
            {"id": "fever_mild_lingering", "label": "Mild low-grade fever (99°F - 100.5°F) with general fatigue", "icon": "⏳", "desc": "Has persisted for several days"},
            NONE_OPTION
        ]
    },
    "fever_sudden_high": {
        "question_id": "q_fever_sudden_high",
        "question": "Which of these specific symptoms accompany your high fever?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_retro_orbital", "label": "Intense pain behind the eyes & extreme joint/bone ache ('breakbone')", "icon": "👁️"},
            {"id": "sym_petechiae", "label": "Red pinhead spots on skin or mild gum bleeding", "icon": "🔴"},
            {"id": "sym_dry_cough", "label": "Dry cough, sore throat, and nasal congestion", "icon": "🤧"},
            {"id": "sym_stomach_nausea", "label": "Nausea, vomiting, or loss of appetite", "icon": "🤢"},
            NONE_OPTION
        ]
    },
    "fever_intermittent_chills": {
        "question_id": "q_fever_intermittent_chills",
        "question": "Do you notice any of these typical accompanying symptoms?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_profuse_sweating", "label": "Profuse drenching sweat after fever drops", "icon": "💦"},
            {"id": "sym_mosquito_exposure", "label": "Recent travel or exposure to mosquito bites", "icon": "🦟"},
            {"id": "sym_intense_shiver", "label": "Severe uncontrollable shivering prior to fever spike", "icon": "🥶"},
            {"id": "sym_bitter_taste", "label": "Bitter mouth taste and yellowish urine", "icon": "🟡"},
            NONE_OPTION
        ]
    },
    "fever_continuous_step": {
        "question_id": "q_fever_continuous_step",
        "question": "Are you experiencing any abdominal or stomach-related symptoms?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_constipation_diarrhea", "label": "Constipation early on, followed by loose motions or bloating", "icon": "🚽"},
            {"id": "sym_coated_tongue", "label": "Coated white tongue with loss of appetite", "icon": "👅"},
            {"id": "sym_dull_frontal_headache", "label": "Persistent frontal headache and deep exhaustion", "icon": "🤕"},
            {"id": "sym_street_food", "label": "Consumed outside/street food or untreated water recently", "icon": "🍲"},
            NONE_OPTION
        ]
    },
    "fever_mild_lingering": {
        "question_id": "q_fever_mild_lingering",
        "question": "What other issues are most prominent with this lingering low-grade fever?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_nasal_drip", "label": "Post-nasal drip, sinus pressure, and clear nasal discharge", "icon": "👃"},
            {"id": "sym_burning_urination", "label": "Burning sensation or frequent urge to urinate", "icon": "🚽"},
            {"id": "sym_night_sweats", "label": "Night sweats, dry cough, and unintentional weight loss", "icon": "🌙"},
            {"id": "sym_mild_throat", "label": "Mild scratchy throat and tiredness", "icon": "🥱"},
            NONE_OPTION
        ]
    },

    # ----------------- RESPIRATORY PATH -----------------
    "cat_respiratory": {
        "question_id": "q_cat_respiratory",
        "question": "What kind of cough or throat problem are you having?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "resp_dry_throat", "label": "Severe throat pain while swallowing with high fever", "icon": "🔥", "desc": "Tonsils may look swollen or red"},
            {"id": "resp_wet_mucus", "label": "Productive deep chest cough with yellow/green phlegm", "icon": "🫁", "desc": "Chest heaviness and wheezing sounds"},
            {"id": "resp_sneezing_head", "label": "Frequent sneezing, runny nose, and watery itchy eyes", "icon": "🤧", "desc": "Allergy or classic common cold"},
            NONE_OPTION
        ]
    },
    "resp_dry_throat": {
        "question_id": "q_resp_dry_throat",
        "question": "Which additional symptoms are present with your throat pain?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_swollen_lymph", "label": "Swollen tender neck lymph glands", "icon": "🟡"},
            {"id": "sym_tonsil_spots", "label": "White patches or pus pockets on tonsils", "icon": "⚪"},
            {"id": "sym_voice_loss", "label": "Hoarseness or temporary loss of voice", "icon": "🔇"},
            {"id": "sym_ear_pain", "label": "Referred pain to the ears when swallowing", "icon": "👂"},
            NONE_OPTION
        ]
    },
    "resp_wet_mucus": {
        "question_id": "q_resp_wet_mucus",
        "question": "Which of these apply to your productive chest cough?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_cough_under_week", "label": "Started less than 1 week ago after a cold", "icon": "📅"},
            {"id": "sym_cough_wheeze", "label": "Noticeable whistling or wheezing sound when breathing out", "icon": "🌬️"},
            {"id": "sym_chest_soreness", "label": "Soreness in chest muscles due to hard coughing", "icon": "🩹"},
            {"id": "sym_mild_fever", "label": "Associated with mild feverish feeling", "icon": "🌡️"},
            NONE_OPTION
        ]
    },
    "resp_sneezing_head": {
        "question_id": "q_resp_sneezing_head",
        "question": "Do any of these allergic or cold triggers match your situation?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_dust_pollen", "label": "Worsens around dust, pets, or morning weather change", "icon": "🌾"},
            {"id": "sym_nasal_block", "label": "Both nostrils blocked, sinus facial pressure", "icon": "👃"},
            {"id": "sym_no_fever", "label": "No significant fever, mostly sneezing and runny nose", "icon": "✅"},
            {"id": "sym_itching_palate", "label": "Itching in roof of mouth or inner ears", "icon": "👂"},
            NONE_OPTION
        ]
    },

    # ----------------- GASTRIC PATH -----------------
    "cat_gastric": {
        "question_id": "q_cat_gastric",
        "question": "What is the primary nature of your stomach discomfort?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "gast_loose_motions", "label": "Watery loose stools with stomach cramps & nausea", "icon": "🚽", "desc": "Frequent bathroom visits within the last 24 hrs"},
            {"id": "gast_upper_burning", "label": "Burning sensation in upper stomach & acid regurgitation", "icon": "🔥", "desc": "Heartburn, sour burps, worsened on empty stomach"},
            {"id": "gast_sharp_cramps", "label": "Sharp lower abdominal cramps with nausea and vomiting", "icon": "⚡", "desc": "Sudden intense colic pain"},
            NONE_OPTION
        ]
    },
    "gast_loose_motions": {
        "question_id": "q_gast_loose_motions",
        "question": "Select any other symptoms accompanying the loose motions:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_vomiting_food", "label": "Repeated vomiting or inability to keep water down", "icon": "🤮"},
            {"id": "sym_fever_chills_gastric", "label": "Mild fever or shivering alongside loose stools", "icon": "🌡️"},
            {"id": "sym_thirst_drymouth", "label": "Extreme thirst, dry mouth, or dark-colored urine", "icon": "💧"},
            {"id": "sym_recent_outside_food", "label": "Ate food from restaurant/street vendor in past 24-48 hrs", "icon": "🍔"},
            NONE_OPTION
        ]
    },
    "gast_upper_burning": {
        "question_id": "q_gast_upper_burning",
        "question": "When does this burning pain bother you most?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_empty_stomach", "label": "Worse on empty stomach or late at night", "icon": "🌙"},
            {"id": "sym_after_spicy", "label": "Triggered after consuming spicy, oily food, or tea/coffee", "icon": "🌶️"},
            {"id": "sym_nausea_bloating", "label": "Feeling uncomfortably full or bloated after small meals", "icon": "🎈"},
            {"id": "sym_relieved_antacid", "label": "Temporarily relieved by drinking cold milk or antacid syrup", "icon": "🥛"},
            NONE_OPTION
        ]
    },
    "gast_sharp_cramps": {
        "question_id": "q_gast_sharp_cramps",
        "question": "Which of these describe your pain and general condition?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_pain_lower_right", "label": "Severe pain localized specifically to the lower right abdomen", "icon": "⚠️"},
            {"id": "sym_fever_nausea", "label": "Fever accompanied by sudden nausea", "icon": "🌡️"},
            {"id": "sym_gas_passing", "label": "Pain comes in waves and eases slightly after passing gas", "icon": "💨"},
            {"id": "sym_pain_walking", "label": "Pain sharpens when coughing or walking", "icon": "🚶"},
            NONE_OPTION
        ]
    },

    # ----------------- HEADACHE & BODY ACHE -----------------
    "cat_headache_body": {
        "question_id": "q_cat_headache_body",
        "question": "How would you describe your headache or body pain?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "head_throbbing_oneside", "label": "Throbbing, pulsating pain on one side of the head with light sensitivity", "icon": "⚡", "desc": "Classic migraine pattern"},
            {"id": "head_tight_band", "label": "Dull, tight band-like pressure wrapping around forehead and neck", "icon": "🤕", "desc": "Tension headache due to stress or screen strain"},
            {"id": "head_fever_bodyache", "label": "Diffuse severe muscle/joint ache accompanied by feverish feeling", "icon": "🌡️", "desc": "Whole-body viral myalgia"},
            NONE_OPTION
        ]
    },
    "head_throbbing_oneside": {
        "question_id": "q_head_throbbing_oneside",
        "question": "Do you experience any of these sensory triggers or symptoms?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_nausea_light", "label": "Nausea, vomiting, or desire to lie in a dark, quiet room", "icon": "🌑"},
            {"id": "sym_visual_aura", "label": "Visual zigzag lines, flashes, or blind spots before pain started", "icon": "✨"},
            {"id": "sym_worsened_movement", "label": "Pain intensifies with routine physical movement like stairs", "icon": "🧗"},
            {"id": "sym_sound_sensitivity", "label": "Sensitivity to normal sounds and loud noises", "icon": "🔊"},
            NONE_OPTION
        ]
    },
    "head_tight_band": {
        "question_id": "q_head_tight_band",
        "question": "Which contributing factors are present?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_screen_strain", "label": "Prolonged screen time or lack of adequate sleep", "icon": "💻"},
            {"id": "sym_neck_stiffness", "label": "Tightness in neck and shoulder muscles", "icon": "💆"},
            {"id": "sym_stress_fatigue", "label": "High mental stress or anxiety over recent days", "icon": "🧠"},
            {"id": "sym_mild_dull", "label": "Constant dull ache without nausea or vomiting", "icon": "📉"},
            NONE_OPTION
        ]
    },
    "head_fever_bodyache": {
        "question_id": "q_head_fever_bodyache",
        "question": "What other viral symptoms are you feeling?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_eye_joint_pain", "label": "Pain behind eyes, backache, and heavy limb feeling", "icon": "👁️"},
            {"id": "sym_chills_weakness", "label": "Chills, extreme fatigue, inability to get out of bed", "icon": "🛌"},
            {"id": "sym_scratchy_throat", "label": "Mild throat irritation or dry cough", "icon": "🤧"},
            {"id": "sym_loss_taste", "label": "Dulled sense of taste or smell", "icon": "🍽️"},
            NONE_OPTION
        ]
    },

    # ----------------- CHEST & BREATHING -----------------
    "cat_chest_breathing": {
        "question_id": "q_cat_chest_breathing",
        "question": "What is the nature of your breathing difficulty or chest sensation?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "chest_wheeze_asthma", "label": "Wheezing sound, chest tightness triggered by cold air or dust", "icon": "🌬️", "desc": "History of asthma, bronchitis or allergies"},
            {"id": "chest_cough_fever", "label": "Shortness of breath accompanied by fever and deep chest cough", "icon": "🫁", "desc": "Suspected chest infection or pneumonia"},
            {"id": "chest_pressure_arm", "label": "Crushing chest tightness or heaviness radiating to left arm/jaw", "icon": "🚨", "desc": "URGENT: Cardiac alert requires immediate ER attention"},
            NONE_OPTION
        ]
    },
    "chest_wheeze_asthma": {
        "question_id": "q_chest_wheeze_asthma",
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_dry_night_cough", "label": "Cough that gets worse late at night or early morning", "icon": "🌙"},
            {"id": "sym_inhaler_relief", "label": "Relieved somewhat with bronchodilator / steam inhalation", "icon": "💨"},
            {"id": "sym_difficulty_exhaling", "label": "Takes noticeable effort to breathe out completely", "icon": "😮‍💨"},
            {"id": "sym_seasonal_recurrence", "label": "Happens every year during season change", "icon": "🍂"},
            NONE_OPTION
        ]
    },
    "chest_cough_fever": {
        "question_id": "q_chest_cough_fever",
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_purulent_phlegm", "label": "Thick rusty or yellowish-green sputum", "icon": "🧪"},
            {"id": "sym_pain_deep_breath", "label": "Sharp stabbing pain when taking a deep breath (pleuritic)", "icon": "🗡️"},
            {"id": "sym_rapid_breathing", "label": "Noticeably fast shallow breathing and high pulse", "icon": "⚡"},
            {"id": "sym_sweats_shivering", "label": "High fever with shaking chills", "icon": "🥶"},
            NONE_OPTION
        ]
    },
    "chest_pressure_arm": {
        "question_id": "q_chest_pressure_arm",
        "question": "Select any immediate critical symptoms present:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_sweat_lightheaded", "label": "Cold sweat, nausea, dizziness or fainting feeling", "icon": "😰"},
            {"id": "sym_radiating_pain", "label": "Pain spreading to neck, jaw, back, or one/both arms", "icon": "⚡"},
            {"id": "sym_breathless_rest", "label": "Shortness of breath even while sitting completely still", "icon": "🫁"},
            NONE_OPTION
        ]
    },

    # ----------------- SKIN & ALLERGY -----------------
    "cat_skin_allergy": {
        "question_id": "q_cat_skin_allergy",
        "question": "How does the skin rash or reaction appear?",
        "step": 2,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "skin_hives_urticaria", "label": "Raised red itchy wheals (hives) that shift locations quickly", "icon": "🔴", "desc": "Sudden allergic reaction / Urticaria"},
            {"id": "skin_fever_rash", "label": "Widespread fine red spots or rash accompanied by fever", "icon": "🌡️", "desc": "Suspected viral exanthem (Dengue, Measles, etc.)"},
            {"id": "skin_dry_scaly", "label": "Dry, red, itchy scaly patches in skin folds or hands", "icon": "🩹", "desc": "Eczema or Contact Dermatitis"},
            NONE_OPTION
        ]
    },
    "skin_hives_urticaria": {
        "question_id": "q_skin_hives_urticaria",
        "question": "Do you have any of these potential triggers or allergy warnings?",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_new_food_drug", "label": "Consumed a new food, seafood, nuts, or medication recently", "icon": "🦐"},
            {"id": "sym_lip_swelling", "label": "Mild swelling of lips, eyelids, or face (Angioedema)", "icon": "⚠️"},
            {"id": "sym_intense_itching", "label": "Severe itching worse at night or with heat", "icon": "🔥"},
            {"id": "sym_no_throat_tightness", "label": "Breathing and swallowing are normal (no throat tightness)", "icon": "✅"},
            NONE_OPTION
        ]
    },
    "skin_fever_rash": {
        "question_id": "q_skin_fever_rash",
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_high_body_temp", "label": "High temperature (>101°F) for past 2-4 days", "icon": "🌡️"},
            {"id": "sym_retro_orbital_rash", "label": "Severe joint pain and headache behind eyes", "icon": "👁️"},
            {"id": "sym_body_itching_late", "label": "Rash appeared as fever began to subside (recovery phase)", "icon": "⏳"},
            {"id": "sym_swollen_glands", "label": "Swollen glands or redness in eyes", "icon": "👀"},
            NONE_OPTION
        ]
    },
    "skin_dry_scaly": {
        "question_id": "q_skin_dry_scaly",
        "question": "Select accompanying symptoms:",
        "step": 3,
        "total_steps": 4,
        "is_multi_select": True,
        "options": [
            {"id": "sym_chemical_contact", "label": "Exposure to detergents, strong soaps, or chemicals", "icon": "🧴"},
            {"id": "sym_cracking_skin", "label": "Skin cracking, flaking, or occasional oozing", "icon": "🩹"},
            {"id": "sym_chronic_recurrence", "label": "Longstanding dry skin problem that flares up", "icon": "📅"},
            NONE_OPTION
        ]
    }
}

SEVERITY_STEP = {
    "question_id": "q_severity",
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
# MULTI-CONDITION SCORING CATALOG (ID-BASED + ENGLISH FALLBACKS)
# =========================================================================

CONDITIONS_CATALOG = [
    {
        "condition_id": "diag_dengue",
        "recognized_condition": "Suspected Dengue Fever (Arboviral Infection)",
        "condition_type_id": "type_vector_viral",
        "condition_type": "Vector-Borne Viral Fever",
        "urgency_id": "urg_moderate_cbc",
        "urgency_level": "Moderate - Needs CBC / Platelet Monitoring",
        "urgency_badge": "warning",
        "clinical_note_id": "note_dengue",
        "clinical_notes": "Patient reports sudden onset high fever with pain behind the eyes, severe joint/bone aches, or skin spots matching dengue fever patterns.",
        "care_ids": ["care_dengue_1", "care_dengue_2", "care_dengue_3", "care_dengue_4"],
        "lifestyle_and_care": [
            "Complete bed rest and sleep under mosquito netting",
            "Drink plenty of fluids: 2.5 to 3 liters daily (ORS, coconut water, clean water)",
            "Sponge forehead and body with lukewarm water if fever goes above 101°F (never use ice water)",
            "Visit a nearby clinic for a Complete Blood Count (CBC) and Dengue test"
        ],
        "red_flag_ids": ["rf_dengue_1", "rf_dengue_2", "rf_dengue_3"],
        "red_flags": [
            "Severe stomach pain or repeated vomiting",
            "Bleeding from gums or nose",
            "Extreme drowsiness or passing very little urine"
        ],
        "primary_signals": ["fever_sudden_high", "sym_retro_orbital", "sym_petechiae", "sym_retro_orbital_rash", "skin_fever_rash"],
        "supporting_signals": ["cat_fever", "fever", "sym_eye_joint_pain", "sym_high_body_temp", "sym_stomach_nausea"]
    },
    {
        "condition_id": "diag_malaria",
        "recognized_condition": "Suspected Malaria (Plasmodial Infection)",
        "condition_type_id": "type_parasitic_fever",
        "condition_type": "Parasitic Febrile Illness",
        "urgency_id": "urg_high_smear",
        "urgency_level": "Moderate to High - Doctor Blood Test Needed",
        "urgency_badge": "warning",
        "clinical_note_id": "note_malaria",
        "clinical_notes": "Fever coming in cycles with strong shaking chills followed by heavy sweating strongly suggests malaria.",
        "care_ids": ["care_malaria_1", "care_malaria_2", "care_malaria_3", "care_malaria_4"],
        "lifestyle_and_care": [
            "Get a malaria blood test at the nearest clinic right away",
            "Use clean blankets during chills, then remove heavy covers when fever rises",
            "Drink ORS and clean water frequently to replace sweat loss",
            "Start doctor-prescribed malaria medicine without delay after testing"
        ],
        "red_flag_ids": ["rf_malaria_1", "rf_malaria_2", "rf_malaria_3"],
        "red_flags": [
            "Dark tea-colored or blackish urine",
            "Extreme confusion or fainting",
            "Yellow eyes or skin (jaundice)"
        ],
        "primary_signals": ["fever_intermittent_chills", "sym_profuse_sweating", "sym_intense_shiver"],
        "supporting_signals": ["cat_fever", "fever", "sym_mosquito_exposure", "sym_bitter_taste"]
    },
    {
        "condition_id": "diag_typhoid",
        "recognized_condition": "Probable Typhoid (Enteric Fever)",
        "condition_type_id": "type_bacterial_gi",
        "condition_type": "Bacterial Gastrointestinal Infection",
        "urgency_id": "urg_moderate_antibiotic",
        "urgency_level": "Moderate - Doctor Evaluation Required",
        "urgency_badge": "warning",
        "clinical_note_id": "note_typhoid",
        "clinical_notes": "Gradual fever rising in the evenings with coated tongue, stomach discomfort, and tiredness points toward typhoid fever.",
        "care_ids": ["care_typhoid_1", "care_typhoid_2", "care_typhoid_3", "care_typhoid_4"],
        "lifestyle_and_care": [
            "Consult a doctor for blood test verification",
            "Drink only boiled and cooled clean water; avoid street food and raw salads",
            "Eat soft, light, easily digestible food like khichdi or porridge",
            "Take full physical rest to help your stomach heal"
        ],
        "red_flag_ids": ["rf_typhoid_1", "rf_typhoid_2", "rf_typhoid_3"],
        "red_flags": [
            "Sharp severe stomach pain",
            "Blood in stool",
            "High fever not coming down after 3-4 days"
        ],
        "primary_signals": ["fever_continuous_step", "sym_constipation_diarrhea", "sym_coated_tongue", "sym_street_food"],
        "supporting_signals": ["cat_fever", "fever", "sym_dull_frontal_headache", "stomach_pain"]
    },
    {
        "condition_id": "diag_uti",
        "recognized_condition": "Suspected Urinary Tract Infection (UTI)",
        "condition_type_id": "type_urinary",
        "condition_type": "Urinary Tract Infection",
        "urgency_id": "urg_moderate",
        "urgency_level": "Moderate - Doctor Checkup Advised",
        "urgency_badge": "moderate",
        "clinical_note_id": "note_uti",
        "clinical_notes": "Burning pain or frequent urge to pass urine along with lingering low-grade fever or tiredness indicates a possible urinary tract infection.",
        "care_ids": ["care_uti_1", "care_uti_2", "care_uti_3"],
        "lifestyle_and_care": [
            "Drink plenty of clean water throughout the day to flush bacteria",
            "Do not hold urine for long periods",
            "Visit a nearby clinic for a simple urine test and doctor prescription"
        ],
        "red_flag_ids": ["rf_uti_1", "rf_uti_2"],
        "red_flags": [
            "Severe lower back or side pain with high fever",
            "Blood visible in urine"
        ],
        "primary_signals": ["sym_burning_urination", "urine_problem"],
        "supporting_signals": ["fever_mild_lingering", "fever"]
    },
    {
        "condition_id": "diag_gastro",
        "recognized_condition": "Acute Gastroenteritis / Stomach Infection",
        "condition_type_id": "type_gi_infection",
        "condition_type": "Stomach & Digestive Infection",
        "urgency_id": "urg_moderate_hydration",
        "urgency_level": "Mild to Moderate - Focus on Hydration",
        "urgency_badge": "moderate",
        "clinical_note_id": "note_gastro",
        "clinical_notes": "Frequent watery stools, cramps, and vomiting commonly happen due to stomach infection or spoiled food/water.",
        "care_ids": ["care_gastro_1", "care_gastro_2", "care_gastro_3", "care_gastro_4"],
        "lifestyle_and_care": [
            "Drink ORS (Oral Rehydration Solution) slowly after every loose stool",
            "Sip rice water, coconut water, or plain buttermilk regularly",
            "Eat plain soft foods (banana, soft rice, toast); avoid milk, oily, and spicy food",
            "Rest your stomach and avoid heavy meals for 24 hours"
        ],
        "red_flag_ids": ["rf_gastro_1", "rf_gastro_2", "rf_gastro_3"],
        "red_flags": [
            "Cannot keep water down for more than 12 hours",
            "Blood or black color in stool",
            "Severe dizziness or very dry mouth"
        ],
        "primary_signals": ["gast_loose_motions", "sym_vomiting_food", "loose_stools", "sym_thirst_drymouth"],
        "supporting_signals": ["cat_gastric", "stomach_pain", "sym_fever_chills_gastric", "sym_recent_outside_food"]
    },
    {
        "condition_id": "diag_gerd",
        "recognized_condition": "Acid Reflux / Acidity (GERD)",
        "condition_type_id": "type_acidity",
        "condition_type": "Stomach Acidity Condition",
        "urgency_id": "urg_mild_diet",
        "urgency_level": "Mild - Manageable with Diet & Rest",
        "urgency_badge": "mild",
        "clinical_note_id": "note_gerd",
        "clinical_notes": "Upper stomach burning, sour burps, and discomfort after spicy meals or on an empty stomach indicate gastric acidity.",
        "care_ids": ["care_gerd_1", "care_gerd_2", "care_gerd_3", "care_gerd_4"],
        "lifestyle_and_care": [
            "Eat smaller meals on time; do not stay hungry for long hours",
            "Do not lie down flat for 2 hours right after eating",
            "Keep your head slightly raised with a pillow while sleeping",
            "Avoid spicy, oily foods, tea/coffee, tobacco, and alcohol"
        ],
        "red_flag_ids": ["rf_gerd_1", "rf_gerd_2"],
        "red_flags": [
            "Difficulty or pain while swallowing food",
            "Black stools or vomiting dark material"
        ],
        "primary_signals": ["gast_upper_burning", "sym_empty_stomach", "sym_after_spicy", "sym_relieved_antacid"],
        "supporting_signals": ["cat_gastric", "stomach_pain", "sym_nausea_bloating"]
    },
    {
        "condition_id": "diag_bronchitis",
        "recognized_condition": "Acute Bronchitis / Chest Infection",
        "condition_type_id": "type_resp_infection",
        "condition_type": "Chest & Breathing Infection",
        "urgency_id": "urg_moderate_spo2",
        "urgency_level": "Moderate - Monitor Breathing",
        "urgency_badge": "moderate",
        "clinical_note_id": "note_bronchitis",
        "clinical_notes": "Deep chest cough with phlegm, chest soreness, or mild fever indicates airway inflammation or chest infection.",
        "care_ids": ["care_bronchitis_1", "care_bronchitis_2", "care_bronchitis_3", "care_bronchitis_4"],
        "lifestyle_and_care": [
            "Take warm steam inhalation 2-3 times daily to clear chest mucus",
            "Drink warm water or ginger-honey warm drinks",
            "Stay away from smoke, dust, and cold wind",
            "Monitor breathing comfort and check oxygen level if available"
        ],
        "red_flag_ids": ["rf_bronchitis_1", "rf_bronchitis_2", "rf_bronchitis_3"],
        "red_flags": [
            "Shortness of breath even while resting",
            "Blood streaks in cough sputum",
            "Oxygen level below 94% or fast shallow breathing"
        ],
        "primary_signals": ["chest_cough_fever", "resp_wet_mucus", "sym_purulent_phlegm", "sym_pain_deep_breath", "sym_rapid_breathing"],
        "supporting_signals": ["cough_cold", "sym_cough_under_week", "sym_chest_soreness", "sym_sweats_shivering", "sym_cough_wheeze"]
    },
    {
        "condition_id": "diag_asthma",
        "recognized_condition": "Asthma / Allergic Airway Tightness",
        "condition_type_id": "type_airway",
        "condition_type": "Breathing & Airway Condition",
        "urgency_id": "urg_moderate_breathing",
        "urgency_level": "Moderate - Doctor Checkup Advised",
        "urgency_badge": "moderate",
        "clinical_note_id": "note_asthma",
        "clinical_notes": "Whistling wheeze sound, chest tightness, and night cough triggered by dust or cold air suggest allergic airway tightening or asthma.",
        "care_ids": ["care_asthma_1", "care_asthma_2", "care_asthma_3"],
        "lifestyle_and_care": [
            "Sit upright and breathe slowly; avoid lying flat",
            "Stay away from dust, smoke, and strong smells",
            "Use your prescribed inhaler if you already have one, and consult a doctor"
        ],
        "red_flag_ids": ["rf_asthma_1", "rf_asthma_2"],
        "red_flags": [
            "Difficulty speaking full sentences due to breathlessness",
            "Bluish lips or fingers"
        ],
        "primary_signals": ["chest_wheeze_asthma", "sym_dry_night_cough", "sym_inhaler_relief", "sym_difficulty_exhaling"],
        "supporting_signals": ["cat_chest_breathing", "breathlessness", "sym_seasonal_recurrence", "sym_cough_wheeze", "cond_asthma"]
    },
    {
        "condition_id": "diag_pharyngitis",
        "recognized_condition": "Throat Infection / Tonsillitis",
        "condition_type_id": "type_uri",
        "condition_type": "Upper Throat Infection",
        "urgency_id": "urg_mild_moderate",
        "urgency_level": "Mild to Moderate - Doctor Exam Advised",
        "urgency_badge": "moderate",
        "clinical_note_id": "note_pharyngitis",
        "clinical_notes": "Painful swallowing, swollen neck glands, or white spots on tonsils indicate a throat/tonsil infection.",
        "care_ids": ["care_throat_1", "care_throat_2", "care_throat_3", "care_throat_4"],
        "lifestyle_and_care": [
            "Gargle with warm salt water 3-4 times a day",
            "Drink warm liquids, soups, or warm water with honey",
            "Rest your voice and avoid icy or sour drinks",
            "See a doctor if high fever or white throat spots last over 2 days"
        ],
        "red_flag_ids": ["rf_throat_1", "rf_throat_2"],
        "red_flags": [
            "Difficulty opening mouth or swallowing saliva",
            "Noisy or strained breathing"
        ],
        "primary_signals": ["resp_dry_throat", "sym_tonsil_spots", "sym_swollen_lymph", "sym_voice_loss"],
        "supporting_signals": ["cat_respiratory", "cough_cold", "sym_ear_pain", "sym_mild_throat"]
    },
    {
        "condition_id": "diag_cold_allergy",
        "recognized_condition": "Common Cold / Nasal Allergy",
        "condition_type_id": "type_uri_allergy",
        "condition_type": "Mild Cold or Allergy",
        "urgency_id": "urg_mild",
        "urgency_level": "Mild - Home Care & Rest",
        "urgency_badge": "mild",
        "clinical_note_id": "note_cold",
        "clinical_notes": "Frequent sneezing, runny or blocked nose, and itchy eyes without high fever are typical signs of a mild cold or dust allergy.",
        "care_ids": ["care_cold_1", "care_cold_2", "care_cold_3"],
        "lifestyle_and_care": [
            "Use clean saline water nasal drops or steam to open blocked nose",
            "Drink warm fluids frequently and take good rest",
            "Keep away from dust, smoke, and direct cold fan air"
        ],
        "red_flag_ids": ["rf_cold_1", "rf_cold_2"],
        "red_flags": [
            "Severe pain in forehead or cheeks",
            "High fever starting after 3-4 days or sharp ear pain"
        ],
        "primary_signals": ["resp_sneezing_head", "sym_dust_pollen", "sym_nasal_block", "sym_no_fever"],
        "supporting_signals": ["cat_respiratory", "cough_cold", "sym_itching_palate", "sym_nasal_drip", "sym_dry_cough"]
    },
    {
        "condition_id": "diag_migraine",
        "recognized_condition": "Migraine Headache",
        "condition_type_id": "type_headache",
        "condition_type": "Headache Disorder",
        "urgency_id": "urg_mild_rest",
        "urgency_level": "Mild to Moderate - Rest in Quiet Room",
        "urgency_badge": "mild",
        "clinical_note_id": "note_migraine",
        "clinical_notes": "Throbbing pain on one side of the head with sensitivity to bright light, loud sounds, or nausea fits a migraine pattern.",
        "care_ids": ["care_head_1", "care_head_2", "care_head_3"],
        "lifestyle_and_care": [
            "Rest in a dark, quiet, cool room with eyes closed",
            "Place a cool damp cloth on your forehead",
            "Drink plenty of water and stay away from mobile or TV screens"
        ],
        "red_flag_ids": ["rf_head_1", "rf_head_2"],
        "red_flags": [
            "Sudden extreme headache starting within seconds",
            "Weakness in arms/legs, slurred speech, or stiff neck"
        ],
        "primary_signals": ["head_throbbing_oneside", "sym_nausea_light", "sym_visual_aura", "sym_sound_sensitivity"],
        "supporting_signals": ["cat_headache_body", "headache", "sym_worsened_movement"]
    },
    {
        "condition_id": "diag_tension_headache",
        "recognized_condition": "Tension / Stress Headache",
        "condition_type_id": "type_headache",
        "condition_type": "Muscle & Strain Headache",
        "urgency_id": "urg_mild",
        "urgency_level": "Mild - Rest & Hydration",
        "urgency_badge": "mild",
        "clinical_note_id": "note_tension_head",
        "clinical_notes": "Dull tight pressure around forehead and neck caused by lack of sleep, stress, or tiredness.",
        "care_ids": ["care_head_1", "care_head_2", "care_head_3"],
        "lifestyle_and_care": [
            "Take a break from screens and rest in a calm space",
            "Gently massage neck and shoulder muscles and drink water",
            "Get proper sleep and check blood pressure if headaches recur"
        ],
        "red_flag_ids": ["rf_head_1", "rf_head_2"],
        "red_flags": [
            "Sudden extreme headache starting within seconds",
            "Weakness in arms/legs, slurred speech, or stiff neck"
        ],
        "primary_signals": ["head_tight_band", "sym_screen_strain", "sym_neck_stiffness", "sym_stress_fatigue"],
        "supporting_signals": ["cat_headache_body", "headache", "sym_mild_dull", "bp_check"]
    },
    {
        "condition_id": "diag_urticaria",
        "recognized_condition": "Skin Allergy / Hives (Urticaria)",
        "condition_type_id": "type_skin_allergy",
        "condition_type": "Allergic Skin Reaction",
        "urgency_id": "urg_moderate_watch",
        "urgency_level": "Mild to Moderate - Watch for Breathing Signs",
        "urgency_badge": "moderate",
        "clinical_note_id": "note_urticaria",
        "clinical_notes": "Raised itchy red bumps/hives on the skin often triggered by a new food, medicine, or dust exposure.",
        "care_ids": ["care_skin_1", "care_skin_2", "care_skin_3"],
        "lifestyle_and_care": [
            "Apply a cool wet cloth or soothing calamine lotion on itchy areas",
            "Wear loose, soft cotton clothes and avoid scratching",
            "Stop any new suspected food or cosmetic product and ask a doctor"
        ],
        "red_flag_ids": ["rf_skin_1", "rf_skin_2"],
        "red_flags": [
            "Swelling of lips, tongue, or eyelids",
            "Any trouble breathing or tightness in throat (Go to hospital immediately)"
        ],
        "primary_signals": ["skin_hives_urticaria", "sym_new_food_drug", "sym_intense_itching", "sym_lip_swelling"],
        "supporting_signals": ["cat_skin_allergy", "skin_problem"]
    },
    {
        "condition_id": "diag_eczema",
        "recognized_condition": "Dry Skin Rash / Contact Dermatitis",
        "condition_type_id": "type_skin_allergy",
        "condition_type": "Skin Irritation",
        "urgency_id": "urg_mild",
        "urgency_level": "Mild - Skin Care & Doctor Review",
        "urgency_badge": "mild",
        "clinical_note_id": "note_eczema",
        "clinical_notes": "Dry, scaly, or red patches after contact with soaps, detergents, or ongoing dryness suggest contact dermatitis or eczema.",
        "care_ids": ["care_skin_1", "care_skin_2", "care_skin_3"],
        "lifestyle_and_care": [
            "Avoid harsh soaps or detergents on the affected skin",
            "Keep skin moisturized with plain, unscented moisturizer or coconut oil",
            "Do not scratch; consult a skin doctor if cracks ooze"
        ],
        "red_flag_ids": ["rf_skin_1", "rf_skin_2"],
        "red_flags": [
            "Swelling of lips, tongue, or eyelids",
            "Pus, spreading redness, or fever with skin sores"
        ],
        "primary_signals": ["skin_dry_scaly", "sym_chemical_contact", "sym_cracking_skin", "sym_chronic_recurrence"],
        "supporting_signals": ["cat_skin_allergy", "skin_problem"]
    },
    {
        "condition_id": "diag_viral",
        "recognized_condition": "Seasonal Viral Fever / Body Ache",
        "condition_type_id": "type_viral_general",
        "condition_type": "General Viral Illness",
        "urgency_id": "urg_mild_moderate",
        "urgency_level": "Mild to Moderate - Rest & Fluids",
        "urgency_badge": "moderate",
        "clinical_note_id": "note_viral",
        "clinical_notes": "Fever, body pain, tiredness, or mild throat irritation commonly indicate a seasonal viral illness.",
        "care_ids": ["care_viral_1", "care_viral_2", "care_viral_3"],
        "lifestyle_and_care": [
            "Take complete rest for 2-3 days",
            "Drink plenty of clean water, soups, and ORS",
            "Use lukewarm water sponging if fever feels very high"
        ],
        "red_flag_ids": ["rf_viral_1", "rf_viral_2", "rf_viral_3"],
        "red_flags": [
            "Fever lasting more than 4 days without dropping",
            "Shortness of breath or chest pain",
            "Continuous vomiting or inability to drink fluids"
        ],
        "primary_signals": ["head_fever_bodyache", "sym_chills_weakness", "sym_eye_joint_pain"],
        "supporting_signals": ["cat_fever", "fever", "weakness", "body_pain", "sym_scratchy_throat"]
    }
]


# =========================================================================
# CLINICAL DIAGNOSTIC DECISION ENGINE
# =========================================================================

def _collect_all_selected_ids(history: List[Dict[str, Any]], patient: Optional[Dict[str, Any]]) -> tuple:
    """Collects all selected IDs and labels across history and patient intake fields."""
    user_choices: List[str] = []
    selected_labels: List[str] = []

    for h in history:
        choices = h.get("selected", [])
        if isinstance(choices, list):
            for c in choices:
                if c and c not in user_choices:
                    user_choices.append(c)
        elif choices:
            if choices not in user_choices:
                user_choices.append(choices)

        lbls = h.get("selected_labels", [])
        if isinstance(lbls, list):
            for l in lbls:
                if l and l not in selected_labels:
                    selected_labels.append(l)
        elif lbls:
            if lbls not in selected_labels:
                selected_labels.append(lbls)

    extra_ids: List[str] = []
    if patient:
        cc = patient.get("chief_complaints") or patient.get("chief_complaint")
        if isinstance(cc, list):
            extra_ids.extend([x for x in cc if x])
        elif isinstance(cc, str) and cc:
            extra_ids.append(cc)

        for field in ("existing_conditions", "allergies", "current_medicines"):
            val = patient.get(field)
            if isinstance(val, list):
                extra_ids.extend([x for x in val if x])
            elif isinstance(val, str) and val:
                extra_ids.append(val)

    all_ids = list(dict.fromkeys(user_choices + extra_ids))
    return user_choices, selected_labels, all_ids


def determine_diagnosis(history: List[Dict[str, Any]], patient: Optional[Dict[str, Any]] = None, language: str = "en") -> Dict[str, Any]:
    """
    Analyzes ALL collected symptom selections across steps using a multi-condition
    weighted scoring algorithm plus rule-based red-flag emergency checks.
    Returns stable IDs for all fields alongside English fallback text.
    """
    user_choices, selected_labels, all_ids = _collect_all_selected_ids(history, patient)
    none_ids = {"opt_none", "cond_none", "allergy_none", "curr_med_none", "medical_history"}

    # Clean symptom IDs list for summary chips
    symptom_ids = [
        sid for sid in user_choices
        if sid not in none_ids and not str(sid).startswith("sev_") and not str(sid).startswith("cond_")
        and not str(sid).startswith("allergy_") and not str(sid).startswith("curr_med_")
    ]

    all_id_set = set(all_ids) - none_ids

    # Base payload structure
    base: Dict[str, Any] = {
        "type": "summary",
        "patient": patient or {},
        "language": language,
        "lang": language,
        "medicine_status": "withheld_by_default",
        "medicines_available": True,
        "identified_symptom_ids": symptom_ids,
        "identified_symptoms": selected_labels,
        "disclaimer_id": "summary_disclaimer",
        "disclaimer": "This is not a medical diagnosis. Please consult a doctor.",
        "red_flag_triggered": False
    }

    if language != "en" and not get_api_key():
        base["translation_note_id"] = "translation_note_builtin"
        base["translation_note"] = f"Translated using built-in {LANG_NAMES.get(language, language)} medical guide."

    # 1. Check Red-Flag Emergency Combinations across ALL selected IDs
    has_cardiac_flag = (
        "chest_pressure_arm" in all_id_set
        or "sym_radiating_pain" in all_id_set
        or ("sym_sweat_lightheaded" in all_id_set and (
            "chest_pain" in all_id_set or "cat_chest_breathing" in all_id_set or "breathlessness" in all_id_set
        ))
        or ("chest_pain" in all_id_set and (
            "breathlessness" in all_id_set or "sym_breathless_rest" in all_id_set or "sev_urgent" in all_id_set
        ))
    )

    if has_cardiac_flag:
        base.update({
            "red_flag_triggered": True,
            "condition_id": "diag_cardiac",
            "recognized_condition": "URGENT: Possible Cardiac / Emergency Chest Alert",
            "condition_type_id": "type_emergency_cardiac",
            "condition_type": "Emergency Heart / Chest Condition",
            "confidence_id": "conf_urgent",
            "confidence_score": "Urgent",
            "urgency_id": "urg_emergency",
            "urgency_level": "Emergency - Go to Hospital Now",
            "urgency_badge": "emergency",
            "clinical_note_id": "note_cardiac",
            "clinical_notes": "Chest pain or pressure with sweating, radiating pain, or breathlessness requires emergency hospital checkup immediately.",
            "care_ids": ["care_cardiac_1", "care_cardiac_2", "care_cardiac_3", "care_cardiac_4"],
            "lifestyle_and_care": [
                "Call emergency ambulance (108 / 112) right away",
                "Sit down calmly and do not walk or exert yourself",
                "Loosen tight clothes around your chest and neck",
                "Keep someone nearby until medical help arrives"
            ],
            "red_flag_ids": ["rf_cardiac_1", "rf_cardiac_2", "rf_cardiac_3"],
            "red_flags": [
                "Fainting or losing consciousness",
                "Chest pain lasting more than 5 minutes",
                "Cold sweat or severe breathlessness"
            ],
            "medicines_available": False,
            "emergency_notice_id": "emerg_no_otc",
            "emergency_notice": "Do NOT take self-medication. Seek emergency hospital care immediately."
        })
        return base

    # Severe Allergic Anaphylaxis Check
    if "sym_lip_swelling" in all_id_set and (
        "breathlessness" in all_id_set or "sym_breathless_rest" in all_id_set or "sev_urgent" in all_id_set
    ):
        base.update({
            "red_flag_triggered": True,
            "condition_id": "diag_anaphylaxis",
            "recognized_condition": "URGENT: Severe Allergic Reaction (Anaphylaxis)",
            "condition_type_id": "type_emergency_allergy",
            "condition_type": "Emergency Allergic Reaction",
            "confidence_id": "conf_urgent",
            "confidence_score": "Urgent",
            "urgency_id": "urg_emergency",
            "urgency_level": "Emergency - Go to Hospital Now",
            "urgency_badge": "emergency",
            "clinical_note_id": "note_anaphylaxis",
            "clinical_notes": "Lip or face swelling combined with breathing difficulty can be a severe allergic emergency. Immediate hospital care is needed.",
            "care_ids": ["care_cardiac_1", "care_cardiac_2"],
            "lifestyle_and_care": [
                "Call emergency ambulance (108 / 112) right away",
                "Sit upright to ease breathing and stay with someone"
            ],
            "red_flag_ids": ["rf_skin_1", "rf_skin_2"],
            "red_flags": [
                "Swelling of tongue or throat",
                "Wheezing or trouble speaking"
            ],
            "medicines_available": False,
            "emergency_notice_id": "emerg_no_otc",
            "emergency_notice": "Do NOT wait. Go to the nearest hospital immediately."
        })
        return base

    # Acute Appendicitis Alert
    if "sym_pain_lower_right" in all_id_set and (
        "sym_pain_walking" in all_id_set or "sym_fever_nausea" in all_id_set or "sev_urgent" in all_id_set
    ):
        base.update({
            "red_flag_triggered": True,
            "condition_id": "diag_appendicitis",
            "recognized_condition": "URGENT: Possible Appendicitis (Lower Right Belly Pain)",
            "condition_type_id": "type_surgical_urgent",
            "condition_type": "Urgent Abdominal Condition",
            "confidence_id": "conf_high_priority",
            "confidence_score": "High Priority",
            "urgency_id": "urg_high_doctor",
            "urgency_level": "High / Urgent - See Doctor Today",
            "urgency_badge": "warning",
            "clinical_note_id": "note_appendicitis",
            "clinical_notes": "Sharp pain in the lower right belly that worsens on walking or coughing with fever/nausea needs urgent doctor examination.",
            "care_ids": ["care_append_1", "care_append_2"],
            "lifestyle_and_care": [
                "Visit a clinic or hospital today for physical checkup",
                "Do not take strong painkillers or eat heavy food before the doctor sees you"
            ],
            "red_flag_ids": ["rf_typhoid_1", "rf_gastro_1"],
            "red_flags": [
                "Belly becoming hard or extremely painful",
                "High fever or repeated vomiting"
            ],
            "medicines_available": False
        })
        return base

    # 2. Weighted Multi-Condition Scoring across all selected symptoms
    scored: List[tuple] = []
    for cond in CONDITIONS_CATALOG:
        p_matches = sum(1 for sig in cond["primary_signals"] if sig in all_id_set)
        s_matches = sum(1 for sig in cond["supporting_signals"] if sig in all_id_set)
        score = (p_matches * 3) + s_matches
        if score > 0:
            scored.append((score, p_matches, cond))

    scored.sort(key=lambda item: (item[0], item[1]), reverse=True)

    if scored:
        best_score, _, best = scored[0]
        confidence = min(94, 72 + (best_score * 3))
        if len(scored) > 1:
            second_score, _, second = scored[1]
            # Mention second condition if very close
            if second_score >= 3 and second_score >= best_score * 0.72 and second["condition_id"] != best["condition_id"]:
                base["secondary_condition_id"] = second["condition_id"]
                base["secondary_condition"] = second["recognized_condition"]
    else:
        best = next(c for c in CONDITIONS_CATALOG if c["condition_id"] == "diag_viral")
        confidence = 80

    # Check other red flags (e.g. chest pain, breathlessness, sev_urgent, bleeding spots)
    if any(x in all_id_set for x in {"chest_pain", "breathlessness", "sev_urgent", "sym_petechiae", "sym_rapid_breathing"}):
        base["red_flag_triggered"] = True

    urgency_badge = best["urgency_badge"]
    urgency_id = best["urgency_id"]
    urgency_level = best["urgency_level"]
    if "sev_urgent" in all_id_set and urgency_badge in ("mild", "moderate"):
        urgency_badge = "warning"
        urgency_id = "urg_high_doctor"
        urgency_level = "High / Urgent - Doctor Consultation Advised"

    base.update({
        "condition_id": best["condition_id"],
        "recognized_condition": best["recognized_condition"],
        "condition_type_id": best["condition_type_id"],
        "condition_type": best["condition_type"],
        "confidence_score": f"{confidence}%",
        "urgency_id": urgency_id,
        "urgency_level": urgency_level,
        "urgency_badge": urgency_badge,
        "clinical_note_id": best["clinical_note_id"],
        "clinical_notes": best["clinical_notes"],
        "care_ids": best["care_ids"],
        "lifestyle_and_care": best["lifestyle_and_care"],
        "red_flag_ids": best["red_flag_ids"],
        "red_flags": best["red_flags"],
        "identified_symptoms": selected_labels or ["Reported symptoms evaluated"]
    })
    return base


def get_medicines_advice(
    summary: Dict[str, Any],
    language: str = "en",
    patient: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Generates Over-The-Counter (OTC) comfort guidelines ONLY when explicitly requested.
    Returns structured IDs for full 7-language frontend translation plus patient safety checks.
    """
    condition = summary.get("recognized_condition", "")
    condition_id = summary.get("condition_id", "")
    condition_lower = condition.lower()

    patient_data = patient or summary.get("patient") or {}
    allergies = set(patient_data.get("allergies") or [])
    current_meds = set(patient_data.get("current_medicines") or [])
    existing_conds = set(patient_data.get("existing_conditions") or [])

    safety_alert_ids: List[str] = []
    if "allergy_painkillers" in allergies:
        safety_alert_ids.append("med_alert_nsaid_allergy")
    if "curr_med_pain_fever" in current_meds:
        safety_alert_ids.append("med_alert_duplicate_pcm")
    if "cond_pregnancy" in existing_conds:
        safety_alert_ids.append("med_alert_pregnancy")
    if "cond_kidney_liver" in existing_conds:
        safety_alert_ids.append("med_alert_kidney_liver")

    disclaimer = (
        "CLINIX AI DISCLAIMER: These are over-the-counter (OTC) options for temporary symptom relief only. "
        "This is not a medical diagnosis or prescription. Please consult a doctor before giving medicines to children, pregnant women, or elderly patients."
    )

    if condition_id == "diag_dengue" or "dengue" in condition_lower:
        result = {
            "condition": condition,
            "condition_id": condition_id or "diag_dengue",
            "med_condition_key": "dengue",
            "disclaimer_id": "med_disclaimer_general",
            "disclaimer": disclaimer,
            "warning_id": "med_warn_dengue",
            "contraindication_warning": "CRITICAL: Do NOT take Aspirin, Ibuprofen, Diclofenac, or painkiller NSAIDs! They can cause dangerous bleeding in Dengue.",
            "otc_medications": [
                {
                    "med_id": "med_pcm_650",
                    "name": "Paracetamol 500 mg / 650 mg",
                    "purpose_id": "med_pcm_purpose",
                    "purpose": "Safe fever and body pain relief",
                    "dosage_id": "med_pcm_dosage",
                    "dosage_guide": "1 tablet every 6 to 8 hours after food if fever > 100°F (Max 3 tablets/day).",
                    "precautions_id": "med_pcm_precaution",
                    "precautions": "Avoid if you have liver disease. Do not mix with other Paracetamol tablets."
                },
                {
                    "med_id": "med_ors",
                    "name": "ORS (Oral Rehydration Salts)",
                    "purpose_id": "med_ors_purpose",
                    "purpose": "Keeps body hydrated and prevents weakness",
                    "dosage_id": "med_ors_dosage",
                    "dosage_guide": "Mix 1 packet in 1 Liter clean water and sip throughout the day.",
                    "precautions_id": "med_ors_precaution",
                    "precautions": "Do not boil after mixing. Finish within 24 hours."
                }
            ],
            "next_step_id": "med_next_dengue",
            "next_step": "Visit a nearby clinic for a Complete Blood Count (CBC) blood test within 24 hours.",
            "safety_alert_ids": safety_alert_ids
        }
    elif condition_id == "diag_malaria" or "malaria" in condition_lower:
        result = {
            "condition": condition,
            "condition_id": condition_id or "diag_malaria",
            "med_condition_key": "malaria",
            "disclaimer_id": "med_disclaimer_general",
            "disclaimer": disclaimer,
            "warning_id": "med_warn_malaria",
            "contraindication_warning": "Malaria medicines strictly require a blood test and a doctor's prescription.",
            "otc_medications": [
                {
                    "med_id": "med_pcm_650",
                    "name": "Paracetamol 500 mg / 650 mg",
                    "purpose_id": "med_pcm_purpose",
                    "purpose": "Safe fever and body pain relief",
                    "dosage_id": "med_pcm_dosage",
                    "dosage_guide": "1 tablet every 6 to 8 hours after food if fever > 100°F (Max 3 tablets/day).",
                    "precautions_id": "med_pcm_precaution",
                    "precautions": "Avoid if you have liver disease. Do not mix with other Paracetamol tablets."
                },
                {
                    "med_id": "med_ors",
                    "name": "ORS (Oral Rehydration Salts)",
                    "purpose_id": "med_ors_purpose",
                    "purpose": "Replaces fluids and salts lost during heavy sweating",
                    "dosage_id": "med_ors_dosage",
                    "dosage_guide": "Mix 1 packet in 1 Liter clean water and sip throughout the day.",
                    "precautions_id": "med_ors_precaution",
                    "precautions": "Use clean boiled or filtered water."
                }
            ],
            "next_step_id": "med_next_malaria",
            "next_step": "Consult a doctor urgently for a malaria blood test and proper prescription.",
            "safety_alert_ids": safety_alert_ids
        }
    elif condition_id == "diag_gastro" or "gastroenteritis" in condition_lower or "diarrhea" in condition_lower:
        result = {
            "condition": condition,
            "condition_id": condition_id or "diag_gastro",
            "med_condition_key": "gastro",
            "disclaimer_id": "med_disclaimer_general",
            "disclaimer": disclaimer,
            "warning_id": "med_warn_gastro",
            "contraindication_warning": "Do not take stool-stopping tablets if you have fever or blood in stool.",
            "otc_medications": [
                {
                    "med_id": "med_ors",
                    "name": "ORS (Oral Rehydration Salts)",
                    "purpose_id": "med_ors_gastro_purpose",
                    "purpose": "Prevents dehydration from vomiting and loose stools",
                    "dosage_id": "med_ors_gastro_dosage",
                    "dosage_guide": "Mix 1 packet in 1 Liter clean water. Drink 1 glass slowly after each loose stool.",
                    "precautions_id": "med_ors_precaution",
                    "precautions": "Do not mix in milk or sugary drinks."
                },
                {
                    "med_id": "med_probiotic_zinc",
                    "name": "Probiotic Sachet + Zinc 20 mg",
                    "purpose_id": "med_probiotic_purpose",
                    "purpose": "Helps settle stomach and recover faster from loose stools",
                    "dosage_id": "med_probiotic_dosage",
                    "dosage_guide": "1 probiotic sachet twice daily in water; 1 Zinc 20 mg tablet once daily.",
                    "precautions_id": "med_probiotic_precaution",
                    "precautions": "Take Zinc after light food to avoid stomach upset."
                }
            ],
            "next_step_id": "med_next_gastro",
            "next_step": "If vomiting continues or stool has blood, see a doctor immediately.",
            "safety_alert_ids": safety_alert_ids
        }
    elif condition_id == "diag_gerd" or "gerd" in condition_lower or "acidity" in condition_lower:
        result = {
            "condition": condition,
            "condition_id": condition_id or "diag_gerd",
            "med_condition_key": "gerd",
            "disclaimer_id": "med_disclaimer_general",
            "disclaimer": disclaimer,
            "warning_id": "med_warn_gerd",
            "contraindication_warning": "If chest burning spreads to your arm or causes sweating, go to a hospital immediately.",
            "otc_medications": [
                {
                    "med_id": "med_antacid",
                    "name": "Antacid Liquid / Chewable Tablet",
                    "purpose_id": "med_antacid_purpose",
                    "purpose": "Quickly cools stomach burning and gas",
                    "dosage_id": "med_antacid_dosage",
                    "dosage_guide": "10 ml - 15 ml (2-3 spoons) after meals and at bedtime.",
                    "precautions_id": "med_antacid_precaution",
                    "precautions": "Shake bottle well. Keep a 2-hour gap from other tablets."
                },
                {
                    "med_id": "med_pantoprazole",
                    "name": "Pantoprazole 40 mg / Famotidine 20 mg",
                    "purpose_id": "med_panto_purpose",
                    "purpose": "Reduces acid formation in the stomach",
                    "dosage_id": "med_panto_dosage",
                    "dosage_guide": "1 tablet once daily 30 minutes before morning breakfast.",
                    "precautions_id": "med_panto_precaution",
                    "precautions": "Short-term use only (up to 7 days). Consult a doctor if pain persists."
                }
            ],
            "next_step_id": "med_next_gerd",
            "next_step": "Consult a doctor if acidity returns frequently or causes trouble swallowing.",
            "safety_alert_ids": safety_alert_ids
        }
    elif condition_id in ("diag_pharyngitis", "diag_cold_allergy") or any(k in condition_lower for k in ("pharyng", "throat", "cold")):
        result = {
            "condition": condition,
            "condition_id": condition_id or "diag_cold_allergy",
            "med_condition_key": "throat_cold",
            "disclaimer_id": "med_disclaimer_general",
            "disclaimer": disclaimer,
            "warning_id": "med_warn_cold",
            "contraindication_warning": "Most colds and mild sore throats do not need antibiotics unless prescribed by a doctor.",
            "otc_medications": [
                {
                    "med_id": "med_cetirizine",
                    "name": "Cetirizine 10 mg",
                    "purpose_id": "med_cetirizine_purpose",
                    "purpose": "Stops sneezing, runny nose, and allergy itching",
                    "dosage_id": "med_cetirizine_dosage",
                    "dosage_guide": "1 tablet at night before sleep.",
                    "precautions_id": "med_cetirizine_precaution",
                    "precautions": "May cause mild sleepiness; avoid driving after taking it."
                },
                {
                    "med_id": "med_lozenges_saline",
                    "name": "Throat Lozenges + Saline Nasal Spray",
                    "purpose_id": "med_lozenges_purpose",
                    "purpose": "Soothes sore throat and opens blocked nose naturally",
                    "dosage_id": "med_lozenges_dosage",
                    "dosage_guide": "1 lozenge slowly every 4 hours; 2 saline drops/sprays in nose 3 times daily.",
                    "precautions_id": "med_lozenges_precaution",
                    "precautions": "Do not give lozenges to very young children."
                },
                {
                    "med_id": "med_pcm_500",
                    "name": "Paracetamol 500 mg",
                    "purpose_id": "med_pcm_purpose",
                    "purpose": "Relieves throat ache, headache, and mild fever",
                    "dosage_id": "med_pcm_dosage",
                    "dosage_guide": "1 tablet every 6 to 8 hours after food if needed.",
                    "precautions_id": "med_pcm_precaution",
                    "precautions": "Do not take more than 3 tablets in 24 hours."
                }
            ],
            "next_step_id": "med_next_cold",
            "next_step": "See a doctor if high fever, chest wheezing, or white throat spots appear.",
            "safety_alert_ids": safety_alert_ids
        }
    else:
        result = {
            "condition": condition,
            "condition_id": condition_id or "diag_viral",
            "med_condition_key": "default",
            "disclaimer_id": "med_disclaimer_general",
            "disclaimer": disclaimer,
            "warning_id": "med_warn_default",
            "contraindication_warning": "Always check your medicine allergies before taking any tablet and drink plenty of water.",
            "otc_medications": [
                {
                    "med_id": "med_pcm_500",
                    "name": "Paracetamol 500 mg / 650 mg",
                    "purpose_id": "med_pcm_purpose",
                    "purpose": "Safe fever reduction and body pain relief",
                    "dosage_id": "med_pcm_dosage",
                    "dosage_guide": "1 tablet every 6-8 hours after food (Max 3 tablets in 24 hours).",
                    "precautions_id": "med_pcm_precaution",
                    "precautions": "Avoid alcohol. Do not mix with other Paracetamol medicines."
                },
                {
                    "med_id": "med_ors",
                    "name": "ORS (Oral Rehydration Salts)",
                    "purpose_id": "med_ors_purpose",
                    "purpose": "Restores water and energy during fever or weakness",
                    "dosage_id": "med_ors_dosage",
                    "dosage_guide": "Mix 1 packet in 1 Liter clean water and sip regularly.",
                    "precautions_id": "med_ors_precaution",
                    "precautions": "Always use clean drinking water."
                }
            ],
            "next_step_id": "med_next_default",
            "next_step": "Consult a doctor near you for proper checkup and prescription.",
            "safety_alert_ids": safety_alert_ids
        }

    result["lang"] = language
    return result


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
    prompt = f"Translate the following medical triage text into {target_lang_name}. Use simple everyday words that a village patient can easily understand. Return JSON: {{\"translated\": \"...\"}}.\nText: {text}"
    sys_inst = "You are a helpful medical translator. Respond in simple everyday words."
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
    1. If user reached final check, compute diagnostic summary (weighing ALL selected options).
    2. If Gemini API key is active, runs generative reasoning in the chosen language with simple words.
    3. Otherwise, merges/navigates the clinical knowledge graph and returns stable IDs + English fallbacks.
    """
    selected_ids = selected_id if isinstance(selected_id, list) else ([selected_id] if selected_id else [])
    valid_ids = [s for s in selected_ids if isinstance(s, str) and s != "opt_none"]

    # Final diagnostic summary trigger
    if current_step >= 3 and (any(isinstance(s, str) and s.startswith("sev_") for s in selected_ids) or current_step >= 4):
        deterministic = determine_diagnosis(history, patient=patient, language=language)

        # If emergency red flag is triggered, return deterministic emergency alert immediately for safety
        if deterministic.get("urgency_badge") == "emergency":
            return deterministic

        api_key = get_api_key()
        if api_key:
            lang_name = LANG_NAMES.get(language, "English")
            lang_instruction = f"Respond in {lang_name}. Use simple everyday words that a village patient would easily understand."
            patient_context = f"\nPatient details & background: {json.dumps(patient)}" if patient else ""

            prompt = f"""
            Analyze the patient's full multi-select symptom triage history below. The patient may have chosen multiple symptoms across steps — carefully weigh the COMBINATION of all selected symptoms, existing conditions, allergies, and current medicines:
            {json.dumps(history, indent=2)}
            {patient_context}

            {lang_instruction}

            Produce a clinical diagnostic summary JSON strictly with this schema:
            {{
                "type": "summary",
                "recognized_condition": "Name of suspected disease or fever",
                "secondary_condition": "Optional second close condition if applicable, else empty string",
                "condition_type": "Category",
                "confidence_score": "Confidence percentage string e.g. 88%",
                "urgency_level": "Mild" or "Moderate" or "High / Urgent",
                "urgency_badge": "mild" or "moderate" or "warning" or "emergency",
                "identified_symptoms": ["list", "of", "all", "selected", "symptoms"],
                "clinical_notes": "2-3 sentences in simple everyday words explaining why this condition is suspected.",
                "lifestyle_and_care": ["3-4 comforting non-medicinal home care steps"],
                "red_flags": ["2-3 short warning signs indicating urgent hospital visit"],
                "disclaimer": "This is not a medical diagnosis. Please consult a doctor.",
                "medicine_status": "withheld_by_default",
                "medicines_available": true
            }}
            IMPORTANT RULE: Do NOT include medicines in this summary. Medicines are withheld until explicitly requested.
            """
            system_inst = f"You are CLINIX AI, a caring medical triage assistant. {lang_instruction}"
            gemini_res = query_gemini_api(prompt, system_inst)
            if gemini_res:
                try:
                    parsed = json.loads(gemini_res)
                    if parsed.get("recognized_condition"):
                        # Keep deterministic IDs alongside Gemini text for seamless UI rendering
                        parsed["patient"] = patient or {}
                        parsed["language"] = language
                        parsed["lang"] = language
                        parsed["identified_symptom_ids"] = deterministic.get("identified_symptom_ids", [])
                        parsed["red_flag_triggered"] = deterministic.get("red_flag_triggered", False)
                        parsed["medicine_status"] = "withheld_by_default"
                        parsed["medicines_available"] = True
                        parsed["ai_generated"] = True
                        return parsed
                except Exception as e:
                    logger.warning(f"Failed to parse Gemini summary JSON: {e}")

        return deterministic

    # Multi-node lookup: merge options from all valid selected nodes
    matched_nodes = [TRIAGE_GRAPH[sid] for sid in valid_ids if sid in TRIAGE_GRAPH]

    if matched_nodes:
        merged_options: List[Dict[str, Any]] = []
        seen_opt_ids = set()
        none_opt = None
        for node in matched_nodes:
            for opt in node.get("options", []):
                oid = opt.get("id")
                if oid == "opt_none":
                    none_opt = opt
                    continue
                if oid not in seen_opt_ids:
                    seen_opt_ids.add(oid)
                    merged_options.append(opt)
        if none_opt:
            merged_options.append(none_opt)

        question_ids = [n.get("question_id", "") for n in matched_nodes if n.get("question_id")]
        question_text = matched_nodes[0]["question"] if len(matched_nodes) == 1 else " & ".join(n["question"] for n in matched_nodes)

        return {
            "type": "question",
            "question_id": question_ids[0] if question_ids else "",
            "question_ids": question_ids,
            "question": question_text,
            "step": matched_nodes[0].get("step", current_step + 1),
            "total_steps": 4,
            "is_multi_select": any(n.get("is_multi_select", True) for n in matched_nodes),
            "options": merged_options,
            "lang": language
        }

    # If user reached step 3 or selected 'opt_none' at step 2, proceed cleanly to severity check
    if current_step >= 2:
        return {
            "type": "question",
            "question_id": SEVERITY_STEP["question_id"],
            "question_ids": [SEVERITY_STEP["question_id"]],
            "question": SEVERITY_STEP["question"],
            "step": 4,
            "total_steps": 4,
            "is_multi_select": SEVERITY_STEP["is_multi_select"],
            "options": SEVERITY_STEP["options"],
            "lang": language
        }

    return determine_diagnosis(history, patient=patient, language=language)
