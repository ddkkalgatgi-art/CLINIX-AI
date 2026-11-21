/**
 * CLINIX AI - Patient Portal Triage & Diagnostic Engine
 * Manages multiple-choice symptom questioning, voice narration, medical history,
 * rule-based red flag warnings, and personalized diagnostic summaries.
 */

const Triage = {
  history: [],
  currentStepData: null,
  selectedSingleOption: null,
  selectedMultiOptions: new Map(), // id -> label
  isProcessing: false,

  start() {
    this.restart();
  },

  restart() {
    App.stopSpeaking();
    this.history = [];
    this.selectedSingleOption = null;
    this.selectedMultiOptions.clear();
    IntakeState.existingConditions = [];
    IntakeState.activeRedFlag = false;
    App.triageSummaryData = null;

    if (typeof Intake !== 'undefined') {
      Intake.goToStep(1);
    }
  },

  // ----------------- Flow Router for Steps 5, 6, 7, 8 -----------------
  async handleFlowStep(step) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    if (step === 5) {
      // Step 5: Character & Duration
      await this.initCharacterStep();
    } else if (step === 6) {
      // Step 6: Associated Symptoms
      await this.initSymptomsStep();
    } else if (step === 7) {
      // Step 7: Medical History, Allergies & Current Medicines (New stage + Red Flag Check)
      this.renderMedicalHistoryStep();
    } else if (step === 8) {
      // Step 8: Diagnostic Summary
      if (App.triageSummaryData) {
        this.renderSummary(App.triageSummaryData);
      } else {
        await this.generateDiagnosticSummary();
      }
    }
  },

  // Step 5: Character & Duration
  async initCharacterStep() {
    const chatWindow = document.getElementById('chat-window');
    chatWindow.innerHTML = '';

    const complaintObj = IntakeConfig.complaints.find(c => c.id === IntakeState.chiefComplaint);
    const catId = (complaintObj && complaintObj.cat) ? complaintObj.cat : null;

    this.showTypingIndicator("Formulating clinical follow-up questions...");

    try {
      if (catId) {
        // Pre-select category from chief complaint so patient is not asked twice
        this.history = [{
          question: "Chief Complaint Category",
          selected: catId,
          selected_labels: complaintObj ? complaintObj.label : "Reported Complaint"
        }];

        const res = await fetch('/api/chat/next', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            history: this.history,
            current_step: 1,
            selected_id: catId,
            language: IntakeState.language,
            patient: IntakeState.patient
          })
        });
        const data = await res.json();
        this.hideTypingIndicator();
        if (data.status === 'success' && data.data) {
          this.currentStepData = data.data;
          this.renderQuestionScreen(data.data, 5);
        }
      } else {
        // Fallback to root question
        const res = await fetch('/api/chat/init');
        const data = await res.json();
        this.hideTypingIndicator();
        if (data.status === 'success' && data.data) {
          this.currentStepData = data.data;
          this.renderQuestionScreen(data.data, 5);
        }
      }
    } catch (e) {
      this.hideTypingIndicator();
      this.renderErrorMessage("Unable to connect to diagnostic server. Please try again.");
    }
  },

  // Step 6: Associated Symptoms
  async initSymptomsStep() {
    if (!this.selectedSingleOption && this.history.length < 2) {
      Intake.goToStep(5);
      return;
    }

    const chatWindow = document.getElementById('chat-window');
    chatWindow.innerHTML = '';
    this.showTypingIndicator("Analyzing symptom characteristics...");

    try {
      const lastSelected = this.selectedSingleOption || this.history[this.history.length - 1].selected;
      const res = await fetch('/api/chat/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: this.history,
          current_step: 2,
          selected_id: lastSelected,
          language: IntakeState.language,
          patient: IntakeState.patient
        })
      });

      const data = await res.json();
      this.hideTypingIndicator();
      if (data.status === 'success' && data.data) {
        this.currentStepData = data.data;
        this.renderQuestionScreen(data.data, 6);
      }
    } catch (e) {
      this.hideTypingIndicator();
      this.renderErrorMessage("Failed to load associated symptom questions.");
    }
  },

  // Step 7: Medical History, Allergies & Current Medicines
  renderMedicalHistoryStep() {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    chatWindow.innerHTML = '';

    // Check for rule-based red flag
    const complaintObj = IntakeConfig.complaints.find(c => c.id === IntakeState.chiefComplaint);
    const isChestOrBreath = (complaintObj && (complaintObj.id === 'chest_pain' || complaintObj.id === 'breathlessness'));
    
    // Also check if user selected any severe symptom in step 6
    const hasSevereSymptom = Array.from(this.selectedMultiOptions.keys()).some(k => 
      k.includes('sweat') || k.includes('radiating') || k.includes('pressure') || k.includes('wheeze')
    );

    const showUrgentRedFlag = isChestOrBreath || hasSevereSymptom || IntakeState.activeRedFlag;

    const card = document.createElement('div');
    card.className = 'intake-card';

    let redFlagHtml = '';
    if (showUrgentRedFlag) {
      redFlagHtml = `
        <div class="red-flag-urgent-banner">
          <div class="red-flag-header">
            <span>🚨</span>
            <span>${IntakeState.getT('redFlagTitle')}</span>
          </div>
          <p style="font-size: 0.9rem; line-height: 1.45;">
            ${IntakeState.getT('redFlagText')}
          </p>
          <div class="red-flag-actions">
            <a href="tel:108" class="btn-emergency-call">
              ${IntakeState.getT('redFlagCall')}
            </a>
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      ${redFlagHtml}

      <div class="intake-card-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="intake-step-badge">Step 7 of 8</span>
          <button class="speak-btn" id="speak-step-7" title="Listen to question">
            <span>🔊</span> Speak
          </button>
        </div>
        <h2 class="intake-title" style="margin-top: 0.3rem;">${IntakeState.getT('step7Title')}</h2>
        <p class="intake-subtitle">${IntakeState.getT('step7Sub')}</p>
      </div>

      <div class="options-container">
        <div class="options-grid">
          ${IntakeConfig.medicalHistoryOptions.map(opt => `
            <button type="button" class="option-btn ${IntakeState.existingConditions.includes(opt.label) ? 'selected' : ''}" 
                    onclick="Triage.toggleMedicalHistoryOption('${opt.id}', '${opt.label}', this)">
              <span class="option-icon">${opt.icon}</span>
              <div class="option-text-group">
                <span class="option-label">${opt.label}</span>
              </div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="intake-nav-bar">
        <button class="action-btn btn-outline" onclick="Intake.prevStep()">${IntakeState.getT('backBtn')}</button>
        <button class="action-btn btn-medicine" onclick="Intake.nextStep()">${IntakeState.getT('continueBtn')}</button>
      </div>
    `;

    chatWindow.appendChild(card);

    const speakBtn = card.querySelector('#speak-step-7');
    if (speakBtn) {
      speakBtn.onclick = () => App.speakText(IntakeState.getT('step7Title'), speakBtn, IntakeState.getVoiceLang());
    }

    if (App.voiceEnabled) {
      setTimeout(() => App.speakText(IntakeState.getT('step7Title'), speakBtn, IntakeState.getVoiceLang()), 300);
    }
  },

  toggleMedicalHistoryOption(id, label, btn) {
    if (id === 'cond_none') {
      IntakeState.existingConditions = [label];
      btn.parentElement.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      return;
    }

    // Remove 'none' if selecting a condition
    IntakeState.existingConditions = IntakeState.existingConditions.filter(c => !c.includes('No known'));
    const noneBtn = btn.parentElement.querySelector('.option-btn');
    if (noneBtn) noneBtn.classList.remove('selected');

    const idx = IntakeState.existingConditions.indexOf(label);
    if (idx > -1) {
      IntakeState.existingConditions.splice(idx, 1);
      btn.classList.remove('selected');
    } else {
      IntakeState.existingConditions.push(label);
      btn.classList.add('selected');
    }
  },

  // ----------------- Question Renderer (Step 5 & 6) -----------------
  renderQuestionScreen(node, flowStep) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    chatWindow.innerHTML = '';

    const isMulti = node.is_multi_select || false;

    const card = document.createElement('div');
    card.className = 'intake-card';

    const header = document.createElement('div');
    header.className = 'intake-card-header';
    header.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span class="intake-step-badge">Step ${flowStep} of 8</span>
        <button class="speak-btn" id="speak-q-btn" title="Re-listen in selected language">
          <span>🔊</span> Speak
        </button>
      </div>
      <h2 class="intake-title" style="margin-top: 0.3rem;">${node.question}</h2>
      <p class="intake-subtitle">${isMulti ? "Select all symptoms that apply to you" : "Choose the option that best describes your condition"}</p>
    `;

    const speakBtn = header.querySelector('#speak-q-btn');
    speakBtn.onclick = () => App.speakText(node.question, speakBtn, IntakeState.getVoiceLang());

    // Options Grid
    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'options-container';

    const optionsGrid = document.createElement('div');
    optionsGrid.className = 'options-grid';

    this.selectedMultiOptions.clear();

    (node.options || []).forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `
        <span class="option-icon">${opt.icon || '🔹'}</span>
        <div class="option-text-group">
          <span class="option-label">${opt.label}</span>
          ${opt.desc ? `<span class="option-desc">${opt.desc}</span>` : ''}
        </div>
      `;

      if (isMulti) {
        btn.onclick = () => {
          if (this.selectedMultiOptions.has(opt.id)) {
            this.selectedMultiOptions.delete(opt.id);
            btn.classList.remove('selected');
          } else {
            this.selectedMultiOptions.set(opt.id, opt.label);
            btn.classList.add('selected');
          }
        };
      } else {
        btn.onclick = () => {
          optionsGrid.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          this.selectedSingleOption = opt.id;
          this.selectedSingleLabel = opt.label;
        };
      }

      optionsGrid.appendChild(btn);
    });

    optionsContainer.appendChild(optionsGrid);

    // Navigation bar with Back & Continue
    const navBar = document.createElement('div');
    navBar.className = 'intake-nav-bar';
    navBar.innerHTML = `
      <button type="button" class="action-btn btn-outline" id="q-back-btn">${IntakeState.getT('backBtn')}</button>
      <button type="button" class="action-btn btn-medicine" id="q-continue-btn">${IntakeState.getT('continueBtn')}</button>
    `;

    navBar.querySelector('#q-back-btn').onclick = () => Intake.prevStep();
    navBar.querySelector('#q-continue-btn').onclick = () => {
      if (isMulti) {
        if (this.selectedMultiOptions.size === 0) {
          alert("Please select at least one symptom or choose an option to continue.");
          return;
        }
        const ids = Array.from(this.selectedMultiOptions.keys());
        const labels = Array.from(this.selectedMultiOptions.values());
        this.history.push({
          question: node.question,
          selected: ids,
          selected_labels: labels
        });
        Intake.nextStep();
      } else {
        if (!this.selectedSingleOption) {
          alert("Please select an option to continue.");
          return;
        }
        this.history.push({
          question: node.question,
          selected: this.selectedSingleOption,
          selected_labels: this.selectedSingleLabel
        });
        Intake.nextStep();
      }
    };

    card.appendChild(header);
    card.appendChild(optionsContainer);
    card.appendChild(navBar);

    chatWindow.appendChild(card);

    if (App.voiceEnabled) {
      setTimeout(() => App.speakText(node.question, speakBtn, IntakeState.getVoiceLang()), 300);
    }
  },

  // ----------------- Step 8: Generate & Render Diagnostic Summary -----------------
  async generateDiagnosticSummary() {
    this.showTypingIndicator("Synthesizing your clinical diagnostic assessment...");

    try {
      // Injects medical history into triage payload
      if (IntakeState.existingConditions.length > 0) {
        this.history.push({
          question: "Medical History & Allergies",
          selected: "medical_history",
          selected_labels: IntakeState.existingConditions
        });
      }

      const res = await fetch('/api/chat/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: this.history,
          current_step: 3,
          selected_id: "sev_significant",
          patient: IntakeState.patient,
          language: IntakeState.language
        })
      });

      const response = await res.json();
      this.hideTypingIndicator();

      if (response.status === 'success' && response.data) {
        App.triageSummaryData = response.data;
        this.renderSummary(response.data);
      } else {
        this.renderErrorMessage("Could not generate summary. Please restart assessment.");
      }
    } catch (e) {
      this.hideTypingIndicator();
      this.renderErrorMessage("Network connection error while preparing summary.");
    }
  },

  renderSummary(data) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    chatWindow.innerHTML = '';

    App.triageSummaryData = data;

    const summaryCard = document.createElement('div');
    summaryCard.className = 'summary-card';

    const conditionName = data.recognized_condition || "Identified Febrile Condition";
    const urgency = data.urgency_badge || "moderate";

    const p = IntakeState.patient || {};
    const deptObj = IntakeConfig.departments.find(d => d.code === IntakeState.department);
    const deptLabel = deptObj ? `${deptObj.code} - ${deptObj.name}` : IntakeState.department;
    const complaintObj = IntakeConfig.complaints.find(c => c.id === IntakeState.chiefComplaint);
    const complaintLabel = IntakeState.customComplaint || (complaintObj ? complaintObj.label : 'Health Issue');

    const symptomsHtml = (data.identified_symptoms || [])
      .map(s => `<span class="symptom-chip">✓ ${s}</span>`)
      .join('');

    const lifestyleHtml = (data.lifestyle_and_care || [])
      .map(item => `<li><svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg> ${item}</li>`)
      .join('');

    const redFlagsHtml = (data.red_flags || [])
      .map(f => `<li>• ${f}</li>`)
      .join('');

    summaryCard.innerHTML = `
      <!-- Patient Information Header -->
      <div class="patient-summary-header">
        <div class="patient-info-item">
          <span class="patient-info-label">Patient Name</span>
          <span class="patient-info-val">${p.name || 'Anonymous Patient'}</span>
        </div>
        <div class="patient-info-item">
          <span class="patient-info-label">Age & Gender</span>
          <span class="patient-info-val">${p.age ? `${p.age} yrs` : 'N/A'} • ${p.gender || 'N/A'}</span>
        </div>
        <div class="patient-info-item">
          <span class="patient-info-label">Department</span>
          <span class="patient-info-val">${deptLabel}</span>
        </div>
        <div class="patient-info-item">
          <span class="patient-info-label">Chief Complaint</span>
          <span class="patient-info-val">${complaintLabel}</span>
        </div>
      </div>

      ${data.translation_note ? `
        <div style="font-size: 0.8rem; background: var(--bg-card-subtle); color: var(--text-muted); padding: 0.6rem 0.9rem; border-radius: var(--radius-sm); border-left: 3px solid var(--accent-sage);">
          ${data.translation_note}
        </div>
      ` : ''}

      <div class="summary-top-banner">
        <div class="summary-title-group">
          <h2>🩺 ${conditionName}</h2>
          <div class="summary-category">${data.condition_type || "Clinical Assessment"} • Confidence: ${data.confidence_score || "85%+"}</div>
        </div>
        <div class="urgency-badge ${urgency}">
          ● ${data.urgency_level || "Clinical Review Recommended"}
        </div>
      </div>

      <div>
        <div class="summary-section-title">🔍 Identified Symptoms</div>
        <div class="symptoms-chip-list">
          ${symptomsHtml || '<span class="symptom-chip">Reported symptoms evaluated</span>'}
        </div>
      </div>

      <div>
        <div class="summary-section-title">📋 Clinical Assessment Notes</div>
        <p style="font-size: 0.92rem; color: var(--text-main); line-height: 1.55;">
          ${data.clinical_notes || "Clinical correlation suggests symptomatic infection requiring appropriate rest and non-pharmacological care."}
        </p>
      </div>

      ${IntakeState.existingConditions.length > 0 ? `
        <div>
          <div class="summary-section-title">⚠️ Patient Medical History & Allergies</div>
          <div class="symptoms-chip-list">
            ${IntakeState.existingConditions.map(c => `<span class="symptom-chip" style="border-color: #f59e0b; color: #b45309;">• ${c}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div>
        <div class="summary-section-title">💧 Non-Medicinal Care & Supportive Measures</div>
        <ul class="care-checklist">
          ${lifestyleHtml}
        </ul>
      </div>

      ${data.red_flags && data.red_flags.length > 0 ? `
        <div class="red-flags-box">
          <strong>⚠️ Red Flag Alerts (Seek Emergency Care if experienced):</strong>
          <ul style="list-style: none; margin-top: 0.35rem; display: flex; flex-direction: column; gap: 0.25rem;">
            ${redFlagsHtml}
          </ul>
        </div>
      ` : ''}

      <div style="font-size: 0.82rem; color: var(--text-muted); background: var(--bg-card-subtle); padding: 0.8rem 1rem; border-radius: var(--radius-md); border-left: 3px solid var(--primary);">
        ℹ️ <strong>Medication Policy:</strong> By default, medicines are not prescribed in this summary. You may request AI over-the-counter guidelines below or consult a local doctor with this report.
      </div>

      <!-- Action Buttons -->
      <div class="summary-actions-grid">
        <button class="action-btn btn-medicine" onclick="Triage.requestMedicine()">
          💊 Ask AI for Medicine Advice
        </button>
        <button class="action-btn btn-doctor" onclick="Triage.goToDoctorsWithSummary()">
          👨‍⚕️ Consult Nearby Doctors
        </button>
        <button class="action-btn btn-outline" onclick="Triage.copySummaryText()">
          📋 Copy Summary
        </button>
        <button class="action-btn btn-outline" onclick="Intake.prevStep()">
          ← Back to Review
        </button>
        <button class="action-btn btn-outline" onclick="Triage.restart()">
          🔄 New Assessment
        </button>
      </div>
    `;

    chatWindow.appendChild(summaryCard);

    // Voice narration of diagnostic summary in chosen language
    if (App.voiceEnabled) {
      const voiceText = `Assessment Complete. Suspected: ${conditionName}. ${data.clinical_notes || ''}`;
      setTimeout(() => App.speakText(voiceText, null, IntakeState.getVoiceLang()), 350);
    }
  },

  async requestMedicine() {
    if (!App.triageSummaryData) {
      alert("No diagnostic summary available. Please complete triage first.");
      return;
    }

    App.openModal('medicine-modal');
    const listContainer = document.getElementById('medicine-list-container');
    const contraBox = document.getElementById('med-contraindication-box');

    if (listContainer) {
      listContainer.innerHTML = '<div style="text-align: center; padding: 1.5rem; color: var(--text-muted);">Retrieving safe OTC guidelines...</div>';
    }

    try {
      const res = await fetch('/api/chat/request-medicine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary: App.triageSummaryData, language: IntakeState.language })
      });

      const response = await res.json();
      if (response.status === 'success' && response.data) {
        const med = response.data;

        if (contraBox) {
          if (med.contraindication_warning) {
            contraBox.style.display = 'block';
            contraBox.innerHTML = `<strong>⚠️ Critical Caution:</strong> ${med.contraindication_warning}`;
          } else {
            contraBox.style.display = 'none';
          }
        }

        if (listContainer) {
          listContainer.innerHTML = (med.otc_medications || []).map(m => `
            <div class="medicine-card-item">
              <div class="med-header">
                <span class="med-name">${m.name}</span>
                <span style="font-size: 0.75rem; background: var(--primary-light); color: var(--primary); padding: 2px 7px; border-radius: var(--radius-full); font-weight: 600;">OTC Relief</span>
              </div>
              <div class="med-purpose">${m.purpose}</div>
              <div class="med-dosage"><strong>Dosage Guideline:</strong> ${m.dosage_guide}</div>
              <div class="med-precautions"><strong>Precautions:</strong> ${m.precautions}</div>
            </div>
          `).join('');

          if (med.next_step) {
            listContainer.innerHTML += `
              <div style="font-size: 0.85rem; color: #4338ca; background: #e0e7ff; padding: 0.75rem 1rem; border-radius: var(--radius-md); margin-top: 0.6rem;">
                📌 <strong>Medical Recommendation:</strong> ${med.next_step}
              </div>
            `;
          }
        }
      }
    } catch (e) {
      if (listContainer) {
        listContainer.innerHTML = '<div style="color: #ef4444; padding: 1rem;">Failed to fetch medicine advice.</div>';
      }
    }
  },

  goToDoctorsWithSummary() {
    App.showView('doctor');
  },

  copySummaryText() {
    if (!App.triageSummaryData) return;
    const d = App.triageSummaryData;
    const p = IntakeState.patient || {};
    const text = `CLINIX AI CLINICAL REPORT\nPatient: ${p.name || 'Patient'} (${p.age || 'N/A'}y, ${p.gender || 'N/A'})\nMobile: ${p.mobile || 'N/A'}\nDepartment: ${IntakeState.department}\nChief Complaint: ${IntakeState.customComplaint || IntakeState.chiefComplaint}\nMedical History: ${(IntakeState.existingConditions || []).join(', ') || 'None'}\n\nDiagnosis: ${d.recognized_condition}\nUrgency: ${d.urgency_level}\nSymptoms: ${(d.identified_symptoms || []).join(', ')}\nNotes: ${d.clinical_notes}`;
    navigator.clipboard.writeText(text).then(() => {
      alert("Clinical diagnostic summary copied to clipboard! You can share it directly with your doctor.");
    });
  },

  showTypingIndicator(message) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    this.hideTypingIndicator();

    const ind = document.createElement('div');
    ind.id = 'active-typing-indicator';
    ind.className = 'message-row ai';
    ind.innerHTML = `
      <div class="message-avatar">🩺</div>
      <div class="ai-typing-indicator">
        <div class="wave-dot"></div>
        <div class="wave-dot"></div>
        <div class="wave-dot"></div>
        <span class="ai-typing-text">${message || 'CLINIX AI is formulating next question...'}</span>
      </div>
    `;

    chatWindow.appendChild(ind);
  },

  hideTypingIndicator() {
    const ind = document.getElementById('active-typing-indicator');
    if (ind) ind.remove();
  },

  renderErrorMessage(msg) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    const div = document.createElement('div');
    div.style.cssText = 'color: #991b1b; background: #fee2e2; padding: 0.8rem 1.2rem; border-radius: 12px; font-size: 0.88rem;';
    div.textContent = `⚠️ ${msg}`;
    chatWindow.appendChild(div);
  }
};
