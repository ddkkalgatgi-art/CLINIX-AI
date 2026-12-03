/**
 * CLINIX AI - Application Controller & Voice Narration Engine
 */

const App = {
  currentView: 'landing',
  voiceEnabled: true,
  currentUtterance: null,
  triageSummaryData: null,
  _doctorFromSummary: false,

  init() {
    this.initTheme();
    this.initVoice();
    this.checkAISettings();
    this.updateGlobalLanguageUI();

    window.addEventListener('popstate', (event) => this.handlePopState(event));

    // Open on start screen by default; honor #doctor and #patient refresh rules
    const hash = window.location.hash.replace('#', '');
    if (hash === 'doctor') {
      history.replaceState({ view: 'start' }, '', '#start');
      history.pushState({ view: 'doctor', fromSummary: false }, '', '#doctor');
      this.renderView('doctor', { fromSummary: false });
    } else if (hash === 'patient') {
      if (typeof IntakeState !== 'undefined') {
        IntakeState.currentStep = 1;
      }
      history.replaceState({ view: 'start' }, '', '#start');
      history.pushState({ view: 'patient' }, '', '#patient');
      this.renderView('patient', { keepStep: false });
    } else {
      history.replaceState({ view: 'start' }, '', '#start');
      this.renderView('landing');
    }
  },

  // ---------------- Multilingual UI Sync & Mid-Flow Re-Render ----------------
  changeLanguage(langCode) {
    if (typeof appState !== 'undefined') {
      appState.lang = langCode || 'en';
    }
    this.updateGlobalLanguageUI();

    // Re-render current active view without losing any selections
    if (this.currentView === 'patient') {
      const step = (typeof IntakeState !== 'undefined' && IntakeState.currentStep) ? IntakeState.currentStep : 1;
      if (typeof Intake !== 'undefined') {
        Intake.updateProgressBar(step);
        if (step <= 4) {
          Intake.renderIntakeScreen(step);
        } else if (typeof Triage !== 'undefined') {
          Triage.rerenderCurrentScreen();
        }
      }
    } else if (this.currentView === 'doctor') {
      if (typeof Doctors !== 'undefined') {
        Doctors.renderDoctors(Doctors.allDoctors);
      }
    }
  },

  updateGlobalLanguageUI() {
    if (typeof t !== 'function') return;

    const patientLabel = t('portal_patient');
    const doctorLabel = t('portal_doctor');

    document.title = `CLINIX AI - ${patientLabel} & ${doctorLabel}`;

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('brand-badge', t('brand_badge'));
    setEl('brand-subtitle', t('brand_subtitle'));

    setEl('landing-welcome-title', t('landing_welcome_title'));
    setEl('landing-welcome-sub', t('landing_welcome_sub'));
    setEl('landing-patient-title', patientLabel);
    setEl('landing-doctor-title', doctorLabel);

    setEl('patient-back-start-btn', t('back_to_start'));
    setEl('doctor-back-start-btn', t('back_to_start'));
    setEl('confirm-start-message', t('confirm_back_start'));
    setEl('confirm-start-cancel-btn', t('btn_cancel'));
    setEl('confirm-start-ok-btn', t('btn_ok'));

    const startPatientCard = document.getElementById('start-patient-card');
    if (startPatientCard) startPatientCard.setAttribute('aria-label', patientLabel);
    const startDoctorCard = document.getElementById('start-doctor-card');
    if (startDoctorCard) startDoctorCard.setAttribute('aria-label', doctorLabel);

    const landingPatientImg = document.getElementById('landing-patient-img');
    if (landingPatientImg) landingPatientImg.alt = t('img_patient_alt');
    const landingDoctorImg = document.getElementById('landing-doctor-img');
    if (landingDoctorImg) landingDoctorImg.alt = t('img_doctor_alt');

    setEl('triage-header-title', t('triage_header_title'));
    setEl('triage-header-sub', t('triage_header_sub'));
    setEl('triage-restart-btn', t('restartBtn'));

    setEl('doctor-header-title', t('doctor_header_title'));
    setEl('doctor-header-sub', t('doctor_header_sub'));
    setEl('doctor-add-btn', t('doc_add_btn'));
    setEl('doctor-sample-btn', t('doc_sample_btn'));
    setEl('doctor-clear-btn', t('doc_clear_btn'));

    setEl('doc-spec-all', t('doc_spec_all'));
    setEl('doc-spec-gp', t('doc_spec_gp'));
    setEl('doc-spec-ped', t('doc_spec_ped'));
    setEl('doc-spec-pul', t('doc_spec_pul'));
    setEl('doc-spec-im', t('doc_spec_im'));
    setEl('doc-spec-ent', t('doc_spec_ent'));

    const docSearch = document.getElementById('doctor-search-input');
    if (docSearch) docSearch.placeholder = t('doc_search_ph');

    const patientImg = document.getElementById('img-patient-illustration');
    if (patientImg) patientImg.alt = t('img_patient_alt');
    const doctorImg = document.getElementById('img-doctor-illustration');
    if (doctorImg) doctorImg.alt = t('img_doctor_alt');

    this.updateVoiceUI();
    this.updateThemeUI();
  },

  // ---------------- View & History Management ----------------
  openPatientFromStart() {
    if (typeof IntakeState !== 'undefined') {
      IntakeState.currentStep = 1;
    }
    this.showView('patient', { keepStep: false });
  },

  openDoctorFromStart() {
    this.showView('doctor', { fromSummary: false });
  },

  handlePopState(event) {
    this.stopSpeaking();
    this.closeModal('confirm-start-modal');
    const rawView = (event.state && event.state.view) || window.location.hash.replace('#', '') || 'start';
    const normalized = rawView === 'start' ? 'landing' : rawView;
    if (normalized === 'doctor') {
      this.renderView('doctor', { fromSummary: Boolean(event.state && event.state.fromSummary) });
    } else if (normalized === 'patient') {
      this.renderView('patient', { keepStep: true });
    } else {
      this.renderView('landing');
    }
  },

  hasPatientEnteredDetails() {
    if (this.triageSummaryData) return true;
    if (typeof Triage !== 'undefined' && Object.keys(Triage.stageSelections || {}).length > 0) return true;
    if (typeof IntakeState === 'undefined') return false;
    const p = IntakeState.patient || {};
    if (IntakeState.currentStep > 1) return true;
    if ((p.name || '').trim() || String(p.age || '').trim() || (p.mobile || '').trim() || (p.email || '').trim()) return true;
    if ((IntakeState.chiefComplaints || []).length > 0 || (IntakeState.customComplaint || '').trim()) return true;
    if ((IntakeState.existingConditions || []).length > 0 || (IntakeState.allergies || []).length > 0 || (IntakeState.currentMedicines || []).length > 0) return true;
    return false;
  },

  resetPatientSession() {
    this.stopSpeaking();
    this.triageSummaryData = null;
    if (typeof IntakeState !== 'undefined') {
      IntakeState.currentStep = 1;
      IntakeState.patient = { name: '', age: '', gender: 'Male', mobile: '', email: '' };
      IntakeState.department = 'MED';
      IntakeState.chiefComplaints = [];
      IntakeState.chiefComplaint = '';
      IntakeState.customComplaint = '';
      IntakeState.existingConditions = [];
      IntakeState.allergies = [];
      IntakeState.currentMedicines = [];
      IntakeState.activeRedFlag = false;
    }
    if (typeof Triage !== 'undefined') {
      Triage.currentStage = null;
      Triage.stageOrder = [];
      Triage.stageNodes = {};
      Triage.stageSelections = {};
      Triage.lastMedicineData = null;
    }
    const chatWindow = document.getElementById('chat-window');
    if (chatWindow) {
      chatWindow.innerHTML = '';
      chatWindow.style.display = 'none';
    }
  },

  requestReturnToStart() {
    if (this.currentView === 'patient' && this.hasPatientEnteredDetails()) {
      this.updateGlobalLanguageUI();
      this.openModal('confirm-start-modal');
      return;
    }
    this.goToStartScreen();
  },

  confirmReturnToStart() {
    this.closeModal('confirm-start-modal');
    this.resetPatientSession();
    this.goToStartScreen();
  },

  goToStartScreen() {
    this.stopSpeaking();
    this.showView('landing');
  },

  showView(viewName, options = {}) {
    const normalized = (viewName === 'start' || viewName === 'landing') ? 'landing' : viewName;
    const hashName = normalized === 'landing' ? 'start' : normalized;

    if (!options.skipHistory) {
      const stateObj = { view: hashName, fromSummary: Boolean(options.fromSummary) };
      history.pushState(stateObj, '', `#${hashName}`);
    }

    this.renderView(normalized, options);
  },

  renderView(viewName, options = {}) {
    const normalized = (viewName === 'start' || viewName === 'landing') ? 'landing' : viewName;
    this.currentView = normalized;

    // Hide all views
    document.querySelectorAll('main > section').forEach(sec => sec.style.display = 'none');

    // Remove active state from all tabs (if any exist)
    document.querySelectorAll('.portal-tab-btn').forEach(btn => btn.classList.remove('active'));

    // Show target view
    const targetSection = document.getElementById(`view-${normalized}`);
    if (targetSection) {
      targetSection.style.display = 'flex';
    }

    // Auto-initialize view specific logic
    if (normalized === 'landing') {
      this.updateGlobalLanguageUI();
    } else if (normalized === 'patient') {
      if (typeof Intake !== 'undefined') {
        const targetStep = options.keepStep ? (IntakeState.currentStep || 1) : 1;
        Intake.goToStep(targetStep);
      } else if (typeof Triage !== 'undefined' && Triage.history.length === 0) {
        Triage.start();
      }
    } else if (normalized === 'doctor') {
      this._doctorFromSummary = Boolean(options.fromSummary);
      const docBackBar = document.getElementById('doctor-back-bar');
      if (docBackBar) {
        docBackBar.style.display = this._doctorFromSummary ? 'none' : '';
      }
      if (typeof Doctors !== 'undefined') {
        Doctors.fetchDoctors();
      }
    }

    // Smooth scroll to top of view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // ---------------- Voice Narration (Web Speech API) ----------------
  initVoice() {
    const saved = localStorage.getItem('clinix_voice_enabled');
    if (saved !== null) {
      this.voiceEnabled = saved === 'true';
    }
    this.updateVoiceUI();

    // Cache voices when browser initializes or changes voices
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  },

  toggleVoice() {
    this.voiceEnabled = !this.voiceEnabled;
    localStorage.setItem('clinix_voice_enabled', this.voiceEnabled);
    this.updateVoiceUI();
    if (!this.voiceEnabled) {
      this.stopSpeaking();
    }
  },

  updateVoiceUI() {
    const btn = document.getElementById('voice-toggle-btn');
    const icon = document.getElementById('voice-icon');
    if (btn && icon) {
      if (this.voiceEnabled) {
        btn.classList.add('active-voice');
        icon.textContent = '🔊';
        btn.title = typeof t === 'function' ? t('voice_on_title') : "Voice Narration is ON. Click to mute.";
      } else {
        btn.classList.remove('active-voice');
        icon.textContent = '🔇';
        btn.title = typeof t === 'function' ? t('voice_off_title') : "Voice Narration is MUTED. Click to enable.";
      }
    }
  },

  showVoiceNotice(msg) {
    let toast = document.getElementById('clinix-voice-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'clinix-voice-toast';
      toast.className = 'voice-toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span>🗣️</span><span>${msg}</span>`;
    toast.classList.add('show');
    clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  },

  speakText(text, triggerBtn = null, langCode = null) {
    if (!('speechSynthesis' in window)) {
      console.warn("Speech Synthesis not supported by this browser.");
      return;
    }

    // Always stop and cancel ongoing speech before a new utterance
    window.speechSynthesis.cancel();

    // Respect mute toggle
    if (!this.voiceEnabled) return;
    if (!text) return;

    // Clean text of emojis and markdown symbols for natural speech
    const cleanText = text
      .replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '')
      .replace(/\*/g, '')
      .replace(/#/g, '')
      .trim();

    if (!cleanText) return;

    const targetLang = langCode || (typeof appState !== 'undefined' ? appState.getVoiceLang() : 'en-IN');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.9; // Slow, calm speaking rate matching soothing clinical design
    utterance.pitch = 1.0;
    utterance.lang = targetLang;

    // Pick best matching voice for targetLang if available
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = targetLang.split('-')[0].toLowerCase();
    const matchVoice = voices.find(v => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
                       voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith(langPrefix));

    if (matchVoice) {
      utterance.voice = matchVoice;
    } else {
      // If language is not English and no voice installed for this language, show non-blocking note
      if (!targetLang.startsWith('en')) {
        const noticeMsg = typeof t === 'function' ? t('voiceNotInstalled') : "Voice for this language is not available on this device";
        this.showVoiceNotice(noticeMsg);
      }
      // Fallback voice
      const fallbackVoice = voices.find(v => (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha")) && v.lang.startsWith("en")) ||
                            voices.find(v => v.lang.startsWith("en"));
      if (fallbackVoice && targetLang.startsWith('en')) {
        utterance.voice = fallbackVoice;
      }
    }

    if (triggerBtn) {
      triggerBtn.classList.add('speaking');
      utterance.onend = () => triggerBtn.classList.remove('speaking');
      utterance.onerror = () => triggerBtn.classList.remove('speaking');
    }

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  },

  stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    document.querySelectorAll('.speak-btn').forEach(btn => btn.classList.remove('speaking'));
  },

  // ---------------- Eye-Comfort Theme (Night / Day) ----------------
  initTheme() {
    const savedTheme = localStorage.getItem('clinix_theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('eye-care-dark');
      document.documentElement.classList.add('eye-care-dark');
    }
    this.updateThemeUI();
  },

  updateThemeUI() {
    const isDark = document.body.classList.contains('eye-care-dark');
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.textContent = isDark ? '☀️' : '🌙';
      themeBtn.title = typeof t === 'function'
        ? (isDark ? t('theme_dark_title') : t('theme_light_title'))
        : (isDark ? "Switch to Soothing Light Mode" : "Switch to Eye-Comfort Night Mode");
    }
  },

  toggleTheme() {
    const isDark = document.body.classList.toggle('eye-care-dark');
    document.documentElement.classList.toggle('eye-care-dark', isDark);
    localStorage.setItem('clinix_theme', isDark ? 'dark' : 'light');
    this.updateThemeUI();
  },

  // ---------------- Modals ----------------
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('open');
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('open');
  },

  // ---------------- AI Settings (Gemini Model Configuration) ----------------
  async checkAISettings() {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      const statusEl = document.getElementById('ai-status-indicator');
      if (statusEl) {
        if (data.has_gemini_key) {
          statusEl.innerHTML = `<span style="color: var(--severity-mild-text);">● Connected</span>: Google Gemini (${data.active_model}) Key: ${data.key_hint}`;
        } else {
          statusEl.innerHTML = `<span style="color: var(--accent-text);">● Active</span>: CLINIX Calibrated Medical Knowledge Engine (Instant offline ready)`;
        }
      }
    } catch (e) {
      console.warn("Could not check AI settings:", e);
    }
  },

  async saveSettings() {
    const keyInput = document.getElementById('gemini-key-input');
    const modelSelect = document.getElementById('gemini-model-select');
    const key = keyInput.value.trim();
    const model = modelSelect.value;

    const statusEl = document.getElementById('ai-status-indicator');
    if (statusEl) statusEl.innerHTML = 'Testing connection...';

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gemini_api_key: key, gemini_model: model })
      });
      const data = await res.json();
      if (data.status === 'success') {
        if (statusEl) {
          statusEl.innerHTML = data.verified
            ? `<span style="color: var(--severity-mild-text);">✓ Successfully connected to Gemini!</span>`
            : `<span style="color: var(--accent-text);">Settings updated!</span>`;
        }
        setTimeout(() => this.closeModal('settings-modal'), 1200);
      }
    } catch (e) {
      if (statusEl) statusEl.innerHTML = `<span style="color: #ef4444;">Failed to save settings.</span>`;
    }
  }
};

window.addEventListener('DOMContentLoaded', () => App.init());
