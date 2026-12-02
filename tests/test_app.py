import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import (
    chat_init,
    chat_next,
    request_medicine,
    translate_api,
    list_doctors,
    create_doctor,
    remove_doctor,
    TriageStepRequest,
    MedicineRequest,
    TranslateRequest,
    DoctorCreateRequest
)

def test_full_flow():
    # 1. Chat Init
    init_res = chat_init()
    assert init_res["status"] == "success"
    q1 = init_res["data"]["question"]
    assert len(init_res["data"]["options"]) >= 4

    # 2. Step 2
    step2 = chat_next(TriageStepRequest(
        history=[{"question": q1, "selected": "cat_fever", "selected_labels": "High Fever & Chills"}],
        current_step=1,
        selected_id="cat_fever",
        language="hi",
        patient={"name": "Aarav", "age": 30, "gender": "Male", "mobile": "9876543210", "department": "MED"}
    ))["data"]
    assert step2["type"] == "question"

    # 3. Step 3 (Multi-select)
    step3 = chat_next(TriageStepRequest(
        history=[
            {"question": q1, "selected": "cat_fever", "selected_labels": "High Fever & Chills"},
            {"question": step2["question"], "selected": "fever_sudden_high", "selected_labels": "Sudden onset high fever"}
        ],
        current_step=2,
        selected_id="fever_sudden_high"
    ))["data"]
    assert step3["is_multi_select"] is True

    # 4. Final Diagnostic Summary with Patient Details and Language
    summary = chat_next(TriageStepRequest(
        history=[
            {"question": q1, "selected": "cat_fever", "selected_labels": "High Fever & Chills"},
            {"question": step2["question"], "selected": "fever_sudden_high", "selected_labels": "Sudden onset high fever"},
            {"question": step3["question"], "selected": ["sym_retro_orbital"], "selected_labels": ["Pain behind eyes"]}
        ],
        current_step=3,
        selected_id="sev_significant",
        language="hi",
        patient={"name": "Aarav", "age": 30, "gender": "Male", "mobile": "9876543210", "department": "MED"}
    ))["data"]
    assert summary["type"] == "summary"
    assert "Dengue" in summary["recognized_condition"]
    assert summary["medicine_status"] == "withheld_by_default"
    assert summary["patient"]["name"] == "Aarav"

    # 5. Translate API endpoint
    trans_res = translate_api(TranslateRequest(text="Hello doctor", target_lang="hi"))
    assert trans_res["status"] == "success"
    assert "original" in trans_res

    # 6. Medicine Request (Only when user asks)
    meds = request_medicine(MedicineRequest(summary=summary))["data"]
    assert len(meds["otc_medications"]) >= 1
    assert "contraindication_warning" in meds

    # 7. Doctor Directory initially empty
    assert list_doctors()["count"] == 0

    # 8. Add and delete doctor
    doc = create_doctor(DoctorCreateRequest(
        name="Dr. Test",
        specialty="General Physician",
        locality="Sector 1",
        phone="1234567890"
    ))["doctor"]
    assert list_doctors()["count"] == 1
    remove_doctor(doc["id"])
    assert list_doctors()["count"] == 0

    # 9. Multi-select merged categories & lang field
    merged_q = chat_next(TriageStepRequest(
        history=[{"question": "Primary", "selected": ["cat_fever", "cat_respiratory"]}],
        current_step=1,
        selected_id=["cat_fever", "cat_respiratory"],
        lang="kn"
    ))["data"]
    assert merged_q["type"] == "question"
    assert merged_q["is_multi_select"] is True
    opt_ids = [o["id"] for o in merged_q["options"]]
    assert "fever_sudden_high" in opt_ids
    assert "resp_dry_throat" in opt_ids
    assert opt_ids[-1] == "opt_none"

    # 10. Multi-condition scoring & close secondary condition ("also possible")
    close_summary = chat_next(TriageStepRequest(
        history=[
            {"question": "Q1", "selected": ["cat_fever", "cat_respiratory"]},
            {"question": "Q2", "selected": ["fever_sudden_high", "resp_dry_throat"]},
            {"question": "Q3", "selected": ["sym_retro_orbital", "sym_tonsil_spots", "opt_none"]}
        ],
        current_step=4,
        selected_id=["sev_significant"],
        lang="hi"
    ))["data"]
    assert close_summary["type"] == "summary"
    assert close_summary["condition_id"] in ("diag_dengue", "diag_pharyngitis")
    assert close_summary.get("secondary_condition_id") in ("diag_dengue", "diag_pharyngitis")
    assert "opt_none" not in close_summary["identified_symptom_ids"]

    # 11. Red-flag check across combined selections (chest_pain + sweating)
    rf_summary = chat_next(TriageStepRequest(
        history=[{"question": "Q3", "selected": ["sym_sweat_lightheaded"]}],
        current_step=4,
        selected_id=["sev_significant"],
        patient={"chief_complaints": ["chest_pain"]}
    ))["data"]
    assert rf_summary["urgency_badge"] == "emergency"
    assert rf_summary["red_flag_triggered"] is True
    assert rf_summary["medicines_available"] is False

    # 12. Medicine safety alerts for allergies & current meds
    med_alerts = request_medicine(MedicineRequest(
        summary=summary,
        lang="ta",
        patient={"allergies": ["allergy_painkillers"], "current_medicines": ["curr_med_pain_fever"]}
    ))["data"]
    assert "med_alert_nsaid_allergy" in med_alerts["safety_alert_ids"]
    assert "med_alert_duplicate_pcm" in med_alerts["safety_alert_ids"]

    print("ALL TESTS IN test_app.py PASSED! ✨")

if __name__ == "__main__":
    test_full_flow()
