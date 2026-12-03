/**
 * CLINIX AI - Patient Intake Configuration & State
 * Defines Language, Department, Chief Complaint, Condition, Allergy,
 * and Current Medicine datasets, multi-select Step 4, voice narration
 * on touch/focus, and intake step controllers.
 */

const IntakeConfig = {
  // ----------------- Step 1: Languages (Single-Select) -----------------
  languages: [
    { code: 'en', voiceCode: 'en-IN', name: 'English', native: 'English', sub: 'Standard' },
    { code: 'hi', voiceCode: 'hi-IN', name: 'Hindi', native: 'हिन्दी', sub: 'Hindi' },
    { code: 'ta', voiceCode: 'ta-IN', name: 'Tamil', native: 'தமிழ்', sub: 'Tamil' },
    { code: 'te', voiceCode: 'te-IN', name: 'Telugu', native: 'తెలుగు', sub: 'Telugu' },
    { code: 'bn', voiceCode: 'bn-IN', name: 'Bengali', native: 'বাংলা', sub: 'Bengali' },
    { code: 'mr', voiceCode: 'mr-IN', name: 'Marathi', native: 'मराठी', sub: 'Marathi' },
    { code: 'kn', voiceCode: 'kn-IN', name: 'Kannada', native: 'ಕನ್ನಡ', sub: 'Kannada' }
  ],

  // ----------------- Step 3: Departments (Single-Select) -----------------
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

  // ----------------- Step 4: 16 Chief Complaints (Multi-Select) -----------------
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
    { id: 'something_else', icon: '❓', cat: null, isNoneOrOther: true, get label() { return t('complaint_something_else'); } }
  ],

  // ----------------- Step 7a: Existing Conditions (Multi-Select) -----------------
  conditionOptions: [
    { id: 'cond_diabetes', icon: '🩸', get label() { return t('cond_diabetes'); } },
    { id: 'cond_htn', icon: '🩺', get label() { return t('cond_htn'); } },
    { id: 'cond_asthma', icon: '🫁', get label() { return t('cond_asthma'); } },
    { id: 'cond_heart', icon: '❤️', get label() { return t('cond_heart'); } },
    { id: 'cond_kidney_liver', icon: '🧪', get label() { return t('cond_kidney_liver'); } },
    { id: 'cond_pregnancy', icon: '🌸', get label() { return t('cond_pregnancy'); } },
    { id: 'cond_none', icon: '✖️', isNone: true, get label() { return t('cond_none'); } }
  ],

  // ----------------- Step 7b: Allergies (Multi-Select) -----------------
  allergyOptions: [
    { id: 'allergy_penicillin', icon: '💊', get label() { return t('allergy_penicillin'); } },
    { id: 'allergy_painkillers', icon: '⚠️', get label() { return t('allergy_painkillers'); } },
    { id: 'allergy_food_dust', icon: '🌾', get label() { return t('allergy_food_dust'); } },
    { id: 'allergy_other', icon: '❗', get label() { return t('allergy_other'); } },
    { id: 'allergy_none', icon: '✖️', isNone: true, get label() { return t('allergy_none'); } }
  ],

  // ----------------- Step 7c: Current Medicines (Multi-Select) -----------------
  currentMedicineOptions: [
    { id: 'curr_med_sugar', icon: '🩸', get label() { return t('curr_med_sugar'); } },
    { id: 'curr_med_bp', icon: '🩺', get label() { return t('curr_med_bp'); } },
    { id: 'curr_med_pain_fever', icon: '💊', get label() { return t('curr_med_pain_fever'); } },
    { id: 'curr_med_inhaler', icon: '🌬️', get label() { return t('curr_med_inhaler'); } },
    { id: 'curr_med_other', icon: '📝', get label() { return t('curr_med_other'); } },
    { id: 'curr_med_none', icon: '✖️', isNone: true, get label() { return t('curr_med_none'); } }
  ],

  translations: typeof TRANSLATIONS !== 'undefined' ? TRANSLATIONS : {}
};

/**
 * State object holding user intake progress and choices
 */
const IntakeState = {
  currentStep: 1, // 1 to 8
  totalSteps: 8,
  get language() {
    return typeof appState !== 'undefined' ? appState.lang : 'en';
  },
  set language(code) {
    if (typeof appState !== 'undefined') {
      appState.lang = code;
    }
  },
  patient: {
    name: '',
    age: '',
    gender: 'Male',
    mobile: '',
    email: ''
  },
  department: 'MED',
  chiefComplaints: [], // Multi-select array of complaint IDs
  chiefComplaint: '', // First selected complaint for compatibility
  customComplaint: '',
  existingConditions: [], // Array of condition IDs
  allergies: [], // Array of allergy IDs
  currentMedicines: [], // Array of current medicine IDs
  activeRedFlag: false,

  getT(key) {
    return typeof t === 'function' ? t(key, this.language) : key;
  },

  getVoiceLang() {
    return typeof appState !== 'undefined' ? appState.getVoiceLang() : 'en-IN';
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
    this.bindKeyboardContinue();
  },

  // ----------------- Enter Key Triggers Continue When Enabled -----------------
  bindKeyboardContinue() {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if (typeof App === 'undefined' || App.currentView !== 'patient') return;
      const active = document.activeElement;
      if (!active) return;

      // Let selectable option buttons or Back/action buttons handle their own Enter click
      if (active.tagName === 'BUTTON' && !active.id.includes('continue')) {
        return;
      }
      // Step 2 form handles submit natively via onsubmit
      if (IntakeState.currentStep === 2 && active.closest('form')) {
        return;
      }

      const step = IntakeState.currentStep;
      const continueBtn = step <= 4
        ? document.getElementById(`intake-continue-step-${step}`)
        : document.getElementById('q-continue-btn');

      if (continueBtn && !continueBtn.disabled) {
        e.preventDefault();
        continueBtn.click();
      }
    });
  },

  // ----------------- Debounced Voice Narration Helper -----------------
  speakDebounced(text) {
    if (!App.voiceEnabled || !text) return;
    const now = Date.now();
    if (this._lastSpokenText === text && (now - this._lastSpokenTime) < 650) {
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
            this.updateStep4ContinueState();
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
  goToStep(step, fromBack = false) {
    if (step < 1) step = 1;
    if (step > 8) step = 8;
    IntakeState.currentStep = step;

    this.updateProgressBar(step);

    const intakeContainer = document.getElementById('intake-step-container');
    const chatContainer = document.getElementById('chat-window');

    if (step <= 4) {
      if (intakeContainer) intakeContainer.style.display = 'block';
      if (chatContainer) chatContainer.style.display = 'none';
      this.renderIntakeScreen(step);

      if (App.voiceEnabled) {
        const heading = t(`step${step}Title`);
        setTimeout(() => App.speakText(heading, null, IntakeState.getVoiceLang()), 250);
      }
    } else {
      if (intakeContainer) intakeContainer.style.display = 'none';
      if (chatContainer) chatContainer.style.display = 'flex';

      if (typeof Triage !== 'undefined') {
        Triage.handleFlowStep(step, fromBack);
      }
    }

    const headerCard = document.querySelector('.triage-header-card');
    if (headerCard) {
      headerCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  },

  nextStep() {
    const s = IntakeState.currentStep;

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

    if (s === 4) {
      const custom = document.getElementById('custom-complaint-input')?.value.trim() || '';
      IntakeState.customComplaint = custom;

      if (IntakeState.chiefComplaints.length === 0 && !custom) {
        return;
      }

      IntakeState.chiefComplaint = IntakeState.chiefComplaints[0] || (custom ? 'something_else' : '');

      // Check rule-based red flag across all selected complaints
      IntakeState.activeRedFlag = IntakeState.chiefComplaints.some(id => {
        const obj = IntakeConfig.complaints.find(c => c.id === id);
        return obj && obj.redFlag;
      });
    }

    this.goToStep(s + 1, false);
  },

  prevStep() {
    const s = IntakeState.currentStep;
    if (s > 1) {
      this.goToStep(s - 1, true);
    }
  },

  // ----------------- 8-Segment Progress Bar -----------------
  updateProgressBar(step) {
    const stepTitleEl = document.getElementById('triage-step-title');
    if (stepTitleEl) {
      stepTitleEl.textContent = `${t('step_word')} ${step} ${t('of_word')} 8: ${t('prog_' + step)}`;
    }

    const splitCard = document.getElementById('patient-split-card');
    if (splitCard) {
      splitCard.classList.toggle('panel-hidden', step > 2);
    }

    for (let i = 1; i <= 8; i++) {
      const seg = document.getElementById(`segment-${i}`);
      if (seg) {
        seg.title = `${i}. ${t('prog_' + i)}`;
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

    const stepBadgeText = `${t('step_word')} ${step} ${t('of_word')} 8`;

    if (step === 1) {
      // Step 1: Choose Language (Single-select)
      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">${stepBadgeText}</div>
            <h2 class="intake-title">${t('step1Title')}</h2>
            <p class="intake-subtitle">${t('step1Sub')}</p>
          </div>

          <div class="languages-grid">
            ${IntakeConfig.languages.map(l => {
              const isSelected = IntakeState.language === l.code;
              return `
              <button type="button"
                      class="lang-card ${isSelected ? 'selected' : ''}" 
                      aria-pressed="${isSelected}"
                      aria-label="${l.name} (${l.native})"
                      onclick="Intake.selectLanguage('${l.code}')">
                <div>
                  <div class="lang-native">${l.native}</div>
                  <div class="lang-english">${l.name}</div>
                </div>
                <div class="lang-check">${isSelected ? '✓' : ''}</div>
              </button>
              `;
            }).join('')}
          </div>

          <div class="intake-nav-bar">
            <button type="button" class="action-btn btn-outline" disabled>${t('btn_back')}</button>
            <button type="button" id="intake-continue-step-1" class="action-btn btn-medicine" onclick="Intake.nextStep()">${t('btn_continue')}</button>
          </div>
        </div>
      `;
    } else if (step === 2) {
      // Step 2: Basic Details (Sign-in)
      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">${stepBadgeText}</div>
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
                       onfocus="Intake.onFieldFocus('name')"
                       oninput="IntakeState.patient.name = this.value" />
                <button type="button" class="mic-input-btn" data-target="patient-name"
                        title="${t('btn_speak')}"
                        aria-label="${t('btn_speak')}"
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
                       onfocus="Intake.onFieldFocus('age')"
                       oninput="IntakeState.patient.age = this.value" />
              </div>
              <div class="form-group">
                <label for="patient-gender">${t('genderLabel')} *</label>
                <select id="patient-gender" class="filter-select" style="width: 100%;"
                        onfocus="Intake.onFieldFocus('gender')"
                        onchange="IntakeState.patient.gender = this.value">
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
                       onfocus="Intake.onFieldFocus('mobile')"
                       oninput="IntakeState.patient.mobile = this.value" />
              </div>
              <div class="form-group">
                <label for="patient-email">${t('emailLabel')}</label>
                <input type="email" id="patient-email" placeholder="${t('emailPlaceholder')}" 
                       value="${IntakeState.patient.email}" 
                       onfocus="Intake.onFieldFocus('email')"
                       oninput="IntakeState.patient.email = this.value" />
                <span style="font-size: 0.75rem; color: var(--text-muted);">${t('emailHelp')}</span>
              </div>
            </div>

            <div class="intake-nav-bar">
              <button type="button" class="action-btn btn-outline" onclick="Intake.prevStep()">${t('btn_back')}</button>
              <button type="submit" id="intake-continue-step-2" class="action-btn btn-medicine">${t('btn_continue')}</button>
            </div>
          </form>
        </div>
      `;
    } else if (step === 3) {
      // Step 3: Choose Department (Single-select)
      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">${stepBadgeText}</div>
            <h2 class="intake-title">${t('step3Title')}</h2>
            <p class="intake-subtitle">${t('step3Sub')}</p>
          </div>

          <div class="departments-grid">
            ${IntakeConfig.departments.map(d => {
              const deptName = t('dept_' + d.code + '_name');
              const deptDesc = t('dept_' + d.code + '_desc');
              const isSelected = IntakeState.department === d.code;
              return `
              <button type="button"
                      class="dept-card ${isSelected ? 'selected' : ''}"
                      data-code="${d.code}"
                      aria-pressed="${isSelected}"
                      aria-label="${deptName} - ${deptDesc}"
                      onclick="Intake.selectDepartment('${d.code}', true)"
                      onfocus="Intake.onCardFocus(t('dept_' + '${d.code}' + '_name'))">
                <div class="dept-icon">${d.icon}</div>
                <div class="dept-info">
                  <div class="dept-code-tag">${d.code}</div>
                  <div class="dept-name">${deptName}</div>
                  <div class="dept-desc">${deptDesc}</div>
                </div>
                <div class="dept-check">${isSelected ? '✓' : ''}</div>
              </button>
              `;
            }).join('')}
          </div>

          <div class="intake-nav-bar">
            <button type="button" class="action-btn btn-outline" onclick="Intake.prevStep()">${t('btn_back')}</button>
            <button type="button" id="intake-continue-step-3" class="action-btn btn-medicine" onclick="Intake.nextStep()">${t('btn_continue')}</button>
          </div>
        </div>
      `;
    } else if (step === 4) {
      // Step 4: Chief Complaint (Multi-select + free-text + voice mic)
      const canContinue = IntakeState.chiefComplaints.length > 0 || (IntakeState.customComplaint && IntakeState.customComplaint.trim().length > 0);

      container.innerHTML = `
        <div class="intake-card">
          <div class="intake-card-header">
            <div class="intake-step-badge">${stepBadgeText}</div>
            <h2 class="intake-title">${t('step4Title')}</h2>
            <p class="intake-subtitle">${t('step4Sub')}</p>
            <div class="hint-multi-select">✨ ${t('hint_multi_select')}</div>
          </div>

          <div class="complaints-grid">
            ${IntakeConfig.complaints.map(c => {
              const complaintLabel = t('complaint_' + c.id);
              const isSelected = IntakeState.chiefComplaints.includes(c.id);
              return `
              <button type="button"
                      class="complaint-card ${isSelected ? 'selected' : ''}"
                      data-id="${c.id}"
                      aria-pressed="${isSelected}"
                      aria-label="${complaintLabel}"
                      onclick="Intake.toggleComplaint('${c.id}', true)"
                      onfocus="Intake.onCardFocus(t('complaint_' + '${c.id}'))">
                <span class="complaint-card-left">
                  <span class="complaint-icon">${c.icon}</span>
                  <span class="complaint-label">${complaintLabel}</span>
                </span>
                <span class="option-tick">${isSelected ? '✓' : ''}</span>
              </button>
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
                     oninput="IntakeState.customComplaint = this.value; Intake.updateStep4ContinueState();" />
              <button type="button" id="voice-input-btn" class="mic-input-btn" data-target="custom-complaint-input"
                      title="${t('btn_speak')}"
                      aria-label="${t('btn_speak')}"
                      onclick="Intake.toggleVoiceInput('custom-complaint-input')">
                🎙️
              </button>
            </div>
            <div id="voice-input-status" style="font-size: 0.78rem; color: var(--primary); margin-top: 0.25rem; font-weight: 600;"></div>
          </div>

          <div class="intake-nav-bar">
            <button type="button" class="action-btn btn-outline" onclick="Intake.prevStep()">${t('btn_back')}</button>
            <button type="button" id="intake-continue-step-4" class="action-btn btn-medicine" onclick="Intake.nextStep()" ${canContinue ? '' : 'disabled'}>${t('btn_continue')}</button>
          </div>
        </div>
      `;
    }
  },

  selectLanguage(code) {
    appState.lang = code;
    if (typeof App.updateGlobalLanguageUI === 'function') {
      App.updateGlobalLanguageUI();
    }
    this.renderIntakeScreen(IntakeState.currentStep || 1);
    this.updateProgressBar(IntakeState.currentStep || 1);
    if (App.voiceEnabled) {
      App.speakText(t('step1Title'), null, appState.getVoiceLang());
    }
  },

  selectDepartment(code, fromUser = true) {
    IntakeState.department = code;
    const cards = document.querySelectorAll('.dept-card');
    cards.forEach(card => {
      const match = card.getAttribute('data-code') === code;
      card.classList.toggle('selected', match);
      card.setAttribute('aria-pressed', match ? 'true' : 'false');
      const checkEl = card.querySelector('.dept-check');
      if (checkEl) checkEl.textContent = match ? '✓' : '';
    });
    if (fromUser) {
      const deptName = t('dept_' + code + '_name');
      this.speakDebounced(deptName);
    }
  },

  toggleComplaint(id, fromUser = true) {
    const idx = IntakeState.chiefComplaints.indexOf(id);
    let wasSelected = false;

    if (id === 'something_else') {
      if (idx > -1) {
        IntakeState.chiefComplaints = [];
      } else {
        IntakeState.chiefComplaints = ['something_else'];
        wasSelected = true;
      }
    } else {
      // Remove 'something_else' if selecting a real complaint
      IntakeState.chiefComplaints = IntakeState.chiefComplaints.filter(x => x !== 'something_else');
      const curIdx = IntakeState.chiefComplaints.indexOf(id);
      if (curIdx > -1) {
        IntakeState.chiefComplaints.splice(curIdx, 1);
      } else {
        IntakeState.chiefComplaints.push(id);
        wasSelected = true;
      }
    }

    IntakeState.chiefComplaint = IntakeState.chiefComplaints[0] || '';

    const cards = document.querySelectorAll('.complaint-card');
    cards.forEach(card => {
      const cid = card.getAttribute('data-id');
      const isSel = IntakeState.chiefComplaints.includes(cid);
      card.classList.toggle('selected', isSel);
      card.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      const tickEl = card.querySelector('.option-tick');
      if (tickEl) tickEl.textContent = isSel ? '✓' : '';
    });

    this.updateStep4ContinueState();

    // Speak card label ONLY when toggled ON (never on deselect)
    if (fromUser && wasSelected) {
      const complaintLabel = t('complaint_' + id);
      this.speakDebounced(complaintLabel);
    }
  },

  updateStep4ContinueState() {
    const btn = document.getElementById('intake-continue-step-4');
    if (!btn) return;
    const hasCard = IntakeState.chiefComplaints.length > 0;
    const hasText = !!(IntakeState.customComplaint && IntakeState.customComplaint.trim().length > 0);
    btn.disabled = !(hasCard || hasText);
  }
};

window.addEventListener('DOMContentLoaded', () => Intake.init());
