/**
 * CLINIX AI - Doctor Portal & Locality Directory
 * Manages local clinics, doctors list, WhatsApp / Call integrations, and custom doctor entry.
 */

const Doctors = {
  allDoctors: [],

  async fetchDoctors() {
    const container = document.getElementById('doctors-container');
    if (!container) return;

    const search = document.getElementById('doctor-search-input')?.value.trim() || '';
    const specialty = document.getElementById('doctor-specialty-filter')?.value || 'all';

    let url = `/api/doctors?`;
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
      container.innerHTML = '<div style="color: #ef4444; padding: 1.5rem;">Failed to load doctor directory.</div>';
    }
  },

  filter() {
    this.fetchDoctors();
  },

  renderDoctors(doctors) {
    const container = document.getElementById('doctors-container');
    if (!container) return;

    if (!doctors || doctors.length === 0) {
      container.innerHTML = `
        <div class="empty-doctors-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">🏥</div>
          <h3>Doctor Database Is Empty</h3>
          <p>
            No doctors are currently listed for your locality. As requested, the directory is kept empty until you provide your local doctors' data.
          </p>
          <div style="display: flex; gap: 0.8rem; margin-top: 0.8rem; flex-wrap: wrap; justify-content: center;">
            <button class="action-btn btn-medicine" onclick="App.openModal('add-doctor-modal')">
              ➕ Add Local Doctor Now
            </button>
            <button class="action-btn btn-outline" onclick="Doctors.loadSampleData()">
              📥 Load Sample Data (For Preview)
            </button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = doctors.map(doc => {
      // Build WhatsApp message with Triage Summary and Patient Intake details if available
      let waMessage = `Hello Dr. ${doc.name}, I would like to schedule a medical consultation.`;
      if (App.triageSummaryData) {
        const s = App.triageSummaryData;
        const p = (typeof IntakeState !== 'undefined') ? IntakeState.patient : {};
        const dept = (typeof IntakeState !== 'undefined') ? IntakeState.department : '';
        const complaint = (typeof IntakeState !== 'undefined') ? (IntakeState.customComplaint || IntakeState.chiefComplaint) : '';
        const history = (typeof IntakeState !== 'undefined' && IntakeState.existingConditions && IntakeState.existingConditions.length > 0) ? IntakeState.existingConditions.join(', ') : 'None reported';

        waMessage = `Hello Dr. ${doc.name},\n` +
          `CLINIX AI Medical Consultation Request:\n` +
          (p.name ? `Patient: ${p.name}, Age: ${p.age}y (${p.gender})\nMobile: ${p.mobile}\n` : '') +
          (dept ? `Department: ${dept}\n` : '') +
          (complaint ? `Chief Complaint: ${complaint}\n` : '') +
          `Medical History / Allergies: ${history}\n\n` +
          `AI Diagnosis: ${s.recognized_condition}\n` +
          `Urgency Level: ${s.urgency_level}\n` +
          `Symptoms: ${(s.identified_symptoms || []).join(', ')}\n\n` +
          `I would like to consult with you for professional diagnosis and medicine prescription.`;
      }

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
                <span>Consultation: ${doc.consultation_fee || "Standard"}</span>
              </div>
            </div>
          </div>

          <div>
            <div class="doc-card-actions">
              <a href="${telUrl}" class="doc-contact-btn btn-call" title="Call Doctor">
                📞 Call
              </a>
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="doc-contact-btn btn-wa" title="Share Triage Summary on WhatsApp">
                💬 WhatsApp
              </a>
              <button class="doc-del-btn" title="Remove Doctor" onclick="Doctors.deleteDoctor('${doc.id}')">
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
