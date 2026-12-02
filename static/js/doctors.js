/**
 * CLINIX AI - Doctor Sign In & Locality Directory
 * Manages local clinics, doctors list, WhatsApp / Call integrations, and custom doctor entry.
 */

const Doctors = {
  allDoctors: [],

  async fetchDoctors() {
    const container = document.getElementById('doctors-container');
    if (!container) return;

    const search = document.getElementById('doctor-search-input')?.value.trim() || '';
    const specialty = document.getElementById('doctor-specialty-filter')?.value || 'all';

    let url = `/api/doctors?lang=${encodeURIComponent(typeof appState !== 'undefined' ? appState.lang : 'en')}&`;
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (specialty && specialty !== 'all') url += `specialty=${encodeURIComponent(specialty)}&`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === 'success') {
        this.allDoctors = data.doctors || [];
        this.renderDoctors(this.allDoctors);
      }
    } catch (e) {
      console.error("Error fetching doctors:", e);
      container.innerHTML = `<div style="color: #ef4444; padding: 1.5rem;">${typeof t === 'function' ? t('err_server_connect') : 'Failed to load doctor directory.'}</div>`;
    }
  },

  filter() {
    this.fetchDoctors();
  },

  buildWhatsAppReport(doc) {
    const tr = (key, fallback) => (typeof t === 'function' ? t(key, null, fallback) : fallback);

    if (!App.triageSummaryData) {
      return `${tr('wa_hello_dr', 'Hello Dr.')} ${doc.name}, ${tr('wa_schedule_req', 'I would like to schedule a medical consultation.')}`;
    }

    const s = App.triageSummaryData;
    const p = (typeof IntakeState !== 'undefined') ? IntakeState.patient : {};
    const deptCode = (typeof IntakeState !== 'undefined') ? IntakeState.department : '';
    const deptName = deptCode ? tr(`dept_${deptCode}_name`, deptCode) : '';

    // All selected complaints + free text
    const ccIds = (typeof IntakeState !== 'undefined' && Array.isArray(IntakeState.chiefComplaints))
      ? IntakeState.chiefComplaints
      : [];
    const ccLabels = ccIds.map(id => tr(`complaint_${id}`, id));
    if (typeof IntakeState !== 'undefined' && IntakeState.customComplaint) {
      ccLabels.push(IntakeState.customComplaint);
    }
    const complaintText = ccLabels.join(', ');

    const noneText = tr('wa_none_reported', 'None');
    const condText = (typeof IntakeState !== 'undefined' && Array.isArray(IntakeState.existingConditions) && IntakeState.existingConditions.length > 0)
      ? IntakeState.existingConditions.map(id => tr(id, id)).join(', ')
      : noneText;
    const allergyText = (typeof IntakeState !== 'undefined' && Array.isArray(IntakeState.allergies) && IntakeState.allergies.length > 0)
      ? IntakeState.allergies.map(id => tr(id, id)).join(', ')
      : noneText;
    const currMedText = (typeof IntakeState !== 'undefined' && Array.isArray(IntakeState.currentMedicines) && IntakeState.currentMedicines.length > 0)
      ? IntakeState.currentMedicines.map(id => tr(id, id)).join(', ')
      : noneText;

    // Translated summary condition, urgency & all selected symptoms
    let summaryFields;
    if (typeof Triage !== 'undefined' && typeof Triage.getTranslatedSummaryFields === 'function') {
      summaryFields = Triage.getTranslatedSummaryFields(s);
    } else {
      summaryFields = {
        conditionName: s.recognized_condition,
        secondaryCondition: s.secondary_condition || '',
        urgencyLevel: s.urgency_level,
        symptomsList: s.identified_symptoms || []
      };
    }

    const genderKey = p.gender === 'Female' ? 'genderFemale' : (p.gender === 'Other' ? 'genderOther' : 'genderMale');
    const genderLabel = tr(genderKey, p.gender || '');

    return `${tr('wa_hello_dr', 'Hello Dr.')} ${doc.name},\n` +
      `${tr('wa_report_title', 'CLINIX AI Patient Consultation Request')}:\n` +
      (p.name ? `${tr('wa_patient', 'Patient')}: ${p.name}, ${tr('wa_age', 'Age')}: ${p.age || '—'} ${tr('sum_yrs', 'yrs')} (${genderLabel})\n${tr('wa_mobile', 'Mobile')}: ${p.mobile || '—'}\n` : '') +
      (deptCode ? `${tr('wa_dept', 'Department')}: ${deptCode} - ${deptName}\n` : '') +
      (complaintText ? `${tr('wa_complaint', 'Main Problem')}: ${complaintText}\n` : '') +
      `${tr('wa_conditions', 'Existing Conditions')}: ${condText}\n` +
      `${tr('wa_allergies', 'Allergies')}: ${allergyText}\n` +
      `${tr('wa_current_meds', 'Current Medicines')}: ${currMedText}\n\n` +
      `${tr('wa_diagnosis', 'Suspected Condition')}: ${summaryFields.conditionName}\n` +
      (summaryFields.secondaryCondition ? `${tr('wa_also_possible', 'Also Possible')}: ${summaryFields.secondaryCondition}\n` : '') +
      `${tr('wa_urgency', 'Urgency')}: ${summaryFields.urgencyLevel}\n` +
      `${tr('wa_symptoms', 'Selected Symptoms')}: ${(summaryFields.symptomsList || []).join(', ')}\n\n` +
      `${tr('wa_closing', 'Please advise on proper diagnosis and prescription.')}`;
  },

  renderDoctors(doctors) {
    const container = document.getElementById('doctors-container');
    if (!container) return;
    const tr = (key, fallback) => (typeof t === 'function' ? t(key, null, fallback) : fallback);

    if (!doctors || doctors.length === 0) {
      container.innerHTML = `
        <div class="empty-doctors-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">🏥</div>
          <h3>${tr('doc_empty_title', 'Doctor Database Is Empty')}</h3>
          <p>
            ${tr('doc_empty_desc', 'No doctors are currently listed for your locality. As requested, the directory is kept empty until you provide your local doctors data.')}
          </p>
          <div style="display: flex; gap: 0.8rem; margin-top: 0.8rem; flex-wrap: wrap; justify-content: center;">
            <button type="button" class="action-btn btn-medicine" onclick="App.openModal('add-doctor-modal')">
              ${tr('doc_add_btn', '➕ Add Local Doctor Now')}
            </button>
            <button type="button" class="action-btn btn-outline" onclick="Doctors.loadSampleData()">
              ${tr('doc_sample_btn', '📥 Load Sample Doctors')}
            </button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = doctors.map(doc => {
      const waMessage = this.buildWhatsAppReport(doc);
      const cleanWaNumber = (doc.whatsapp || doc.phone || "").replace(/[^0-9]/g, '');
      const waUrl = cleanWaNumber ? `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(waMessage)}` : '#';
      const telUrl = doc.phone ? `tel:${doc.phone.replace(/\s+/g, '')}` : '#';

      return `
        <div class="doctor-card">
          <div>
            <div class="doc-card-top">
              <div class="doc-avatar">👨‍⚕️</div>
              <div class="doc-meta">
                <h4>${doc.name}</h4>
                <div class="doc-qual">${doc.qualification || "Registered Medical Practitioner"}</div>
                <span class="doc-specialty-tag">${doc.specialty}</span>
              </div>
            </div>

            <div class="doc-details-list" style="margin-top: 1rem;">
              <div>
                <span>🏥</span>
                <span><strong>${doc.clinic_name || "Private Clinic"}</strong></span>
              </div>
              <div>
                <span>📍</span>
                <span>${doc.locality} ${doc.distance ? `(${doc.distance})` : ''}</span>
              </div>
              <div>
                <span>🕒</span>
                <span>${doc.timings || "10:00 AM - 07:00 PM"}</span>
              </div>
              <div>
                <span>💰</span>
                <span>${tr('doc_consult_fee', 'Consultation')}: ${doc.consultation_fee || "Standard"}</span>
              </div>
            </div>
          </div>

          <div>
            <div class="doc-card-actions">
              <a href="${telUrl}" class="doc-contact-btn btn-call" title="${tr('doc_call', 'Call')}">
                ${tr('doc_call', '📞 Call')}
              </a>
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="doc-contact-btn btn-wa" title="${tr('doc_whatsapp', 'WhatsApp')}">
                ${tr('doc_whatsapp', '💬 WhatsApp')}
              </a>
              <button type="button" class="doc-del-btn" title="Remove Doctor" onclick="Doctors.deleteDoctor('${doc.id}')">
                🗑️
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  async handleAddSubmit(event) {
    event.preventDefault();

    const newDoc = {
      name: document.getElementById('doc-name').value.trim(),
      specialty: document.getElementById('doc-specialty').value.trim(),
      qualification: document.getElementById('doc-qualification').value.trim() || 'MBBS',
      clinic_name: document.getElementById('doc-clinic').value.trim() || 'Clinic',
      locality: document.getElementById('doc-locality').value.trim(),
      phone: document.getElementById('doc-phone').value.trim(),
      whatsapp: document.getElementById('doc-whatsapp').value.trim(),
      distance: document.getElementById('doc-distance').value.trim() || 'Nearby',
      consultation_fee: document.getElementById('doc-fee').value.trim() || 'Standard',
      timings: document.getElementById('doc-timings').value.trim() || '10:00 AM - 07:00 PM'
    };

    try {
      const res = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDoc)
      });

      const data = await res.json();
      if (data.status === 'success') {
        App.closeModal('add-doctor-modal');
        document.getElementById('add-doctor-form').reset();
        this.fetchDoctors();
      }
    } catch (e) {
      alert("Error adding doctor record: " + e.message);
    }
  },

  async deleteDoctor(id) {
    if (!confirm("Are you sure you want to remove this doctor from your directory?")) return;

    try {
      const res = await fetch(`/api/doctors/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.status === 'success') {
        this.fetchDoctors();
      }
    } catch (e) {
      alert("Failed to delete doctor: " + e.message);
    }
  },

  async loadSampleData() {
    try {
      const res = await fetch('/api/doctors/load-sample', { method: 'POST' });
      const data = await res.json();
      if (data.status === 'success') {
        this.fetchDoctors();
      }
    } catch (e) {
      alert("Failed to load sample doctors: " + e.message);
    }
  },

  async clearData() {
    if (!confirm("This will clear all doctors in the directory. Proceed?")) return;

    try {
      const res = await fetch('/api/doctors/clear', { method: 'POST' });
      const data = await res.json();
      if (data.status === 'success') {
        this.fetchDoctors();
      }
    } catch (e) {
      alert("Failed to clear doctor data: " + e.message);
    }
  }
};
