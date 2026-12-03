/**
 * CLINIX AI - Patient Sign In Triage & Diagnostic Engine
 * Manages multi-select symptom questioning, Back/Continue with state restoration,
 * voice narration on touch/focus, 7-language UI translation, rule-based red flags,
 * and diagnostic summaries (medicines withheld until explicitly requested).
 */

const Triage = {
  currentStage: null, // '5_cat', '5_char', '6_sym', '6_sev', '7_cond', '7_allergy', '7_meds', '8_sum'
  stageOrder: [], // Ordered visited stages up to current
  stageNodes: {}, // Cached API/local question definitions per stage
  stageSelections: {}, // Stage -> Array<string> of selected option IDs
  isProcessing: false,
  lastMedicineData: null,

  _lastSpokenText: '',
  _lastSpokenTime: 0,

  speakOption(text) {
    if (!App.voiceEnabled || !text) return;
    const now = Date.now();
    if (this._lastSpokenText === text && (now - this._lastSpokenTime) < 650) {
      return;
    }
    this._lastSpokenText = text;
    this._lastSpokenTime = now;
    App.speakText(text, null, appState.getVoiceLang());
  },

  start() {
    this.restart();
  },

  restart() {
    App.stopSpeaking();
    this.currentStage = null;
    this.stageOrder = [];
    this.stageNodes = {};
    this.stageSelections = {};
    this.lastMedicineData = null;

    IntakeState.chiefComplaints = [];
    IntakeState.chiefComplaint = '';
    IntakeState.customComplaint = '';
    IntakeState.existingConditions = [];
    IntakeState.allergies = [];
    IntakeState.currentMedicines = [];
    IntakeState.activeRedFlag = false;
    App.triageSummaryData = null;

    if (typeof Intake !== 'undefined') {
      Intake.goToStep(1);
    }
  },

  // ----------------- Flow Router for Steps 5, 6, 7, 8 -----------------
  async handleFlowStep(step, fromBack = false) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    if (step === 5 && !fromBack) {
      await this.startTriageFromStep4();
    } else if (step === 8) {
      if (App.triageSummaryData) {
        this.renderSummary(App.triageSummaryData);
      } else {
        await this.generateDiagnosticSummary();
      }
    }
  },

  getMatchedCategoriesFromStep4() {
    const cats = [];
    (IntakeState.chiefComplaints || []).forEach(cid => {
      const obj = IntakeConfig.complaints.find(c => c.id === cid);
      if (obj && obj.cat && !cats.includes(obj.cat)) {
        cats.push(obj.cat);
      }
    });
    return cats;
  },

  async startTriageFromStep4() {
    const cats = this.getMatchedCategoriesFromStep4();
    // Reset downstream cache only if starting fresh or categories changed
    if (cats.length > 0) {
      const prevCats = this.stageSelections['_step4_cats'] || [];
      const changed = JSON.stringify(prevCats) !== JSON.stringify(cats);
      if (changed || !this.stageNodes['5_char']) {
        this.stageSelections['_step4_cats'] = [...cats];
        this.stageNodes['5_char'] = null;
        this.stageSelections['5_char'] = [];
        this.stageNodes['6_sym'] = null;
        this.stageSelections['6_sym'] = [];
      }
      await this.loadAndShowStage('5_char', 5);
    } else {
      // Nothing matched a category (e.g. Something else or free-text only) -> show Primary Category
      await this.loadAndShowStage('5_cat', 5);
    }
  },

  async loadAndShowStage(stage, progressStep) {
    this.currentStage = stage;
    IntakeState.currentStep = progressStep;
    Intake.updateProgressBar(progressStep);

    // Ensure stageOrder tracks visited path cleanly
    const existingIdx = this.stageOrder.indexOf(stage);
    if (existingIdx === -1) {
      this.stageOrder.push(stage);
    } else {
      this.stageOrder = this.stageOrder.slice(0, existingIdx + 1);
    }

    if (stage === '5_cat') {
      if (!this.stageNodes['5_cat']) {
        this.showTypingIndicator(t('loading_questions'));
        try {
          const res = await fetch(`/api/chat/init?lang=${encodeURIComponent(appState.lang)}`);
          const json = await res.json();
          this.hideTypingIndicator();
          if (json.status === 'success' && json.data) {
            this.stageNodes['5_cat'] = json.data;
          }
        } catch (e) {
          this.hideTypingIndicator();
          this.renderErrorMessage(t('err_server_connect'));
          return;
        }
      }
      this.renderQuestionStage('5_cat', this.stageNodes['5_cat'], 5);
      return;
    }

    if (stage === '5_char') {
      if (!this.stageNodes['5_char']) {
        const cats = this.stageSelections['5_cat'] && this.stageSelections['5_cat'].length > 0
          ? this.stageSelections['5_cat']
          : this.getMatchedCategoriesFromStep4();

        this.showTypingIndicator(t('loading_questions'));
        try {
          const res = await fetch('/api/chat/next', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              history: this.buildHistoryPayload('5_char'),
              current_step: 1,
              selected_id: cats.length > 0 ? cats : ['opt_none'],
              language: appState.lang,
              lang: appState.lang,
              patient: IntakeState.patient
            })
          });
          const json = await res.json();
          this.hideTypingIndicator();
          if (json.status === 'success' && json.data) {
            // If user picked opt_none in 5_cat, backend returns severity directly
            if (json.data.question_id === 'q_severity') {
              this.stageNodes['6_sev'] = json.data;
              this.stageOrder.pop();
              await this.loadAndShowStage('6_sev', 6);
              return;
            }
            this.stageNodes['5_char'] = json.data;
          }
        } catch (e) {
          this.hideTypingIndicator();
          this.renderErrorMessage(t('err_server_connect'));
          return;
        }
      }
      this.renderQuestionStage('5_char', this.stageNodes['5_char'], 5);
      return;
    }

    if (stage === '6_sym') {
      if (!this.stageNodes['6_sym']) {
        const charSel = this.stageSelections['5_char'] || [];
        this.showTypingIndicator(t('loading_analyzing'));
        try {
          const res = await fetch('/api/chat/next', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              history: this.buildHistoryPayload('6_sym'),
              current_step: 2,
              selected_id: charSel.length > 0 ? charSel : ['opt_none'],
              language: appState.lang,
              lang: appState.lang,
              patient: IntakeState.patient
            })
          });
          const json = await res.json();
          this.hideTypingIndicator();
          if (json.status === 'success' && json.data) {
            if (json.data.question_id === 'q_severity') {
              // No sub-symptoms (e.g. user selected opt_none), jump cleanly to 6_sev
              this.stageNodes['6_sev'] = json.data;
              this.stageOrder.pop();
              await this.loadAndShowStage('6_sev', 6);
              return;
            }
            this.stageNodes['6_sym'] = json.data;
          }
        } catch (e) {
          this.hideTypingIndicator();
          this.renderErrorMessage(t('err_load_questions'));
          return;
        }
      }
      this.renderQuestionStage('6_sym', this.stageNodes['6_sym'], 6);
      return;
    }

    if (stage === '6_sev') {
      if (!this.stageNodes['6_sev']) {
        this.stageNodes['6_sev'] = {
          question_id: 'q_severity',
          question_ids: ['q_severity'],
          question: t('q_severity'),
          is_multi_select: false,
          options: [
            { id: 'sev_mild', icon: '🟢', desc: t('sev_mild_desc') },
            { id: 'sev_significant', icon: '🟡', desc: t('sev_significant_desc') },
            { id: 'sev_urgent', icon: '🔴', desc: t('sev_urgent_desc') }
          ]
        };
      }
      this.renderQuestionStage('6_sev', this.stageNodes['6_sev'], 6);
      return;
    }

    if (stage === '7_cond') {
      this.stageNodes['7_cond'] = {
        question_id: 'q_conditions',
        question_ids: ['q_conditions'],
        question: t('q_conditions'),
        is_multi_select: true,
        options: IntakeConfig.conditionOptions.map(o => ({
          id: o.id,
          icon: o.icon,
          is_none: !!o.isNone
        }))
      };
      this.stageSelections['7_cond'] = this.stageSelections['7_cond'] || [...(IntakeState.existingConditions || [])];
      this.renderQuestionStage('7_cond', this.stageNodes['7_cond'], 7);
      return;
    }

    if (stage === '7_allergy') {
      this.stageNodes['7_allergy'] = {
        question_id: 'q_allergies',
        question_ids: ['q_allergies'],
        question: t('q_allergies'),
        is_multi_select: true,
        options: IntakeConfig.allergyOptions.map(o => ({
          id: o.id,
          icon: o.icon,
          is_none: !!o.isNone
        }))
      };
      this.stageSelections['7_allergy'] = this.stageSelections['7_allergy'] || [...(IntakeState.allergies || [])];
      this.renderQuestionStage('7_allergy', this.stageNodes['7_allergy'], 7);
      return;
    }

    if (stage === '7_meds') {
      this.stageNodes['7_meds'] = {
        question_id: 'q_current_meds',
        question_ids: ['q_current_meds'],
        question: t('q_current_meds'),
        is_multi_select: true,
        options: IntakeConfig.currentMedicineOptions.map(o => ({
          id: o.id,
          icon: o.icon,
          is_none: !!o.isNone
        }))
      };
      this.stageSelections['7_meds'] = this.stageSelections['7_meds'] || [...(IntakeState.currentMedicines || [])];
      this.renderQuestionStage('7_meds', this.stageNodes['7_meds'], 7);
      return;
    }

    if (stage === '8_sum') {
      IntakeState.currentStep = 8;
      Intake.updateProgressBar(8);
      await this.generateDiagnosticSummary();
    }
  },

  // ----------------- Re-render Mid-Flow When Language Changes -----------------
  rerenderCurrentScreen() {
    const step = IntakeState.currentStep || 5;
    if (step === 8 && App.triageSummaryData) {
      this.renderSummary(App.triageSummaryData);
      if (this.lastMedicineData && document.getElementById('medicine-modal')?.classList.contains('open')) {
        this.renderMedicineModalContent(this.lastMedicineData);
      }
      return;
    }
    if (this.currentStage && this.stageNodes[this.currentStage]) {
      // Refresh local static option descriptions for 6_sev if needed
      if (this.currentStage === '6_sev') {
        this.stageNodes['6_sev'].options = [
          { id: 'sev_mild', icon: '🟢', desc: t('sev_mild_desc') },
          { id: 'sev_significant', icon: '🟡', desc: t('sev_significant_desc') },
          { id: 'sev_urgent', icon: '🔴', desc: t('sev_urgent_desc') }
        ];
      }
      this.renderQuestionStage(this.currentStage, this.stageNodes[this.currentStage], step);
    }
  },

  // ----------------- Build History Payload Up To Stage -----------------
  buildHistoryPayload(upToStage = null) {
    const hist = [];
    const cats = this.getMatchedCategoriesFromStep4();
    if (IntakeState.chiefComplaints.length > 0 || IntakeState.customComplaint) {
      hist.push({
        question: t('step4Title'),
        question_id: 'step4Title',
        selected: cats.length > 0 ? cats : [...IntakeState.chiefComplaints],
        selected_ids: [...IntakeState.chiefComplaints],
        selected_labels: IntakeState.chiefComplaints.map(id => t('complaint_' + id))
      });
    }

    for (const st of this.stageOrder) {
      if (upToStage && st === upToStage) break;
      const sel = this.stageSelections[st] || [];
      if (sel.length === 0) continue;
      const node = this.stageNodes[st];
      const qid = node?.question_id || st;
      hist.push({
        question: node?.question || t(qid),
        question_id: qid,
        selected: sel,
        selected_labels: sel.map(id => t(id))
      });
    }
    return hist;
  },

  // ----------------- Check Red Flags Across All Selected Options -----------------
  hasActiveRedFlag() {
    const allSel = new Set([
      ...(IntakeState.chiefComplaints || []),
      ...(this.stageSelections['5_cat'] || []),
      ...(this.stageSelections['5_char'] || []),
      ...(this.stageSelections['6_sym'] || []),
      ...(this.stageSelections['6_sev'] || [])
    ]);

    if (allSel.has('chest_pressure_arm') || allSel.has('sym_radiating_pain') || allSel.has('sev_urgent')) {
      return true;
    }
    if (allSel.has('chest_pain') && (allSel.has('sym_sweat_lightheaded') || allSel.has('breathlessness') || allSel.has('sym_breathless_rest'))) {
      return true;
    }
    if (allSel.has('sym_sweat_lightheaded') && (allSel.has('cat_chest_breathing') || allSel.has('breathlessness'))) {
      return true;
    }
    if (allSel.has('sym_lip_swelling') && (allSel.has('breathlessness') || allSel.has('sym_breathless_rest'))) {
      return true;
    }
    return Boolean(IntakeState.activeRedFlag);
  },

  // ----------------- Render Earlier Chat Bubbles in Selected Language -----------------
  renderEarlierChatBubbles(currentStage) {
    const bubbles = [];

    // Step 4 chief complaint bubble
    const ccIds = IntakeState.chiefComplaints || [];
    if (ccIds.length > 0 || IntakeState.customComplaint) {
      const labels = ccIds.map(id => t('complaint_' + id));
      if (IntakeState.customComplaint) labels.push(IntakeState.customComplaint);
      bubbles.push(`
        <div class="chat-bubble-row">
          <div class="chat-bubble-q">${t('step4Title')}</div>
          <div class="chat-bubble-a">✓ ${labels.join(', ')}</div>
        </div>
      `);
    }

    for (const st of this.stageOrder) {
      if (st === currentStage) break;
      const sel = this.stageSelections[st] || [];
      const node = this.stageNodes[st];
      if (!sel.length || !node) continue;

      const qIds = node.question_ids && node.question_ids.length > 0 ? node.question_ids : [node.question_id];
      const qText = qIds.map(qid => t(qid)).join(' & ');
      const aText = sel.map(id => t(id)).join(', ');

      bubbles.push(`
        <div class="chat-bubble-row">
          <div class="chat-bubble-q">${qText}</div>
          <div class="chat-bubble-a">✓ ${aText}</div>
        </div>
      `);
    }

    if (bubbles.length === 0) return '';
    return `<div class="chat-history-bubbles">${bubbles.join('')}</div>`;
  },

  // ----------------- Render Question Stage (Steps 5, 6, 7) -----------------
  renderQuestionStage(stage, node, progressStep) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow || !node) return;
    chatWindow.innerHTML = '';

    const isMulti = node.is_multi_select !== false;
    const savedSelections = Array.isArray(this.stageSelections[stage]) ? [...this.stageSelections[stage]] : [];

    const qIds = (node.question_ids && node.question_ids.length > 0)
      ? node.question_ids
      : (node.question_id ? [node.question_id] : []);
    const questionText = qIds.length > 0
      ? qIds.map(qid => t(qid, null, node.question || qid)).join(' & ')
      : (node.question || '');

    const card = document.createElement('div');
    card.className = 'intake-card';

    // Show Urgent Red-Flag Banner if triggered on Step 7 screens
    let redFlagHtml = '';
    if (stage.startsWith('7_') && this.hasActiveRedFlag()) {
      redFlagHtml = `
        <div class="red-flag-urgent-banner">
          <div class="red-flag-header">
            <span>🚨</span>
            <span>${t('redFlagTitle')}</span>
          </div>
          <p style="font-size: 0.9rem; line-height: 1.45;">${t('redFlagText')}</p>
          <div class="red-flag-actions">
            <a href="tel:108" class="btn-emergency-call">${t('redFlagCall')}</a>
          </div>
        </div>
      `;
    }

    const bubblesHtml = this.renderEarlierChatBubbles(stage);

    const subHint = isMulti
      ? `<div class="hint-multi-select">✨ ${t('hint_multi_select')}</div>`
      : `<p class="intake-subtitle">${t('sub_q_severity')}</p>`;

    const stepBadgeText = `${t('step_word')} ${progressStep} ${t('of_word')} 8`;

    const header = document.createElement('div');
    header.className = 'intake-card-header';
    header.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span class="intake-step-badge">${stepBadgeText}</span>
        <button type="button" class="speak-btn" id="speak-q-btn" title="${t('btn_listen')}">
          <span>🔊</span> ${t('btn_listen')}
        </button>
      </div>
      <h2 class="intake-title" style="margin-top: 0.35rem;">${questionText}</h2>
      ${subHint}
    `;

    const speakBtn = header.querySelector('#speak-q-btn');
    speakBtn.onclick = () => App.speakText(questionText, speakBtn, appState.getVoiceLang());

    // Options Container
    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'options-container';

    const optionsGrid = document.createElement('div');
    optionsGrid.className = 'options-grid';

    const updateContinueState = () => {
      const continueBtn = card.querySelector('#q-continue-btn');
      if (continueBtn) {
        continueBtn.disabled = !(this.stageSelections[stage] && this.stageSelections[stage].length > 0);
      }
    };

    const syncButtonsVisual = () => {
      const currentSel = this.stageSelections[stage] || [];
      optionsGrid.querySelectorAll('.option-btn').forEach(b => {
        const oid = b.getAttribute('data-id');
        const isSel = currentSel.includes(oid);
        b.classList.toggle('selected', isSel);
        b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        const tick = b.querySelector('.option-tick');
        if (tick) tick.textContent = isSel ? '✓' : '';
      });
      updateContinueState();
    };

    (node.options || []).forEach(opt => {
      const oid = opt.id;
      const optLabel = t(oid, null, opt.label || oid);
      const descKey = `${oid}_desc`;
      const optDesc = (typeof hasTranslation === 'function' && hasTranslation(descKey, appState.lang))
        ? t(descKey)
        : ((typeof hasTranslation === 'function' && hasTranslation(descKey, 'en')) ? t(descKey) : (opt.desc || ''));
      const isNone = Boolean(opt.is_none || oid === 'opt_none' || oid === 'cond_none' || oid === 'allergy_none' || oid === 'curr_med_none');
      const isInitiallySelected = savedSelections.includes(oid);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn ${isInitiallySelected ? 'selected' : ''}`;
      btn.setAttribute('data-id', oid);
      btn.setAttribute('aria-pressed', isInitiallySelected ? 'true' : 'false');
      btn.setAttribute('aria-label', optLabel);

      btn.innerHTML = `
        <div class="option-btn-main">
          <span class="option-icon">${opt.icon || '🔹'}</span>
          <div class="option-text-group">
            <span class="option-label">${optLabel}</span>
            ${optDesc ? `<span class="option-desc">${optDesc}</span>` : ''}
          </div>
        </div>
        <span class="option-tick">${isInitiallySelected ? '✓' : ''}</span>
      `;

      btn.onfocus = () => {
        this.speakOption(optLabel);
      };

      btn.onclick = () => {
        let currentSel = this.stageSelections[stage] ? [...this.stageSelections[stage]] : [];
        let selectedNow = false;

        if (!isMulti) {
          // Single-select replaces selection
          currentSel = [oid];
          selectedNow = true;
        } else if (isNone) {
          // "None of these": toggle on clears all others; toggle off clears it
          if (currentSel.includes(oid)) {
            currentSel = [];
          } else {
            currentSel = [oid];
            selectedNow = true;
          }
        } else {
          // Multi-select normal option: clear any "None" option first
          currentSel = currentSel.filter(x => x !== 'opt_none' && x !== 'cond_none' && x !== 'allergy_none' && x !== 'curr_med_none');
          const idx = currentSel.indexOf(oid);
          if (idx > -1) {
            currentSel.splice(idx, 1);
            selectedNow = false; // Do NOT speak on deselect
          } else {
            currentSel.push(oid);
            selectedNow = true;
          }
        }

        this.stageSelections[stage] = currentSel;

        // Sync state arrays for Step 7
        if (stage === '7_cond') IntakeState.existingConditions = [...currentSel];
        if (stage === '7_allergy') IntakeState.allergies = [...currentSel];
        if (stage === '7_meds') IntakeState.currentMedicines = [...currentSel];

        syncButtonsVisual();

        // Speak label ONLY when selected ON (never on deselect)
        if (selectedNow) {
          this.speakOption(optLabel);
        }
      };

      optionsGrid.appendChild(btn);
    });

    optionsContainer.appendChild(optionsGrid);

    // Navigation Bar with Back (left) and Continue (right)
    const navBar = document.createElement('div');
    navBar.className = 'intake-nav-bar';
    navBar.innerHTML = `
      <button type="button" class="action-btn btn-outline" id="q-back-btn">${t('backBtn')}</button>
      <button type="button" class="action-btn btn-medicine" id="q-continue-btn" ${savedSelections.length > 0 ? '' : 'disabled'}>${t('continueBtn')}</button>
    `;

    navBar.querySelector('#q-back-btn').onclick = () => this.goBackFromStage(stage);
    navBar.querySelector('#q-continue-btn').onclick = () => this.goForwardFromStage(stage);

    if (redFlagHtml) {
      const rfWrap = document.createElement('div');
      rfWrap.innerHTML = redFlagHtml;
      card.appendChild(rfWrap.firstElementChild);
    }
    if (bubblesHtml) {
      const bWrap = document.createElement('div');
      bWrap.innerHTML = bubblesHtml;
      card.appendChild(bWrap.firstElementChild);
    }

    card.appendChild(header);
    card.appendChild(optionsContainer);
    card.appendChild(navBar);

    chatWindow.appendChild(card);

    if (App.voiceEnabled) {
      setTimeout(() => App.speakText(questionText, speakBtn, appState.getVoiceLang()), 280);
    }
  },

  async goBackFromStage(stage) {
    const idx = this.stageOrder.indexOf(stage);
    if (idx > 0) {
      const prevStage = this.stageOrder[idx - 1];
      const prevStep = prevStage.startsWith('5') ? 5 : prevStage.startsWith('6') ? 6 : 7;
      await this.loadAndShowStage(prevStage, prevStep);
    } else {
      // Back to Step 4
      Intake.goToStep(4, true);
    }
  },

  async goForwardFromStage(stage) {
    const sel = this.stageSelections[stage] || [];
    if (sel.length === 0) {
      alert(t('err_select_option'));
      return;
    }

    if (stage === '5_cat') {
      // If category choice changed, clear cached 5_char and 6_sym nodes
      this.stageNodes['5_char'] = null;
      this.stageNodes['6_sym'] = null;
      await this.loadAndShowStage('5_char', 5);
    } else if (stage === '5_char') {
      // Clear downstream symptom node if char selection changed
      const prevUsed = JSON.stringify(this.stageSelections['_last_char'] || []);
      if (prevUsed !== JSON.stringify(sel)) {
        this.stageSelections['_last_char'] = [...sel];
        this.stageNodes['6_sym'] = null;
        this.stageSelections['6_sym'] = [];
      }
      await this.loadAndShowStage('6_sym', 6);
    } else if (stage === '6_sym') {
      await this.loadAndShowStage('6_sev', 6);
    } else if (stage === '6_sev') {
      await this.loadAndShowStage('7_cond', 7);
    } else if (stage === '7_cond') {
      IntakeState.existingConditions = [...sel];
      await this.loadAndShowStage('7_allergy', 7);
    } else if (stage === '7_allergy') {
      IntakeState.allergies = [...sel];
      await this.loadAndShowStage('7_meds', 7);
    } else if (stage === '7_meds') {
      IntakeState.currentMedicines = [...sel];
      App.triageSummaryData = null; // Force fresh summary with latest answers
      await this.loadAndShowStage('8_sum', 8);
    }
  },

  // ----------------- Step 8: Generate & Render Diagnostic Summary -----------------
  async generateDiagnosticSummary() {
    this.showTypingIndicator(t('loading_summary'));

    const fullHistory = this.buildHistoryPayload(null);
    const sevSel = this.stageSelections['6_sev'] || ['sev_significant'];

    const patientPayload = {
      ...IntakeState.patient,
      language: appState.lang,
      lang: appState.lang,
      department: IntakeState.department,
      chief_complaint: IntakeState.chiefComplaint,
      chief_complaints: IntakeState.chiefComplaints,
      custom_complaint: IntakeState.customComplaint,
      existing_conditions: IntakeState.existingConditions,
      allergies: IntakeState.allergies,
      current_medicines: IntakeState.currentMedicines
    };

    try {
      const res = await fetch('/api/chat/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: fullHistory,
          current_step: 4,
          selected_id: sevSel,
          patient: patientPayload,
          language: appState.lang,
          lang: appState.lang
        })
      });

      const response = await res.json();
      this.hideTypingIndicator();

      if (response.status === 'success' && response.data) {
        App.triageSummaryData = response.data;
        this.renderSummary(response.data);
      } else {
        this.renderErrorMessage(t('err_generate_summary'));
      }
    } catch (e) {
      this.hideTypingIndicator();
      this.renderErrorMessage(t('err_server_connect'));
    }
  },

  getTranslatedSummaryFields(data) {
    const isAI = Boolean(data.ai_generated);

    const conditionName = (!isAI && data.condition_id)
      ? t(data.condition_id, null, data.recognized_condition)
      : (data.recognized_condition || t('diag_viral'));

    const secondaryCondition = data.secondary_condition_id
      ? t(data.secondary_condition_id, null, data.secondary_condition)
      : (data.secondary_condition || '');

    const conditionType = (!isAI && data.condition_type_id)
      ? t(data.condition_type_id, null, data.condition_type)
      : (data.condition_type || '');

    const urgencyLevel = (!isAI && data.urgency_id)
      ? t(data.urgency_id, null, data.urgency_level)
      : (data.urgency_level || '');

    const confidenceText = (!isAI && data.confidence_id)
      ? t(data.confidence_id, null, data.confidence_score)
      : (data.confidence_score || '85%+');

    const clinicalNotes = (!isAI && data.clinical_note_id)
      ? t(data.clinical_note_id, null, data.clinical_notes)
      : (data.clinical_notes || '');

    // Build ALL selected symptoms list translated
    let symptomsList = [];
    if (!isAI && Array.isArray(data.identified_symptom_ids) && data.identified_symptom_ids.length > 0) {
      symptomsList = data.identified_symptom_ids.map(id => {
        const compKey = 'complaint_' + id;
        if (typeof hasTranslation === 'function' && hasTranslation(compKey, 'en')) {
          return t(compKey);
        }
        return t(id, null, id);
      });
    } else if (Array.isArray(data.identified_symptoms) && data.identified_symptoms.length > 0) {
      symptomsList = data.identified_symptoms.map(s =>
        s === 'Reported symptoms evaluated' ? t('reported_symptoms_evaluated') : s
      );
    }
    if (IntakeState.customComplaint && !symptomsList.includes(IntakeState.customComplaint)) {
      symptomsList.push(IntakeState.customComplaint);
    }
    if (symptomsList.length === 0) {
      symptomsList = [t('reported_symptoms_evaluated')];
    }

    const careList = (!isAI && Array.isArray(data.care_ids) && data.care_ids.length > 0)
      ? data.care_ids.map((id, i) => t(id, null, (data.lifestyle_and_care || [])[i] || id))
      : (data.lifestyle_and_care || []);

    const redFlagsList = (!isAI && Array.isArray(data.red_flag_ids) && data.red_flag_ids.length > 0)
      ? data.red_flag_ids.map((id, i) => t(id, null, (data.red_flags || [])[i] || id))
      : (data.red_flags || []);

    const disclaimerText = (!isAI && data.disclaimer_id)
      ? t(data.disclaimer_id, null, data.disclaimer)
      : (data.disclaimer || t('summary_disclaimer'));

    return {
      conditionName,
      secondaryCondition,
      conditionType,
      urgencyLevel,
      confidenceText,
      clinicalNotes,
      symptomsList,
      careList,
      redFlagsList,
      disclaimerText
    };
  },

  renderSummary(data) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    chatWindow.innerHTML = '';

    App.triageSummaryData = data;
    const tr = this.getTranslatedSummaryFields(data);
    const urgency = data.urgency_badge || "moderate";

    const p = IntakeState.patient || {};
    const deptName = t('dept_' + IntakeState.department + '_name');
    const deptLabel = `${IntakeState.department} - ${deptName}`;

    const ccLabels = (IntakeState.chiefComplaints || []).map(id => t('complaint_' + id));
    if (IntakeState.customComplaint) ccLabels.push(IntakeState.customComplaint);
    const complaintLabel = ccLabels.join(', ') || t('complaint_something_else');

    const genderKey = p.gender === 'Female' ? 'genderFemale' : (p.gender === 'Other' ? 'genderOther' : 'genderMale');
    const translatedGender = t(genderKey);

    const symptomsHtml = tr.symptomsList
      .map(s => `<span class="symptom-chip">✓ ${s}</span>`)
      .join('');

    const lifestyleHtml = tr.careList
      .map(item => `<li><svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg> ${item}</li>`)
      .join('');

    const redFlagsHtml = tr.redFlagsList
      .map(f => `<li>• ${f}</li>`)
      .join('');

    const condChips = (IntakeState.existingConditions || []).filter(x => x !== 'cond_none').map(id => t(id));
    const allergyChips = (IntakeState.allergies || []).filter(x => x !== 'allergy_none').map(id => t(id));
    const currMedChips = (IntakeState.currentMedicines || []).filter(x => x !== 'curr_med_none').map(id => t(id));

    const summaryCard = document.createElement('div');
    summaryCard.className = 'summary-card';

    summaryCard.innerHTML = `
      <!-- Patient Information Header -->
      <div class="patient-summary-header">
        <div class="patient-info-item">
          <span class="patient-info-label">${t('sum_patient_name')}</span>
          <span class="patient-info-val">${p.name || '—'}</span>
        </div>
        <div class="patient-info-item">
          <span class="patient-info-label">${t('sum_age_gender')}</span>
          <span class="patient-info-val">${p.age ? `${p.age} ${t('sum_yrs')}` : '—'} • ${translatedGender}</span>
        </div>
        <div class="patient-info-item">
          <span class="patient-info-label">${t('sum_dept')}</span>
          <span class="patient-info-val">${deptLabel}</span>
        </div>
        <div class="patient-info-item">
          <span class="patient-info-label">${t('sum_complaint')}</span>
          <span class="patient-info-val">${complaintLabel}</span>
        </div>
      </div>

      ${(data.red_flag_triggered || urgency === 'emergency') ? `
        <div class="red-flag-urgent-banner">
          <div class="red-flag-header"><span>🚨</span><span>${t('redFlagTitle')}</span></div>
          <p style="font-size: 0.9rem;">${t('redFlagText')}</p>
          <div class="red-flag-actions">
            <a href="tel:108" class="btn-emergency-call">${t('redFlagCall')}</a>
          </div>
        </div>
      ` : ''}

      <div class="summary-top-banner">
        <div class="summary-title-group">
          <div style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.15rem;">
            ${t('sum_identified_condition')}
          </div>
          <h2>🩺 ${tr.conditionName}</h2>
          <div class="summary-category">${tr.conditionType} • ${t('sum_confidence')}: ${tr.confidenceText}</div>
        </div>
        <div class="urgency-badge ${urgency}">
          ● ${tr.urgencyLevel}
        </div>
      </div>

      ${tr.secondaryCondition ? `
        <div class="secondary-possible-box">
          🔎 ${t('sum_also_possible')}: <strong>${tr.secondaryCondition}</strong>
        </div>
      ` : ''}

      <div>
        <div class="summary-section-title">🔍 ${t('sum_identified_symptoms')}</div>
        <div class="symptoms-chip-list">
          ${symptomsHtml || `<span class="symptom-chip">✓ ${complaintLabel}</span>`}
        </div>
      </div>

      <div>
        <div class="summary-section-title">📋 ${t('sum_clinical_notes')}</div>
        <p style="font-size: 0.92rem; color: var(--text-main); line-height: 1.55;">
          ${tr.clinicalNotes}
        </p>
      </div>

      ${condChips.length > 0 ? `
        <div>
          <div class="summary-section-title">🏥 ${t('sum_medical_history')}</div>
          <div class="symptoms-chip-list">
            ${condChips.map(c => `<span class="symptom-chip" style="border-color: #f59e0b; color: #b45309;">• ${c}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      ${allergyChips.length > 0 ? `
        <div>
          <div class="summary-section-title">⚠️ ${t('sum_allergies')}</div>
          <div class="symptoms-chip-list">
            ${allergyChips.map(a => `<span class="symptom-chip" style="border-color: #ef4444; color: #b91c1c;">• ${a}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      ${currMedChips.length > 0 ? `
        <div>
          <div class="summary-section-title">💊 ${t('sum_current_meds')}</div>
          <div class="symptoms-chip-list">
            ${currMedChips.map(m => `<span class="symptom-chip">• ${m}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div>
        <div class="summary-section-title">💧 ${t('sum_comfort_measures')}</div>
        <ul class="care-checklist">
          ${lifestyleHtml}
        </ul>
      </div>

      ${redFlagsHtml ? `
        <div class="red-flags-box">
          <strong>⚠️ ${t('sum_red_flags')}</strong>
          <ul style="list-style: none; margin-top: 0.35rem; display: flex; flex-direction: column; gap: 0.25rem;">
            ${redFlagsHtml}
          </ul>
        </div>
      ` : ''}

      <div style="font-size: 0.82rem; color: var(--text-muted); background: var(--bg-card-subtle); padding: 0.8rem 1rem; border-radius: var(--radius-md); border-left: 3px solid var(--primary);">
        ℹ️ <strong>${t('sum_disclaimer_label')}</strong> ${tr.disclaimerText} ${data.medicines_available !== false ? t('sum_med_policy') : t('emerg_no_otc')}
      </div>

      <!-- Action Buttons -->
      <div class="summary-actions-grid">
        ${data.medicines_available !== false ? `
          <button type="button" class="action-btn btn-medicine" onclick="Triage.requestMedicine()">
            ${t('btn_ask_medicine')}
          </button>
        ` : ''}
        <button type="button" class="action-btn btn-doctor" onclick="Triage.goToDoctorsWithSummary()">
          ${t('btn_consult_doctors')}
        </button>
        <button type="button" class="action-btn btn-outline" id="speak-summary-btn" onclick="Triage.speakSummary()">
          ${t('btn_listen')}
        </button>
        <button type="button" class="action-btn btn-outline" onclick="Triage.copySummaryText()">
          ${t('btn_copy_summary')}
        </button>
        <button type="button" class="action-btn btn-outline" onclick="Triage.goBackFromSummary()">
          ${t('btn_back_review')}
        </button>
        <button type="button" class="action-btn btn-outline" onclick="Triage.restart()">
          ${t('btn_new_assessment')}
        </button>
      </div>
    `;

    chatWindow.appendChild(summaryCard);

    if (App.voiceEnabled) {
      const voiceText = `${t('voice_summary_intro')} ${tr.conditionName}. ${tr.clinicalNotes}`;
      setTimeout(() => App.speakText(voiceText, null, appState.getVoiceLang()), 350);
    }
  },

  speakSummary() {
    if (!App.triageSummaryData) return;
    const tr = this.getTranslatedSummaryFields(App.triageSummaryData);
    const btn = document.getElementById('speak-summary-btn');
    const voiceText = `${t('voice_summary_intro')} ${tr.conditionName}. ${tr.clinicalNotes} ${tr.disclaimerText}`;
    App.speakText(voiceText, btn, appState.getVoiceLang());
  },

  async goBackFromSummary() {
    await this.loadAndShowStage('7_meds', 7);
  },

  // ----------------- Medicine Advice Modal (Only When Explicitly Requested) -----------------
  async requestMedicine() {
    if (!App.triageSummaryData) {
      alert(t('err_generate_summary'));
      return;
    }

    App.openModal('medicine-modal');
    const listContainer = document.getElementById('medicine-list-container');
    const contraBox = document.getElementById('med-contraindication-box');
    const modalTitle = document.getElementById('med-modal-title');
    const medDisclaimer = document.getElementById('med-disclaimer');
    const contactDocBtn = document.getElementById('med-contact-doc-btn');
    const closeBtn = document.getElementById('med-close-btn');

    if (modalTitle) modalTitle.textContent = t('med_modal_title');
    if (medDisclaimer) medDisclaimer.innerHTML = `⚠️ ${t('med_disclaimer_general')}`;
    if (contactDocBtn) contactDocBtn.textContent = t('med_contact_doc');
    if (closeBtn) closeBtn.textContent = t('med_close');

    if (listContainer) {
      listContainer.innerHTML = `<div style="text-align: center; padding: 1.5rem; color: var(--text-muted);">${t('loading_medicine')}</div>`;
    }
    if (contraBox) contraBox.style.display = 'none';

    try {
      const patientPayload = {
        ...IntakeState.patient,
        existing_conditions: IntakeState.existingConditions,
        allergies: IntakeState.allergies,
        current_medicines: IntakeState.currentMedicines
      };

      const res = await fetch('/api/chat/request-medicine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: App.triageSummaryData,
          language: appState.lang,
          lang: appState.lang,
          patient: patientPayload
        })
      });

      const response = await res.json();
      if (response.status === 'success' && response.data) {
        this.lastMedicineData = response.data;
        this.renderMedicineModalContent(response.data);
      }
    } catch (e) {
      if (listContainer) {
        listContainer.innerHTML = `<div style="color: #ef4444; padding: 1rem;">${t('err_fetch_medicine')}</div>`;
      }
    }
  },

  renderMedicineModalContent(med) {
    const listContainer = document.getElementById('medicine-list-container');
    const contraBox = document.getElementById('med-contraindication-box');
    const modalTitle = document.getElementById('med-modal-title');
    const medDisclaimer = document.getElementById('med-disclaimer');
    const contactDocBtn = document.getElementById('med-contact-doc-btn');
    const closeBtn = document.getElementById('med-close-btn');

    if (modalTitle) modalTitle.textContent = t('med_modal_title');
    if (medDisclaimer) medDisclaimer.innerHTML = `⚠️ ${t('med_disclaimer_general')}`;
    if (contactDocBtn) contactDocBtn.textContent = t('med_contact_doc');
    if (closeBtn) closeBtn.textContent = t('med_close');

    const warningText = med.warning_id
      ? t(med.warning_id, null, med.contraindication_warning)
      : med.contraindication_warning;

    const safetyAlerts = (med.safety_alert_ids || []).map(aid => t(aid)).filter(Boolean);

    if (contraBox) {
      if (warningText || safetyAlerts.length > 0) {
        contraBox.style.display = 'block';
        contraBox.innerHTML = `
          <div><strong>${t('med_critical_caution')}</strong> ${warningText || ''}</div>
          ${safetyAlerts.length > 0 ? `<ul style="margin-top:0.4rem; padding-left:1.1rem;">${safetyAlerts.map(a => `<li>${a}</li>`).join('')}</ul>` : ''}
        `;
      } else {
        contraBox.style.display = 'none';
      }
    }

    if (listContainer) {
      listContainer.innerHTML = (med.otc_medications || []).map(m => {
        const purpose = m.purpose_id ? t(m.purpose_id, null, m.purpose) : m.purpose;
        const dosage = m.dosage_id ? t(m.dosage_id, null, m.dosage_guide) : m.dosage_guide;
        const precautions = m.precautions_id ? t(m.precautions_id, null, m.precautions) : m.precautions;
        return `
          <div class="medicine-card-item">
            <div class="med-header">
              <span class="med-name">${m.name}</span>
              <span style="font-size: 0.75rem; background: var(--primary-light); color: var(--primary); padding: 2px 7px; border-radius: var(--radius-full); font-weight: 600;">${t('med_otc_badge')}</span>
            </div>
            <div class="med-purpose">${purpose}</div>
            <div class="med-dosage"><strong>${t('med_dosage_label')}</strong> ${dosage}</div>
            <div class="med-precautions"><strong>${t('med_precautions_label')}</strong> ${precautions}</div>
          </div>
        `;
      }).join('');

      const nextStepText = med.next_step_id ? t(med.next_step_id, null, med.next_step) : med.next_step;
      if (nextStepText) {
        listContainer.innerHTML += `
          <div style="font-size: 0.85rem; color: var(--accent-text); background: var(--accent-tint); border: 1px solid var(--accent-border); padding: 0.75rem 1rem; border-radius: var(--radius-md); margin-top: 0.6rem;">
            <strong>${t('med_rec_label')}</strong> ${nextStepText}
          </div>
        `;
      }
    }
  },

  goToDoctorsWithSummary() {
    App.showView('doctor', { fromSummary: true });
  },

  copySummaryText() {
    if (!App.triageSummaryData) return;
    const d = App.triageSummaryData;
    const tr = this.getTranslatedSummaryFields(d);
    const p = IntakeState.patient || {};
    const deptName = t('dept_' + IntakeState.department + '_name');
    const ccLabels = (IntakeState.chiefComplaints || []).map(id => t('complaint_' + id));
    if (IntakeState.customComplaint) ccLabels.push(IntakeState.customComplaint);

    const condList = (IntakeState.existingConditions || []).filter(x => x !== 'cond_none').map(id => t(id)).join(', ') || t('wa_none_reported');
    const allergyList = (IntakeState.allergies || []).filter(x => x !== 'allergy_none').map(id => t(id)).join(', ') || t('wa_none_reported');
    const currMedList = (IntakeState.currentMedicines || []).filter(x => x !== 'curr_med_none').map(id => t(id)).join(', ') || t('wa_none_reported');

    const genderKey = p.gender === 'Female' ? 'genderFemale' : (p.gender === 'Other' ? 'genderOther' : 'genderMale');

    const text =
      `${t('wa_report_title')}\n` +
      `${t('wa_patient')}: ${p.name || '—'} (${p.age || '—'} ${t('sum_yrs')}, ${t(genderKey)})\n` +
      `${t('wa_mobile')}: ${p.mobile || '—'}\n` +
      `${t('wa_dept')}: ${IntakeState.department} - ${deptName}\n` +
      `${t('wa_complaint')}: ${ccLabels.join(', ')}\n` +
      `${t('wa_conditions')}: ${condList}\n` +
      `${t('wa_allergies')}: ${allergyList}\n` +
      `${t('wa_current_meds')}: ${currMedList}\n\n` +
      `${t('wa_diagnosis')}: ${tr.conditionName}\n` +
      (tr.secondaryCondition ? `${t('wa_also_possible')}: ${tr.secondaryCondition}\n` : '') +
      `${t('wa_urgency')}: ${tr.urgencyLevel}\n` +
      `${t('wa_symptoms')}: ${tr.symptomsList.join(', ')}\n` +
      `${t('sum_clinical_notes')}: ${tr.clinicalNotes}\n` +
      `${tr.disclaimerText}`;

    navigator.clipboard.writeText(text).then(() => {
      alert(t('alert_copied'));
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
        <span class="ai-typing-text">${message || t('loading_questions')}</span>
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
