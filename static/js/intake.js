/**
 * CLINIX AI - Patient Intake Configuration & State
 * Defines Language, Department, and Chief Complaint datasets,
 * translations for core UI prompts, voice narration on touch/focus,
 * and intake step controllers.
 */

const IntakeConfig = {
  // ----------------- Step 1: Languages -----------------
  languages: [
    { code: 'en', voiceCode: 'en-IN', name: 'English', native: 'English', sub: 'Standard' },
    { code: 'hi', voiceCode: 'hi-IN', name: 'Hindi', native: 'हिन्दी', sub: 'Hindi' },
    { code: 'ta', voiceCode: 'ta-IN', name: 'Tamil', native: 'தமிழ்', sub: 'Tamil' },
    { code: 'te', voiceCode: 'te-IN', name: 'Telugu', native: 'తెలుగు', sub: 'Telugu' },
    { code: 'bn', voiceCode: 'bn-IN', name: 'Bengali', native: 'বাংলা', sub: 'Bengali' },
    { code: 'mr', voiceCode: 'mr-IN', name: 'Marathi', native: 'मराठी', sub: 'Marathi' },
    { code: 'kn', voiceCode: 'kn-IN', name: 'Kannada', native: 'ಕನ್ನಡ', sub: 'Kannada' }
  ],

  // ----------------- Step 3: Departments -----------------
  // Internal department codes (MED, CAR, PUL...) are preserved for triage and backend routing
  departments: [
    { code: 'MED', icon: '🩺', get name() { return t('dept_MED_name'); }, get desc() { return t('dept_MED_desc'); } },
    { code: 'CAR', icon: '❤️', get name() { return t('dept_CAR_name'); }, get desc() { return t('dept_CAR_desc'); } },
    { code: 'PUL', icon: '🫁', get name() { return t('dept_PUL_name'); }, get desc() { return t('dept_PUL_desc'); } },
    { code: 'GAS', icon: '🤢', get name() { return t('dept_GAS_name'); }, get desc() { return t('dept_GAS_desc'); } },
    { code: 'ORT', icon: '🦴', get name() { return t('dept_ORT_name'); }, get desc() { return t('dept_ORT_desc'); } },
    { code: 'PED', icon: '👶', get name() { return t('dept_PED_name'); }, get desc() { return t('dept_PED_desc'); } },
    { code: 'OBG', icon: '🌸', get name() { return t('dept_OBG_name'); }, get desc() { return t('dept_OBG_desc'); } },
    { code: 'SUR', icon: '🩹', get name() { return t('dept_SUR_name'); }, get desc() { return t('dept_SUR_desc'); } },
    { code: 'DER', icon: '🔴', get name() { return t('dept_DER_name'); }, get desc() { return t('dept_DER_desc'); } },
    { code: 'ENT', icon: '👂', get name() { return t('dept_ENT_name'); }, get desc() { return t('dept_ENT_desc'); } }
  ],

  // ----------------- Step 4: 16 Chief Complaints -----------------
  // Internal complaint IDs (fever, chest_pain...) are preserved for triage and backend routing
  complaints: [
    { id: 'fever', icon: '🌡️', cat: 'cat_fever', get label() { return t('complaint_fever'); } },
    { id: 'cough_cold', icon: '🤧', cat: 'cat_respiratory', get label() { return t('complaint_cough_cold'); } },
    { id: 'chest_pain', icon: '🚨', cat: 'cat_chest_breathing', redFlag: true, get label() { return t('complaint_chest_pain'); } },
    { id: 'breathlessness', icon: '🫁', cat: 'cat_chest_breathing', redFlag: true, get label() { return t('complaint_breathlessness'); } },
    { id: 'headache', icon: '🤕', cat: 'cat_headache_body', get label() { return t('complaint_headache'); } },
    { id: 'stomach_pain', icon: '🤢', cat: 'cat_gastric', get label() { return t('complaint_stomach_pain'); } },
    { id: 'loose_stools', icon: '🚽', cat: 'cat_gastric', get label() { return t('complaint_loose_stools'); } },
    { id: 'weakness', icon: '🥱', cat: 'cat_fever', get label() { return t('complaint_weakness'); } },
    { id: 'body_pain', icon: '🦴', cat: 'cat_headache_body', get label() { return t('complaint_body_pain'); } },
    { id: 'skin_problem', icon: '🔴', cat: 'cat_skin_allergy', get label() { return t('complaint_skin_problem'); } },
    { id: 'urine_problem', icon: '💧', cat: 'cat_fever', get label() { return t('complaint_urine_problem'); } },
    { id: 'diabetes_check', icon: '🩸', cat: 'cat_fever', get label() { return t('complaint_diabetes_check'); } },
    { id: 'bp_check', icon: '🩺', cat: 'cat_headache_body', get label() { return t('complaint_bp_check'); } },
    { id: 'injury_fall', icon: '🩹', cat: 'cat_headache_body', get label() { return t('complaint_injury_fall'); } },
    { id: 'womens_health', icon: '🌸', cat: 'cat_gastric', get label() { return t('complaint_womens_health'); } },
    { id: 'something_else', icon: '❓', cat: null, get label() { return t('complaint_something_else'); } }
  ],

  // ----------------- Step 7: Medical History & Allergies Options -----------------
  medicalHistoryOptions: [
    { id: 'cond_none', label: 'No known chronic conditions or allergies', icon: '✅' },
    { id: 'cond_diabetes', label: 'Diabetes Mellitus (High Blood Sugar)', icon: '🩸' },
    { id: 'cond_htn', label: 'Hypertension (High Blood Pressure)', icon: '🩺' },
    { id: 'cond_asthma', label: 'Asthma / Chronic Breathing Issue', icon: '🫁' },
    { id: 'cond_heart', label: 'Heart Disease / Previous Stent / Bypass', icon: '❤️' },
    { id: 'cond_allergy', label: 'Known Drug Allergy (Penicillin, Sulfa, NSAIDs)', icon: '⚠️' },
    { id: 'cond_meds', label: 'Currently taking daily prescription medications', icon: '💊' },
    { id: 'cond_pregnancy', label: 'Currently pregnant or breastfeeding', icon: '🌸' }
  ],

  translations: typeof TRANSLATIONS !== 'undefined' ? TRANSLATIONS : {}
};

/**
 * State object holding user intake progress and choices
 */
const IntakeState = {
  currentStep: 1, // 1 to 8
  totalSteps: 8,
  language: 'en',
  patient: {
    name: '',
    age: '',
    gender: 'Male',
    mobile: '',
    email: ''
  },
  department: 'MED',
  chiefComplaint: 'fever',
  customComplaint: '',
  existingConditions: [],
  activeRedFlag: false,

  getT(key) {
    if (typeof t === 'function') {
      return t(key, this.language);
    }
    const lang = this.language || 'en';
    const dict = IntakeConfig.translations[lang] || IntakeConfig.translations['en'];
    return (dict && dict[key]) || (IntakeConfig.translations['en'] && IntakeConfig.translations['en'][key]) || key;
  },

  getVoiceLang() {
    const found = IntakeConfig.languages.find(l => l.code === this.language);
    return found ? found.voiceCode : 'en-IN';
  }
};

/**
 * Intake UI Controller
 */
const Intake = {
  recognition: null,
  isListening: false,
  currentTargetInputId: null,

  _lastSpokenText: '',
  _lastSpokenTime: 0,

  init() {
    this.initSpeechRecognition();
  },

  // ----------------- Debounced Voice Narration Helper -----------------
  speakDebounced(text) {
    if (!App.voiceEnabled || !text) return;
    const now = Date.now();
    if (this._lastSpokenText === text && (now - this._lastSpokenTime) < 700) {
      return;
    }
    this._lastSpokenText = text;
    this._lastSpokenTime = now;
    App.speakText(text, null, IntakeState.getVoiceLang());
  },

  // Voice on focus for input fields in Step 2 & 4
  onFieldFocus(fieldName) {
    let speakStr = '';
    if (fieldName === 'name') {
      speakStr = t('nameLabel');
    } else if (fieldName === 'age') {
      speakStr = t('ageLabel');
    } else if (fieldName === 'gender') {
      speakStr = t('genderLabel');
    } else if (fieldName === 'mobile') {
      speakStr = `${t('mobileLabel')}. ${t('mobilePlaceholder')}`;
    } else if (fieldName === 'email') {
      speakStr = `${t('emailLabel')}. ${t('emailHelp')}`;
    } else if (fieldName === 'customComplaint') {
      speakStr = t('orType');
    }
    if (speakStr) {
      this.speakDebounced(speakStr);
    }
  },

  // Voice on keyboard focus for cards
  onCardFocus(text) {
    if (text) {
      this.speakDebounced(text);
    }
  },

  // ----------------- Speech-To-Text (Voice Input) -----------------
  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;

      this.recognition.onstart = () => {
        this.isListening = true;
        const targetId = this.currentTargetInputId || 'custom-complaint-input';
        const btn = document.querySelector(`.mic-input-btn[data-target="${targetId}"]`) ||
                    document.getElementById('voice-input-btn');
        const helper = document.getElementById('voice-input-status');
        if (btn) btn.classList.add('listening');
        if (helper) helper.textContent = t('voiceListening');
      };

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        const targetId = this.currentTargetInputId || 'custom-complaint-input';
        const input = document.getElementById(targetId);
        if (input) {
          input.value = transcript;
          if (targetId === 'patient-name') {
            IntakeState.patient.name = transcript;
          } else if (targetId === 'custom-complaint-input') {
            IntakeState.customComplaint = transcript;
          }
        }
      };

      this.recognition.onerror = () => {
        this.stopVoiceInput();
      };

      this.recognition.onend = () => {
        this.stopVoiceInput();
      };
    }
  },

  toggleVoiceInput(targetInputId = 'custom-complaint-input') {
    if (!this.recognition) {
      const unavailableMsg = t('voiceUnavailable');
      if (typeof App.showVoiceNotice === 'function') {
        App.showVoiceNotice(unavailableMsg);
      } else {
        alert(unavailableMsg);
      }
      return;
    }
    if (this.isListening) {
      this.recognition.stop();
    } else {
      this.currentTargetInputId = targetInputId;
      // Set recognition language to current selected language code (e.g. kn-IN, hi-IN)
      this.recognition.lang = IntakeState.getVoiceLang();
      try {
        this.recognition.start();
      } catch (e) {
        console.warn("Speech recognition start error:", e);
      }
    }
  },

  stopVoiceInput() {
    this.isListening = false;
    document.querySelectorAll('.mic-input-btn').forEach(btn => btn.classList.remove('listening'));
    const helper = document.getElementById('voice-input-status');
    if (helper) helper.textContent = '';
  },

  // ----------------- Step Progression & View Switching -----------------
  goToStep(step) {
    if (step < 1) step = 1;
    if (step > 8) step = 8;
    IntakeState.currentStep = step;

    this.updateProgressBar(step);

    // Containers
    const intakeContainer = document.getElementById('intake-step-container');
    const chatContainer = document.getElementById('chat-window');

    if (step <= 4) {
      // Intake screens
      if (intakeContainer) intakeContainer.style.display = 'block';
      if (chatContainer) chatContainer.style.display = 'none';
      this.renderIntakeScreen(step);

      // Speak screen heading automatically when a new screen opens (respects mute toggle)
      if (App.voiceEnabled) {
        const heading = t(`step${step}Title`);
        setTimeout(() => App.speakText(heading, null, IntakeState.getVoiceLang()), 250);
      }
    } else {
      // Triage questions & summary screens
      if (intakeContainer) intakeContainer.style.display = 'none';
      if (chatContainer) chatContainer.style.display = 'flex';

      if (typeof Triage !== 'undefined') {
        Triage.handleFlowStep(step);
      }
    }

    // Scroll smoothly to top of triage card
    const headerCard = document.querySelector('.triage-header-card');
    if (headerCard) {
      headerCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  },

  nextStep() {
    const s = IntakeState.currentStep;

    // Validation for Step 2 (Patient Details)
    if (s === 2) {
      const nameInput = document.getElementById('patient-name');
      const ageInput = document.getElementById('patient-age');
      const genderInput = document.getElementById('patient-gender');
      const mobileInput = document.getElementById('patient-mobile');
      const emailInput = document.getElementById('patient-email');

      const name = nameInput ? nameInput.value.trim() : '';
      const age = ageInput ? parseInt(ageInput.value) : NaN;
      const gender = genderInput ? genderInput.value : 'Male';
      const mobile = mobileInput ? mobileInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';

      const errorEl = document.getElementById('step2-error');

      if (!name) {
        const msg = t('err_name_required');
        if (errorEl) errorEl.textContent = msg;
        this.speakDebounced(msg);
        if (nameInput) nameInput.focus();
        return;
      }
      if (!age || age < 1 || age > 120) {
        const msg = t('err_age_invalid');
        if (errorEl) errorEl.textContent = msg;
        this.speakDebounced(msg);
        if (ageInput) ageInput.focus();
        return;
      }
      if (!mobile || !/^[6-9]\d{9}$/.test(mobile.replace(/\D/g, ''))) {
        const msg = t('err_mobile_invalid');
        if (errorEl) errorEl.textContent = msg;
        this.speakDebounced(msg);
        if (mobileInput) mobileInput.focus();
        return;
      }

      if (errorEl) errorEl.textContent = "";

      IntakeState.patient.name = name;
      IntakeState.patient.age = age;
      IntakeState.patient.gender = gender;
      IntakeState.patient.mobile = mobile;
      IntakeState.patient.email = email;
    }

    // Capture Step 4 custom text if typed
    if (s === 4) {
      const custom = document.getElementById('custom-complaint-input')?.value.trim();
      if (custom) {
        IntakeState.customComplaint = custom;
      }

      // Check rule-based red flag immediately
      const complaintObj = IntakeConfig.complaints.find(c => c.id === IntakeState.chiefComplaint);
      if (complaintObj && complaintObj.redFlag) {
        IntakeState.activeRedFlag = true;
      }
    }

    this.goToStep(s + 1);
  },

  prevStep() {
    const s = IntakeState.currentStep;
    if (s > 1) {
      this.goToStep(s - 1);
    }
  },

  // ----------------- 8-Segment Progress Bar -----------------
  updateProgressBar(step) {
    const labels = [
      "1. Language",
      "2. Details",
      "3. Dept",
      "4. Complaint",
      "5. Character",
      "6. Symptoms",
      "7. History",
      "8. Summary"
    ];

    const stepTitleEl = document.getElementById('triage-step-title');
    if (stepTitleEl) {
      stepTitleEl.textContent = `Step ${step} of 8: ${labels[step - 1].split('. ')[1]}`;
    }

    for (let i = 1; i <= 8; i++) {
      const seg = document.getElementById(`segment-${i}`);
      if (seg) {
        seg.classList.remove('active', 'completed');
        if (i < step) {
          seg.classList.add('completed');
        } else if (i === step) {
          seg.classList.add('active');
        }
      }
    }
  },

  // ----------------- Screen Renderers (Steps 1 to 4) -----------------
  renderIntakeScreen(step) {
    const container = document.getElementById('intake-step-container');
    if (!container) return;

    if (step === 1) {
      // Step 1: Choose Language
      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">Step 1 of 8</div>
            <h2 class="intake-title">${t('step1Title')}</h2>
            <p class="intake-subtitle">${t('step1Sub')}</p>
          </div>

          <div class="languages-grid">
            ${IntakeConfig.languages.map(l => `
              <div class="lang-card ${IntakeState.language === l.code ? 'selected' : ''}" 
                   role="button" tabindex="0"
                   aria-label="${l.name} (${l.native})"
                   onclick="Intake.selectLanguage('${l.code}')"
                   onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();Intake.selectLanguage('${l.code}');}">
                <div class="lang-native">${l.native}</div>
                <div class="lang-english">${l.name}</div>
                <div class="lang-check">${IntakeState.language === l.code ? '✓' : ''}</div>
              </div>
            `).join('')}
          </div>

          <div class="intake-nav-bar">
            <button class="action-btn btn-outline" disabled>${t('btn_back')}</button>
            <button class="action-btn btn-medicine" onclick="Intake.nextStep()">${t('btn_continue')}</button>
          </div>
        </div>
      `;
    } else if (step === 2) {
      // Step 2: Basic Details (Sign-in)
      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">Step 2 of 8</div>
            <h2 class="intake-title">${t('step2Title')}</h2>
            <p class="intake-subtitle">${t('step2Sub')}</p>
          </div>

          <div id="step2-error" style="color: #ef4444; font-size: 0.85rem; margin-bottom: 0.8rem; font-weight: 600;"></div>

          <form onsubmit="event.preventDefault(); Intake.nextStep();" class="intake-form">
            <div class="form-group">
              <label for="patient-name">${t('nameLabel')} *</label>
              <div style="position: relative; display: flex; align-items: center;">
                <input type="text" id="patient-name" placeholder="${t('namePlaceholder')}" 
                       value="${IntakeState.patient.name}" required 
                       style="width: 100%; padding-right: 2.8rem;"
                       onfocus="Intake.onFieldFocus('name')" />
                <button type="button" class="mic-input-btn" data-target="patient-name"
                        title="${t('btn_speak')}"
                        onclick="Intake.toggleVoiceInput('patient-name')">
                  🎙️
                </button>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="patient-age">${t('ageLabel')} *</label>
                <input type="number" id="patient-age" placeholder="${t('agePlaceholder')}" 
                       min="1" max="120" value="${IntakeState.patient.age || ''}" required 
                       onfocus="Intake.onFieldFocus('age')" />
              </div>
              <div class="form-group">
                <label for="patient-gender">${t('genderLabel')} *</label>
                <select id="patient-gender" class="filter-select" style="width: 100%;"
                        onfocus="Intake.onFieldFocus('gender')">
                  <option value="Male" ${IntakeState.patient.gender === 'Male' ? 'selected' : ''}>${t('genderMale')}</option>
                  <option value="Female" ${IntakeState.patient.gender === 'Female' ? 'selected' : ''}>${t('genderFemale')}</option>
                  <option value="Other" ${IntakeState.patient.gender === 'Other' ? 'selected' : ''}>${t('genderOther')}</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="patient-mobile">${t('mobileLabel')} *</label>
                <input type="tel" id="patient-mobile" placeholder="${t('mobilePlaceholder')}" 
                       value="${IntakeState.patient.mobile}" required 
                       onfocus="Intake.onFieldFocus('mobile')" />
              </div>
              <div class="form-group">
                <label for="patient-email">${t('emailLabel')}</label>
                <input type="email" id="patient-email" placeholder="${t('emailPlaceholder')}" 
                       value="${IntakeState.patient.email}" 
                       onfocus="Intake.onFieldFocus('email')" />
                <span style="font-size: 0.75rem; color: var(--text-muted);">${t('emailHelp')}</span>
              </div>
            </div>

            <div class="intake-nav-bar">
              <button type="button" class="action-btn btn-outline" onclick="Intake.prevStep()">${t('btn_back')}</button>
              <button type="submit" class="action-btn btn-medicine">${t('btn_continue')}</button>
            </div>
          </form>
        </div>
      `;
    } else if (step === 3) {
      // Step 3: Choose Department
      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">Step 3 of 8</div>
            <h2 class="intake-title">${t('step3Title')}</h2>
            <p class="intake-subtitle">${t('step3Sub')}</p>
          </div>

          <div class="departments-grid">
            ${IntakeConfig.departments.map(d => {
              const deptName = t('dept_' + d.code + '_name');
              const deptDesc = t('dept_' + d.code + '_desc');
              return `
              <div class="dept-card ${IntakeState.department === d.code ? 'selected' : ''}"
                   data-code="${d.code}"
                   role="button" tabindex="0"
                   aria-label="${deptName} - ${deptDesc}"
                   onclick="Intake.selectDepartment('${d.code}', true)"
                   onfocus="Intake.onCardFocus(t('dept_' + '${d.code}' + '_name'))"
                   onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();Intake.selectDepartment('${d.code}', true);}">
                <div class="dept-icon">${d.icon}</div>
                <div class="dept-info">
                  <div class="dept-code-tag">${d.code}</div>
                  <div class="dept-name">${deptName}</div>
                  <div class="dept-desc">${deptDesc}</div>
                </div>
                <div class="dept-check">${IntakeState.department === d.code ? '✓' : ''}</div>
              </div>
              `;
            }).join('')}
          </div>

          <div class="intake-nav-bar">
            <button class="action-btn btn-outline" onclick="Intake.prevStep()">${t('btn_back')}</button>
            <button class="action-btn btn-medicine" onclick="Intake.nextStep()">${t('btn_continue')}</button>
          </div>
        </div>
      `;
    } else if (step === 4) {
      // Step 4: Chief Complaint (16 cards + free-text + voice mic)
      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">Step 4 of 8</div>
            <h2 class="intake-title">${t('step4Title')}</h2>
            <p class="intake-subtitle">${t('step4Sub')}</p>
          </div>

          <div class="complaints-grid">
            ${IntakeConfig.complaints.map(c => {
              const complaintLabel = t('complaint_' + c.id);
              return `
              <div class="complaint-card ${IntakeState.chiefComplaint === c.id ? 'selected' : ''}"
                   data-id="${c.id}"
                   role="button" tabindex="0"
                   aria-label="${complaintLabel}"
                   onclick="Intake.selectComplaint('${c.id}', true)"
                   onfocus="Intake.onCardFocus(t('complaint_' + '${c.id}'))"
                   onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();Intake.selectComplaint('${c.id}', true);}">
                <span class="complaint-icon">${c.icon}</span>
                <span class="complaint-label">${complaintLabel}</span>
              </div>
              `;
            }).join('')}
          </div>

          <!-- Free-text input with voice input mic -->
          <div class="complaint-input-wrapper" style="margin-top: 1.4rem;">
            <label for="custom-complaint-input" style="font-size: 0.85rem; font-weight: 600; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
              ${t('orType')}
            </label>
            <div style="position: relative; display: flex; align-items: center;">
              <input type="text" id="custom-complaint-input" 
                     placeholder="${t('orType')}"
                     value="${IntakeState.customComplaint}"
                     style="width: 100%; padding: 0.8rem 2.8rem 0.8rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-light); background: var(--bg-card); color: var(--text-main); font-size: 0.9rem;"
                     onfocus="Intake.onFieldFocus('customComplaint')"
                     oninput="IntakeState.customComplaint = this.value" />
              <button type="button" id="voice-input-btn" class="mic-input-btn" data-target="custom-complaint-input"
                      title="${t('btn_speak')}"
                      onclick="Intake.toggleVoiceInput('custom-complaint-input')">
                🎙️
              </button>
            </div>
            <div id="voice-input-status" style="font-size: 0.78rem; color: var(--primary); margin-top: 0.25rem; font-weight: 600;"></div>
          </div>

          <div class="intake-nav-bar">
            <button class="action-btn btn-outline" onclick="Intake.prevStep()">${t('btn_back')}</button>
            <button class="action-btn btn-medicine" onclick="Intake.nextStep()">${t('btn_continue')}</button>
          </div>
        </div>
      `;
    }
  },

  selectLanguage(code) {
    IntakeState.language = code;
    // Re-render current screen immediately in the chosen language
    this.renderIntakeScreen(IntakeState.currentStep || 1);
    this.updateProgressBar(IntakeState.currentStep || 1);
    // Announce title in newly selected language if voice enabled
    if (App.voiceEnabled) {
      App.speakText(t('step1Title'), null, IntakeState.getVoiceLang());
    }
  },

  selectDepartment(code, fromUser = true) {
    IntakeState.department = code;
    // Smooth in-place visual update for card selection
    const cards = document.querySelectorAll('.dept-card');
    cards.forEach(card => {
      const match = card.getAttribute('data-code') === code;
      card.classList.toggle('selected', match);
      const checkEl = card.querySelector('.dept-check');
      if (checkEl) checkEl.textContent = match ? '✓' : '';
    });
    // Speak card name aloud on touch/click
    if (fromUser) {
      const deptName = t('dept_' + code + '_name');
      this.speakDebounced(deptName);
    }
  },

  selectComplaint(id, fromUser = true) {
    IntakeState.chiefComplaint = id;
    // Smooth in-place visual update for card selection
    const cards = document.querySelectorAll('.complaint-card');
    cards.forEach(card => {
      const match = card.getAttribute('data-id') === id;
      card.classList.toggle('selected', match);
    });
    // Speak card label aloud on touch/click
    if (fromUser) {
      const complaintLabel = t('complaint_' + id);
      this.speakDebounced(complaintLabel);
    }
  }
};

window.addEventListener('DOMContentLoaded', () => Intake.init());
