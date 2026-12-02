/**
 * CLINIX AI - Application Controller & Voice Narration Engine
 */

const App = {
  currentView: 'landing',
  voiceEnabled: true,
  currentUtterance: null,
  triageSummaryData: null,

  init() {
    this.initTheme();
    this.initVoice();
    this.checkAISettings();
    this.updateGlobalLanguageUI();

    // Open directly on Step 1 (Choose language) of the patient flow unless #doctor or #landing is explicitly requested
    const hash = window.location.hash.replace('#', '');
    if (hash === 'doctor' || hash === 'landing') {
      this.showView(hash);
    } else {
      if (typeof IntakeState !== 'undefined') {
        IntakeState.currentStep = 1;
      }
      this.showView('patient');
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

    setEl('landing-patient-title', patientLabel);
    setEl('landing-doctor-title', doctorLabel);
    setEl('landing-patient-btn-text', t('portal_patient_btn'));
    setEl('landing-doctor-btn-text', t('portal_doctor_btn'));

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

    this.updateVoiceUI();
    this.updateThemeUI();
  },

  // ---------------- View Management ----------------
  showView(viewName) {
    this.currentView = viewName;
    window.location.hash = viewName;

    // Hide all views
    document.querySelectorAll('main > section').forEach(sec => sec.style.display = 'none');

    // Remove active state from all tabs
    document.querySelectorAll('.portal-tab-btn').forEach(btn => btn.classList.remove('active'));

    // Show target view
    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) {
      targetSection.style.display = 'flex';
    }

    // Set active tab
    const activeTab = document.getElementById(`tab-${viewName}`);
    if (activeTab) {
      activeTab.classList.add('active');
    }

    // Auto-initialize view specific logic
    if (viewName === 'patient') {
      if (typeof Intake !== 'undefined') {
        Intake.goToStep(IntakeState.currentStep || 1);
      } else if (typeof Triage !== 'undefined' && Triage.history.length === 0) {
        Triage.start();
      }
    } else if (viewName === 'doctor') {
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
          statusEl.innerHTML = `<span style="color: #10b981;">● Connected</span>: Google Gemini (${data.active_model}) Key: ${data.key_hint}`;
        } else {
          statusEl.innerHTML = `<span style="color: #0d9488;">● Active</span>: CLINIX Calibrated Medical Knowledge Engine (Instant offline ready)`;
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
            ? `<span style="color: #10b981;">✓ Successfully connected to Gemini!</span>`
            : `<span style="color: #0d9488;">Settings updated!</span>`;
        }
        setTimeout(() => this.closeModal('settings-modal'), 1200);
      }
    } catch (e) {
      if (statusEl) statusEl.innerHTML = `<span style="color: #ef4444;">Failed to save settings.</span>`;
    }
  }
};

window.addEventListener('DOMContentLoaded', () => App.init());
