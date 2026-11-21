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

    // Read URL hash for direct view navigation
    const hash = window.location.hash.replace('#', '');
    if (hash === 'patient' || hash === 'doctor') {
      this.showView(hash);
    } else {
      this.showView('landing');
    }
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
        btn.title = "Voice Narration is ON (AI speaks questions). Click to mute.";
      } else {
        btn.classList.remove('active-voice');
        icon.textContent = '🔇';
        btn.title = "Voice Narration is MUTED. Click to enable.";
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

    const targetLang = langCode || (typeof IntakeState !== 'undefined' ? IntakeState.getVoiceLang() : 'en-IN');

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
      const themeBtn = document.getElementById('theme-toggle-btn');
      if (themeBtn) themeBtn.textContent = '☀️';
    }
  },

  toggleTheme() {
    const isDark = document.body.classList.toggle('eye-care-dark');
    localStorage.setItem('clinix_theme', isDark ? 'dark' : 'light');
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.textContent = isDark ? '☀️' : '🌙';
      themeBtn.title = isDark ? "Switch to Soothing Light Mode" : "Switch to Eye-Comfort Night Mode";
    }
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
