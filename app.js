class App {
  constructor() {
    window.app = this;
    this.timerInterval = null;
    this.timerSeconds = 0;
    try {
      this.player = this.loadPlayer();
    } catch(e) {
      console.error('loadPlayer error:', e);
      this.player = this.getDefaultPlayer();
    }
    try {
      this.init();
    } catch(e) {
      console.error('Init error:', e);
      document.title = 'ERROR: ' + e.message;
    }
  }

  getDefaultPlayer() {
    return {
      name: 'Ahmed', startWeight: 114, currentWeight: 114, height: 184,
      totalXP: 0, streak: 0, longestStreak: 0, lastActiveDate: null,
      totalQuestsCompleted: 0, totalWorkouts: 0, perfectDays: 0, startDate: '2026-07-30'
    };
  }

  ensureInitialProgress() {
    const quests = this.load('ulf_quests', {});
    let updated = false;
    if (!quests['2026-07-30']) {
      quests['2026-07-30'] = { workout: true, protein: true, calories: true, water: true, creatine: true, sleep: true, steps: true, noJunk: true, _confirmed: true };
      updated = true;
    }
    if (!quests['2026-08-01']) {
      quests['2026-08-01'] = { workout: true, protein: true, calories: true, water: true, creatine: true, sleep: true, steps: true, noJunk: true, _confirmed: true };
      updated = true;
    }
    if (updated) {
      this.save('ulf_quests', quests);
    }

    if (!this.player.totalXP || this.player.totalXP < 495) {
      this.player.totalXP = 495;
      this.player.streak = Math.max(this.player.streak || 0, 2);
      this.player.foodStreak = Math.max(this.player.foodStreak || 0, 2);
      this.player.longestStreak = Math.max(this.player.longestStreak || 0, 2);
      this.player.totalQuestsCompleted = Math.max(this.player.totalQuestsCompleted || 0, 16);
      this.player.totalWorkouts = Math.max(this.player.totalWorkouts || 0, 2);
      this.player.perfectDays = Math.max(this.player.perfectDays || 0, 2);
      this.player.lastActiveDate = '2026-08-02';
      this.savePlayer();
    }
  }

  // === INITIALIZATION ===
  init() {
    this.setupNavigation();
    this.ensureInitialProgress();
    try { this.updateStreak(); } catch(e) { console.error('updateStreak:', e); }
    try { this.renderStatusPage(); } catch(e) { console.error('renderStatusPage:', e); }
    try { this.renderQuestPage(); } catch(e) { console.error('renderQuestPage:', e); }
    try { this.renderTrainingPage(); } catch(e) { console.error('renderTrainingPage:', e); }
    try { this.renderProtocolPage(); } catch(e) { console.error('renderProtocolPage:', e); }
    
    window.dismissLevelUp = this.dismissLevelUp.bind(this);
    
    try { this.showNotification('SYSTEM', this.getSmartSystemMessage()); } catch(e) { console.error('notification:', e); }
  }

  // === STORAGE ===
  save(key, data) { 
    try {
      localStorage.setItem(key, JSON.stringify(data)); 
    } catch(e) {
      console.error('Storage error:', e);
    }
  }
  
  load(key, defaultVal) { 
    try {
      const d = localStorage.getItem(key);
      return d ? JSON.parse(d) : defaultVal;
    } catch(e) {
      console.error('Storage parse error:', e);
      return defaultVal;
    }
  }

  // === PLAYER STATE ===
  loadPlayer() {
    return this.load('ulf_player', {
      name: PLAYER_CONFIG?.name || 'Player',
      totalXP: 0,
      streak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      currentWeight: PLAYER_CONFIG?.startWeight || 70,
      totalWorkouts: 0,
      totalQuestsCompleted: 0,
      perfectDays: 0,
      joinDate: this.getToday()
    });
  }

  savePlayer() { 
    this.save('ulf_player', this.player); 
  }

  // === LEVEL SYSTEM ===
  getLevel() {
    let level = 1;
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (this.player.totalXP >= LEVEL_THRESHOLDS[i]) {
        level = i + 1;
        break;
      }
    }
    return Math.min(level, 100);
  }

  getXPForNextLevel() {
    const level = this.getLevel();
    if (level >= 100) return { current: this.player.totalXP, needed: LEVEL_THRESHOLDS[99], progress: 100 };
    
    const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;
    const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[99];
    
    const progress = ((this.player.totalXP - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
    
    return { 
      current: this.player.totalXP, 
      needed: nextThreshold, 
      progress: Math.min(Math.max(progress, 0), 100) 
    };
  }

  getRank() {
    const level = this.getLevel();
    return RANKS.find(r => level >= r.minLevel && level <= r.maxLevel) || RANKS[0];
  }

  getPhase() {
    const level = this.getLevel();
    for (let i = PHASES.length - 1; i >= 0; i--) {
      if (level >= PHASES[i].unlockLevel) return PHASES[i];
    }
    return PHASES[0];
  }

  // === SMART DYNAMIC ENGINE ===
  getDynamicMacros() {
    const w = this.player.currentWeight || 114;
    const protein = Math.round(Math.max(160, Math.min(190, w * 1.6)));
    const calories = Math.round(Math.max(1900, 2300 - (114 - w) * 13));
    const fat = Math.round(Math.max(50, 65 - (114 - w) * 0.4));
    const carbs = Math.round(Math.max(150, (calories - (protein * 4 + fat * 9)) / 4));
    return { protein, calories, fat, carbs };
  }

  getDynamicWorkout(dayIndex) {
    const level = this.getLevel();
    const phase = this.getPhase();
    const baseWorkout = WORKOUTS[dayIndex];
    if (!baseWorkout) return null;

    const scaledExercises = (baseWorkout.exercises || []).map(ex => {
      let sets = ex.sets;
      if (typeof sets === 'number' && level > 10) {
        sets = Math.min(6, sets + Math.floor((level - 10) / 20));
      }
      return {
        ...ex,
        sets,
        levelUnlocked: level >= (ex.difficulty * 5),
        isScaled: level > 5
      };
    });

    return {
      ...baseWorkout,
      exercises: scaledExercises,
      phaseName: phase.name,
      phaseEmoji: phase.emoji
    };
  }

  getSmartSystemMessage() {
    const level = this.getLevel();
    const rank = this.getRank();
    const streak = this.player.streak;
    const weight = this.player.currentWeight;
    const weightLost = (114 - weight).toFixed(1);

    if (weightLost > 0) {
      return `⚡ SYSTEM ANALYSIS: Hunter Ahmed [${rank.title}] is down -${weightLost} kg! Power-to-weight ratio increasing. Calorie target recalibrated to ${this.getDynamicMacros().calories} kcal!`;
    } else if (streak >= 3) {
      return `🔥 SYSTEM ANALYSIS: ${streak}-Day Quest Streak active! Stat multiplier engaged. Complete today's quests to maintain momentum.`;
    } else if (level > 1) {
      return `🛡️ SYSTEM ANALYSIS: Current Level: ${level}. Daily training volume scaling active (${this.getPhase().name}). Complete today's protocol to advance toward ${rank.title}!`;
    } else {
      return `💀 SYSTEM ANALYSIS: Awakening Phase initialized. Complete daily quests to gain XP, level up stats, and evolve into your Ultimate Form.`;
    }
  }

  getRandomMessage() {
    return this.getSmartSystemMessage();
  }

  addXP(amount) {
    const oldLevel = this.getLevel();
    this.player.totalXP += amount;
    this.savePlayer();
    
    const newLevel = this.getLevel();
    if (newLevel > oldLevel) {
      this.showLevelUp(newLevel);
    }
    
    this.renderStatusPage();
  }

  getConfirmedDaysCount() {
    const quests = this.load('ulf_quests', {});
    let count = 0;
    Object.keys(quests).forEach(date => {
      if (quests[date] && quests[date]._confirmed) {
        count++;
      }
    });
    return count;
  }

  // === STREAK ===
  updateStreak() {
    const today = this.getToday();
    const yesterday = this.getYesterday();
    const confirmedCount = this.getConfirmedDaysCount();
    
    if (this.player.lastActiveDate === yesterday || this.player.lastActiveDate === today) {
      // Streak continues
    } else if (this.player.lastActiveDate && this.player.lastActiveDate !== yesterday && this.player.lastActiveDate !== today) {
      if (confirmedCount > 0) {
        this.player.streak = Math.max(1, confirmedCount);
      } else {
        this.player.streak = 0;
      }
    }
    if (this.player.streak < confirmedCount) {
      this.player.streak = confirmedCount;
    }
    if (this.player.streak > this.player.longestStreak) {
      this.player.longestStreak = this.player.streak;
    }
    this.savePlayer();
  }

  // === DATE HELPERS ===
  getToday() { 
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  
  getYesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  
  formatDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }
  
  getDayOfWeek() { 
    return (new Date().getDay() + 6) % 7; 
  } // Mon=0, Sun=6

  // === NAVIGATION ===
  setupNavigation() {
    document.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Find closest element with data-page in case a child was clicked
        const target = e.target.closest('[data-page]');
        if (target) {
          const page = target.dataset.page;
          this.navigateTo(page);
        }
      });
    });
  }

  navigateTo(page) {
    try {
      // Hide all pages
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      
      // Show target
      const targetPage = document.getElementById('page-' + page);
      const targetNav = document.getElementById('nav-' + page);
      
      if (targetPage) targetPage.classList.add('active');
      if (targetNav) targetNav.classList.add('active');
      
      // Render page content safely
      try {
        switch(page) {
          case 'status': this.renderStatusPage(); break;
          case 'quests': this.renderQuestPage(); break;
          case 'training': this.renderTrainingPage(); break;
          case 'nutrition': this.renderNutritionPage(); break;
          case 'progress': this.renderProgressPage(); break;
          case 'protocol': this.renderProtocolPage(); break;
        }
      } catch(renderErr) {
        console.error('Page render error:', renderErr);
      }

      window.scrollTo(0, 0);
    } catch(err) {
      console.error('Navigation error:', err);
    }
  }

  // === STATUS PAGE ===
  renderStatusPage() {
    const level = this.getLevel();
    const rank = this.getRank();
    const phase = this.getPhase();
    const xpInfo = this.getXPForNextLevel();
    const today = this.getToday();
    const quests = this.load('ulf_quests', {});
    const todayQuests = quests[today] || {};
    const stats = this.load('ulf_stats', { str: 1, end: 1, agi: 1, vit: 1, wil: 1 });

    // Safely update elements
    const updateEl = (id, html) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = html;
    };
    
    const updateStyle = (id, prop, val) => {
        const el = document.getElementById(id);
        if (el) el.style[prop] = val;
    };

    updateEl('status-date', this.formatDate(today));
    updateEl('player-name', this.player.name);
    updateEl('player-level', level);
    updateEl('player-title', rank.title);
    updateStyle('player-title', 'color', rank.color);
    updateEl('player-phase', `${phase.emoji} ${phase.name}`);
    
    updateStyle('xp-bar', 'width', xpInfo.progress + '%');
    updateEl('xp-text', `${xpInfo.current} / ${xpInfo.needed} XP`);

    // Stats
    ['str', 'end', 'agi', 'vit', 'wil'].forEach(stat => {
      updateEl('stat-' + stat, stats[stat]);
      updateStyle('stat-' + stat + '-bar', 'width', stats[stat] + '%');
    });

    // Summary
    const completedQuests = Object.values(todayQuests).filter(v => v === true).length;
    const todayXP = this.calculateTodayXP(todayQuests);
    
    updateEl('summary-quests', `${completedQuests}/${DAILY_QUESTS.length}`);
    updateEl('summary-xp', todayXP);
    updateEl('summary-streak', `🔥 ${this.player.streak}`);
    updateEl('summary-weight', `${this.player.currentWeight} kg`);

    updateEl('system-message', this.getSmartSystemMessage());
  }

  calculateTodayXP(questData) {
    let xp = 0;
    DAILY_QUESTS.forEach(q => {
      if (questData[q.id]) xp += q.xp;
    });
    // Bonus for perfect day
    const allComplete = DAILY_QUESTS.every(q => questData[q.id]);
    if (allComplete) xp += BONUS_QUEST.xp;
    return xp;
  }

  getRandomMessage() {
    return SYSTEM_MESSAGES[Math.floor(Math.random() * SYSTEM_MESSAGES.length)];
  }

  // === QUEST PAGE ===
  renderQuestPage() {
    const today = this.getToday();
    const quests = this.load('ulf_quests', {});
    const todayQuests = quests[today] || {};
    const isConfirmed = todayQuests._confirmed || false;
    
    const dateEl = document.getElementById('quest-date');
    if (dateEl) dateEl.textContent = this.formatDate(today);

    // Render quest list
    const questList = document.getElementById('quest-list');
    if (questList) {
        let html = '';
        DAILY_QUESTS.forEach(q => {
          const completed = todayQuests[q.id] || false;
          html += `
            <div class="quest-item ${completed ? 'completed' : ''}" onclick="app.toggleQuest('${q.id}')" ${isConfirmed ? 'style="pointer-events:none;opacity:0.7"' : 'style="cursor:pointer"'}>
              <div class="quest-checkbox ${completed ? 'checked' : ''}"></div>
              <div class="quest-info">
                <div class="quest-name">${q.icon} ${q.name}</div>
                <div class="quest-desc">${q.desc}</div>
              </div>
              <div class="quest-xp">+${q.xp} XP</div>
            </div>
          `;
        });
        
        // Bonus quest
        const allComplete = DAILY_QUESTS.every(q => todayQuests[q.id]);
        html += `
          <div class="quest-item ${allComplete ? 'completed' : ''}" style="border-color: rgba(255,215,0,0.3); ${!allComplete ? 'opacity:0.5' : ''}; pointer-events:none;">
            <div class="quest-checkbox ${allComplete ? 'checked' : ''}"></div>
            <div class="quest-info">
              <div class="quest-name">${BONUS_QUEST.icon} ${BONUS_QUEST.name}</div>
              <div class="quest-desc">${BONUS_QUEST.desc}</div>
            </div>
            <div class="quest-xp">+${BONUS_QUEST.xp} XP</div>
          </div>
        `;

        // Hunter's Bounty Rewards
        if (typeof FOOD_LOOT_POOLS !== 'undefined') {
          html += this.renderRewardsSection();
        }

        questList.innerHTML = html;
    }

    // XP display
    const totalPossible = DAILY_QUESTS.reduce((s, q) => s + q.xp, 0) + BONUS_QUEST.xp;
    const earned = this.calculateTodayXP(todayQuests);
    
    const xpAvailEl = document.getElementById('quest-xp-available');
    if (xpAvailEl) xpAvailEl.textContent = totalPossible;
    
    const xpEarnEl = document.getElementById('quest-xp-earned');
    if (xpEarnEl) xpEarnEl.textContent = earned;

    // Confirm button
    const confirmBtn = document.getElementById('confirm-day-btn');
    if (confirmBtn) {
        if (isConfirmed) {
          confirmBtn.textContent = '✅ DAY CONFIRMED';
          confirmBtn.disabled = true;
          confirmBtn.classList.add('disabled');
        } else {
          confirmBtn.textContent = '⚡ CONFIRM & CLAIM REWARDS';
          confirmBtn.disabled = false;
          confirmBtn.classList.remove('disabled');
        }
    }

    // Quest log (last 7 days)
    this.renderQuestLog();
  }

  toggleQuest(questId) {
    const today = this.getToday();
    const quests = this.load('ulf_quests', {});
    if (!quests[today]) quests[today] = {};
    if (quests[today]._confirmed) return; // Already confirmed
    
    quests[today][questId] = !quests[today][questId];
    this.save('ulf_quests', quests);
    this.renderQuestPage();
  }

  confirmDay() {
    const today = this.getToday();
    const quests = this.load('ulf_quests', {});
    if (!quests[today]) quests[today] = {};
    if (quests[today]._confirmed) return;

    quests[today]._confirmed = true;
    this.save('ulf_quests', quests);

    // Calculate and award XP
    const xpEarned = this.calculateTodayXP(quests[today]);
    
    // Update streak
    const yesterday = this.getYesterday();
    if (this.player.lastActiveDate === yesterday || this.player.streak === 0) {
      this.player.streak++;
      if (this.player.foodStreak === undefined) {
        this.player.foodStreak = this.player.streak;
      } else {
        this.player.foodStreak++;
      }
    }
    if (this.player.streak > this.player.longestStreak) {
      this.player.longestStreak = this.player.streak;
    }
    this.player.lastActiveDate = today;
    
    const numCompleted = Object.values(quests[today]).filter(v => v === true).length;
    // Don't count _confirmed as a quest
    this.player.totalQuestsCompleted += (numCompleted - 1); // -1 for _confirmed=true
    
    // Check if workout was completed
    if (quests[today].workout) {
      this.player.totalWorkouts++;
    }
    
    // Check if perfect day
    if (DAILY_QUESTS.every(q => quests[today][q.id])) {
      this.player.perfectDays++;
    }
    
    this.savePlayer();

    // Update stats based on completed quests
    this.updateStats(quests[today]);
    
    // Award XP (this also checks for level up)
    this.addXP(xpEarned);
    
    // Check achievements
    this.checkAchievements();
    
    // Check for food loot drops
    const foodTier = this.getAvailableFoodTier();
    if (foodTier) {
      const pool = FOOD_LOOT_POOLS[foodTier];
      setTimeout(() => {
        this.showNotification('🎁 LOOT DROP', `${pool.emoji} ${pool.rarity} food reward available! Check your Quests page.`);
      }, 5000);
    }
    
    // Show notification
    this.showNotification('QUEST COMPLETE', `You earned ${xpEarned} XP today!`);
    
    // Re-render
    this.renderQuestPage();
    this.renderStatusPage();
  }

  updateStats(todayQuests) {
    const stats = this.load('ulf_stats', { str: 1, end: 1, agi: 1, vit: 1, wil: 1 });
    
    DAILY_QUESTS.forEach(q => {
      if (todayQuests[q.id] && q.stat) {
        stats[q.stat] = Math.min(100, stats[q.stat] + 1);
      }
    });
    
    // Bonus willpower for perfect day
    if (DAILY_QUESTS.every(q => todayQuests[q.id])) {
      stats.wil = Math.min(100, stats.wil + 2);
    }
    
    this.save('ulf_stats', stats);
  }

  renderQuestLog() {
    const quests = this.load('ulf_quests', {});
    const logEl = document.getElementById('quest-log');
    if (!logEl) return;
    
    const dates = Object.keys(quests).sort().reverse().slice(0, 7);
    
    if (dates.length === 0) {
      logEl.innerHTML = '<p style="color:var(--text-muted);font-size:13px;text-align:center;">No quest history yet. Complete your first day!</p>';
      return;
    }
    
    let html = '';
    dates.forEach(date => {
      const dayData = quests[date];
      // filter out keys like _confirmed
      let completed = 0;
      DAILY_QUESTS.forEach(q => {
          if (dayData[q.id]) completed++;
      });
      
      const xp = this.calculateTodayXP(dayData);
      const confirmed = dayData._confirmed ? '✅' : '⏳';
      html += `
        <div class="quest-log-entry">
          <span class="quest-log-date">${this.formatDate(date).split(',')[0]}</span>
          <span class="quest-log-status">${confirmed} ${completed}/${DAILY_QUESTS.length}</span>
          <span class="quest-log-xp">+${xp} XP</span>
        </div>
      `;
    });
    logEl.innerHTML = html;
  }

  // === TRAINING PAGE ===
  renderTrainingPage(dayIndex) {
    if (dayIndex === undefined) dayIndex = this.getDayOfWeek();
    const workout = this.getDynamicWorkout(dayIndex);
    if (!workout) return;
    
    const titleEl = document.getElementById('training-day-title');
    const focusEl = document.getElementById('training-focus');
    const durationEl = document.getElementById('training-duration');
    
    if (titleEl) titleEl.textContent = `${workout.name} — ${workout.title} [${workout.phaseEmoji} ${workout.phaseName}]`;
    if (focusEl) focusEl.textContent = `🎯 Focus: ${workout.focus}`;
    if (durationEl) durationEl.textContent = `⏱️ Duration: ${workout.duration}`;

    // Update day buttons
    document.querySelectorAll('.training-day-btn').forEach(btn => {
      btn.classList.remove('active');
      if (parseInt(btn.dataset.day) === dayIndex) btn.classList.add('active');
      // Highlight today
      if (parseInt(btn.dataset.day) === this.getDayOfWeek()) {
          // You might want to style .today in CSS
          btn.classList.add('today');
          btn.style.borderColor = 'var(--accent-green)';
      }
    });

    // Render exercises
    const exerciseList = document.getElementById('exercise-list');
    if (exerciseList) {
        let html = '';
        if (workout.exercises && workout.exercises.length > 0) {
            workout.exercises.forEach((ex, i) => {
              const stars = Array(5).fill(0).map((_, s) => 
                `<span class="star ${s < ex.difficulty ? 'active' : ''}">★</span>`
              ).join('');
              
              html += `
                <div class="exercise-card ${ex.isWarmup ? 'warmup' : ''}">
                  <div class="exercise-header">
                    <div class="exercise-name">${ex.name}</div>
                    <div class="exercise-difficulty">${stars}</div>
                  </div>
                  <div class="exercise-muscles">${ex.muscles}</div>
                  <div class="exercise-details">
                    <div class="exercise-detail">
                      <div class="exercise-detail-label">Sets</div>
                      <div class="exercise-detail-value">${ex.sets}</div>
                    </div>
                    <div class="exercise-detail">
                      <div class="exercise-detail-label">Reps</div>
                      <div class="exercise-detail-value">${ex.reps}</div>
                    </div>
                    <div class="exercise-detail">
                      <div class="exercise-detail-label">Rest</div>
                      <div class="exercise-detail-value">${ex.rest}</div>
                    </div>
                  </div>
                  <button class="exercise-toggle" onclick="this.nextElementSibling.classList.toggle('hidden');this.textContent=this.textContent==='Show Tips →'?'Hide Tips ←':'Show Tips →'">Show Tips →</button>
                  <div class="exercise-tips hidden">
                    <p>💡 ${ex.tips}</p>
                    <p class="exercise-progression">📈 Progression: ${ex.progression}</p>
                  </div>
                </div>
              `;
            });
        } else {
            html = '<div style="text-align:center;padding:40px;color:var(--text-muted);">Rest Day! Recover and prepare for the next battle.</div>';
        }
        exerciseList.innerHTML = html;
    }
  }

  showTrainingDay(day) {
    this.renderTrainingPage(parseInt(day));
  }

  // === REST TIMER ===
  toggleTimer() {
    const container = document.getElementById('rest-timer-container');
    if (container) container.classList.toggle('hidden');
  }

  startTimer(seconds) {
    this.stopTimer();
    this.timerSeconds = seconds;
    
    const container = document.getElementById('rest-timer-container');
    if (container) container.classList.remove('hidden');
    
    this.updateTimerDisplay();
    
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      this.updateTimerDisplay();
      if (this.timerSeconds <= 0) {
        this.stopTimer();
        this.showNotification('⏱️ TIMER', 'Rest period complete! Next set!');
        // Play beep sound if possible
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = 800;
          osc.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        } catch(e) {
          console.log('Audio context not supported or requires interaction first.');
        }
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  updateTimerDisplay() {
    const display = document.getElementById('rest-timer-display');
    if (display) {
        const mins = Math.floor(this.timerSeconds / 60);
        const secs = this.timerSeconds % 60;
        display.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
  }

  // === NUTRITION PAGE ===
  renderNutritionPage() {
    this.updateMacroBars();
    this.showNutritionTab('meals');
  }

  updateMacroBars() {
    const today = this.getToday();
    const nutrition = this.load('ulf_nutrition', {});
    const todayNutrition = nutrition[today] || { entries: [] };
    
    const totals = { protein: 0, carbs: 0, fat: 0, calories: 0 };
    (todayNutrition.entries || []).forEach(entry => {
      totals.protein += parseInt(entry.protein) || 0;
      totals.carbs += parseInt(entry.carbs) || 0;
      totals.fat += parseInt(entry.fat) || 0;
      totals.calories += parseInt(entry.calories) || 0;
    });

    const targets = this.getDynamicMacros();
    
    const updateStyle = (id, prop, val) => {
        const el = document.getElementById(id);
        if (el) el.style[prop] = val;
    };
    
    const updateEl = (id, html) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = html;
    };

    updateStyle('macro-protein-bar', 'width', Math.min(100, (totals.protein / targets.protein) * 100) + '%');
    updateStyle('macro-carbs-bar', 'width', Math.min(100, (totals.carbs / targets.carbs) * 100) + '%');
    updateStyle('macro-fat-bar', 'width', Math.min(100, (totals.fat / targets.fat) * 100) + '%');
    updateStyle('macro-cal-bar', 'width', Math.min(100, (totals.calories / targets.calories) * 100) + '%');

    updateEl('macro-protein-val', `${totals.protein} / ${targets.protein}g`);
    updateEl('macro-carbs-val', `${totals.carbs} / ${targets.carbs}g`);
    updateEl('macro-fat-val', `${totals.fat} / ${targets.fat}g`);
    updateEl('macro-cal-val', `${totals.calories} / ${targets.calories} kcal`);
  }

  showNutritionTab(tab) {
    // Update tab buttons
    document.querySelectorAll('.nutrition-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });

    const content = document.getElementById('nutrition-content');
    if (!content) return;
    
    switch(tab) {
      case 'meals': content.innerHTML = this.renderMealPlan(); break;
      case 'tracker': content.innerHTML = this.renderNutritionTracker(); break;
      case 'grocery': content.innerHTML = this.renderGroceryList(); break;
      case 'guide': content.innerHTML = this.renderNutritionGuide(); break;
    }
  }

  renderMealPlan() {
    let html = '';
    MEAL_PLANS.standard.forEach(meal => {
      html += `
        <div class="meal-card">
          <div class="meal-time">${meal.time}</div>
          <div class="meal-name">${meal.name}</div>
          <ul class="meal-items">
            ${meal.items.map(item => `<li>${item}</li>`).join('')}
          </ul>
          <div class="meal-macros">
            <span class="meal-macro">🥩 <span>${meal.macros.protein}g</span> P</span>
            <span class="meal-macro">🍚 <span>${meal.macros.carbs}g</span> C</span>
            <span class="meal-macro">🥑 <span>${meal.macros.fat}g</span> F</span>
            <span class="meal-macro">🔥 <span>${meal.macros.calories}</span> kcal</span>
          </div>
        </div>
      `;
    });
    
    // Daily totals
    const t = MEAL_PLANS.totals;
    html += `
      <div class="card" style="border-color: rgba(0,212,255,0.3); text-align:center;">
        <div class="card-title">📊 Daily Totals</div>
        <div class="meal-macros" style="justify-content:center;gap:20px;border:none;padding:0">
          <span class="meal-macro">🥩 <span>${t.protein}g</span></span>
          <span class="meal-macro">🍚 <span>${t.carbs}g</span></span>
          <span class="meal-macro">🥑 <span>${t.fat}g</span></span>
          <span class="meal-macro">🔥 <span>${t.calories}</span> kcal</span>
        </div>
      </div>
    `;

    // Alternatives section
    html += '<div class="card"><div class="card-title">🔄 Meal Alternatives</div>';
    Object.entries(ALTERNATIVE_MEALS).forEach(([category, meals]) => {
      html += `<div class="guide-title" style="margin-top:12px;text-transform:capitalize;color:var(--primary);font-size:16px;">${category}</div>`;
      meals.forEach(meal => {
        html += `<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.03)">
          <div style="font-weight:600;color:var(--text-primary);font-size:14px">${meal.name}</div>
          <div style="font-size:12px;color:var(--text-secondary)">${meal.items.join(', ')}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px">P: ${meal.macros.protein}g | C: ${meal.macros.carbs}g | F: ${meal.macros.fat}g | 🔥 ${meal.macros.calories} kcal</div>
        </div>`;
      });
    });
    html += '</div>';

    return html;
  }

  renderNutritionTracker() {
    const today = this.getToday();
    const nutrition = this.load('ulf_nutrition', {});
    const todayNutrition = nutrition[today] || { entries: [] };

    let html = `
      <div class="card">
        <div class="card-title">✏️ Log Food</div>
        <div class="tracker-form">
          <div class="tracker-input-group">
            <label>Select Food</label>
            <select id="food-select" onchange="app.onFoodSelect()" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
              <option value="">-- Choose food --</option>
              ${COMMON_FOODS.map((f, i) => `<option value="${i}">${f.name}</option>`).join('')}
              <option value="custom">Custom Entry...</option>
            </select>
          </div>
          <div id="custom-food-inputs" class="hidden" style="margin-top:10px;">
            <div class="tracker-input-group">
              <label>Food Name</label>
              <input type="text" id="custom-food-name" placeholder="e.g., Grilled fish" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;margin-bottom:10px;">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="tracker-input-group">
                <label>Protein (g)</label>
                <input type="number" id="custom-protein" value="0" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
              </div>
              <div class="tracker-input-group">
                <label>Carbs (g)</label>
                <input type="number" id="custom-carbs" value="0" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
              </div>
              <div class="tracker-input-group">
                <label>Fat (g)</label>
                <input type="number" id="custom-fat" value="0" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
              </div>
              <div class="tracker-input-group">
                <label>Calories</label>
                <input type="number" id="custom-calories" value="0" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
              </div>
            </div>
          </div>
          <button class="btn-primary" onclick="app.logFood()" style="width:100%;margin-top:15px;padding:12px;">+ ADD FOOD</button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-title">📋 Today's Log</div>
        <div class="tracker-logged" id="food-log" style="display:flex;flex-direction:column;gap:10px;">
    `;

    if (todayNutrition.entries && todayNutrition.entries.length > 0) {
      todayNutrition.entries.forEach((entry, i) => {
        html += `
          <div class="tracker-entry" style="display:flex;justify-content:space-between;align-items:center;background:var(--bg-secondary);padding:10px;border-radius:6px;border:1px solid rgba(255,255,255,0.05);">
            <div>
                <div class="tracker-entry-name" style="font-weight:600;font-size:14px;">${entry.name}</div>
                <div class="tracker-entry-macros" style="font-size:11px;color:var(--text-secondary);margin-top:2px;">P:${entry.protein}g | C:${entry.carbs}g | F:${entry.fat}g | 🔥 ${entry.calories}kcal</div>
            </div>
            <button class="tracker-entry-remove" onclick="app.removeFood(${i})" style="background:transparent;border:none;color:var(--accent-red);font-size:16px;cursor:pointer;">✕</button>
          </div>
        `;
      });
    } else {
      html += '<p style="color:var(--text-muted);font-size:13px;text-align:center;padding:10px;">No food logged today. Start tracking!</p>';
    }

    html += '</div></div>';
    return html;
  }

  onFoodSelect() {
    const select = document.getElementById('food-select');
    const customInputs = document.getElementById('custom-food-inputs');
    if (select && customInputs) {
        if (select.value === 'custom') {
          customInputs.classList.remove('hidden');
        } else {
          customInputs.classList.add('hidden');
        }
    }
  }

  logFood() {
    const select = document.getElementById('food-select');
    if (!select) return;
    
    let entry;
    if (select.value === 'custom') {
      const nameEl = document.getElementById('custom-food-name');
      const name = nameEl && nameEl.value.trim() ? nameEl.value.trim() : 'Custom food';
      
      entry = {
        name,
        protein: parseInt(document.getElementById('custom-protein')?.value) || 0,
        carbs: parseInt(document.getElementById('custom-carbs')?.value) || 0,
        fat: parseInt(document.getElementById('custom-fat')?.value) || 0,
        calories: parseInt(document.getElementById('custom-calories')?.value) || 0
      };
      
      // Reset inputs
      if(nameEl) nameEl.value = '';
      ['custom-protein', 'custom-carbs', 'custom-fat', 'custom-calories'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.value = '0';
      });
      select.value = '';
      this.onFoodSelect();
      
    } else if (select.value !== '') {
      const food = COMMON_FOODS[parseInt(select.value)];
      entry = { ...food };
      select.value = ''; // Reset select
    } else {
      return; // Nothing selected
    }

    const today = this.getToday();
    const nutrition = this.load('ulf_nutrition', {});
    if (!nutrition[today]) nutrition[today] = { entries: [] };
    nutrition[today].entries.push(entry);
    this.save('ulf_nutrition', nutrition);

    this.updateMacroBars();
    this.showNutritionTab('tracker');
    this.showNotification('NUTRITION', `${entry.name} logged! +${entry.protein}g protein`);
  }

  removeFood(index) {
    const today = this.getToday();
    const nutrition = this.load('ulf_nutrition', {});
    if (nutrition[today] && nutrition[today].entries) {
      nutrition[today].entries.splice(index, 1);
      this.save('ulf_nutrition', nutrition);
      this.updateMacroBars();
      this.showNutritionTab('tracker');
    }
  }

  renderGroceryList() {
    let html = '<div class="card"><div class="card-title">🛒 Weekly Grocery List</div>';
    Object.entries(GROCERY_LIST).forEach(([category, items]) => {
      html += `<div class="grocery-category" style="margin-bottom:15px;">
        <div class="grocery-category-name" style="font-weight:700;color:var(--primary);text-transform:capitalize;margin-bottom:8px;font-size:15px;">${category}</div>`;
      items.forEach(item => {
        const priorityColor = item.priority === 'essential' ? 'var(--accent-green)' : 
                             item.priority === 'recommended' ? 'var(--primary)' : 'var(--text-muted)';
        const icon = item.priority === 'essential' ? '🟢' : item.priority === 'recommended' ? '🔵' : '⚫';
        
        html += `<div class="grocery-item" style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.03);display:flex;align-items:center;">
          <span style="font-size:10px;margin-right:8px;">${icon}</span>
          <span style="color:${priorityColor};font-weight:500;font-size:14px;">${item.name}</span>
          <span style="color:var(--text-muted);font-size:11px;margin-left:8px;font-style:italic;">${item.note || ''}</span>
        </div>`;
      });
      html += '</div>';
    });
    html += '<div style="font-size:11px;color:var(--text-muted);margin-top:15px;text-align:center;background:var(--bg-secondary);padding:10px;border-radius:6px;">🟢 Essential | 🔵 Recommended | ⚫ Optional</div>';
    html += '</div>';
    return html;
  }

  renderNutritionGuide() {
    let html = '<div class="card"><div class="card-title">📖 Nutrition Science</div>';
    NUTRITION_GUIDE.principles.forEach(p => {
      html += `<div class="guide-section" style="margin-bottom:15px;">
        <div class="guide-title" style="font-weight:700;color:var(--primary);margin-bottom:4px;">${p.title}</div>
        <div class="guide-text" style="font-size:13px;color:var(--text-secondary);line-height:1.5;">${p.text}</div>
      </div>`;
    });
    html += '</div>';

    // Protein ranking
    html += '<div class="card"><div class="card-title">🥩 Protein Ranking</div>';
    html += '<div style="overflow-x:auto"><table style="width:100%;font-size:13px;border-collapse:collapse">';
    html += '<tr style="color:var(--primary);text-align:left;border-bottom:1px solid rgba(255,255,255,0.1);"><th style="padding:8px 4px">Food</th><th>Protein</th><th>Cals</th><th>Rating</th></tr>';
    NUTRITION_GUIDE.proteinRanking.forEach(f => {
      html += `<tr style="border-bottom:1px solid rgba(255,255,255,0.03)"><td style="padding:8px 4px;color:var(--text-primary)">${f.food}</td><td style="color:var(--accent-green);font-weight:600;">${f.protein}g</td><td style="color:var(--text-secondary)">${f.calories}</td><td style="color:var(--accent-gold)">${f.ratio}</td></tr>`;
    });
    html += '</table></div></div>';

    // Foods to avoid
    html += '<div class="card"><div class="card-title">❌ Foods to Avoid</div><ul class="guide-list" style="padding-left:20px;color:var(--text-secondary);font-size:13px;line-height:1.6;">';
    NUTRITION_GUIDE.foodsToAvoid.forEach(f => {
      html += `<li>${f}</li>`;
    });
    html += '</ul></div>';

    return html;
  }

  // === PROGRESS PAGE ===
  renderProgressPage() {
    this.showProgressTab('overview');
  }

  showProgressTab(tab) {
    document.querySelectorAll('.progress-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });

    const content = document.getElementById('progress-content');
    if (!content) return;
    
    switch(tab) {
      case 'overview': content.innerHTML = this.renderProgressOverview(); break;
      case 'weight': 
        content.innerHTML = this.renderWeightTracker(); 
        // Need to wait for DOM to update before drawing chart
        setTimeout(() => this.drawWeightChart(), 10);
        break;
      case 'achievements': content.innerHTML = this.renderAchievements(); break;
      case 'body': content.innerHTML = this.renderBodyMeasurements(); break;
    }
  }

  renderProgressOverview() {
    const level = this.getLevel();
    const joinTime = new Date(this.player.joinDate).getTime();
    const now = new Date().getTime();
    const daysActive = Math.max(1, Math.floor((now - joinTime) / 86400000) + 1);
    const weightLost = PLAYER_CONFIG.startWeight - this.player.currentWeight;
    const achievements = this.load('ulf_achievements', []);
    
    let html = `
      <div class="overview-grid">
        <div class="overview-card">
          <span class="overview-value">${level}</span>
          <span class="overview-label">Level</span>
        </div>
        <div class="overview-card">
          <span class="overview-value">${this.player.totalXP}</span>
          <span class="overview-label">Total XP</span>
        </div>
        <div class="overview-card">
          <span class="overview-value">${this.player.totalWorkouts}</span>
          <span class="overview-label">Workouts</span>
        </div>
        <div class="overview-card">
          <span class="overview-value">${this.player.streak}</span>
          <span class="overview-label">Streak</span>
        </div>
        <div class="overview-card">
          <span class="overview-value">${this.player.longestStreak}</span>
          <span class="overview-label">Best Streak</span>
        </div>
        <div class="overview-card">
          <span class="overview-value">${weightLost > 0 ? '+' : ''}${weightLost.toFixed(1)}</span>
          <span class="overview-label">KG Changed</span>
        </div>
        <div class="overview-card">
          <span class="overview-value">${daysActive}</span>
          <span class="overview-label">Days Active</span>
        </div>
        <div class="overview-card">
          <span class="overview-value">${achievements.length}</span>
          <span class="overview-label">Achievements</span>
        </div>
      </div>
    `;

    // Phase timeline
    html += '<div class="card" style="margin-top:20px;"><div class="card-title">🧬 Phase Progress</div><div class="phase-timeline">';
    PHASES.forEach((phase, index) => {
      const isActive = this.getPhase().id === phase.id;
      const isCompleted = level >= (PHASES[index + 1]?.unlockLevel || 101);
      
      html += `
        <div class="phase-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}">
          <div class="phase-name">${phase.emoji} ${phase.name}</div>
          <div class="phase-range" style="font-size:11px;color:var(--text-muted);margin:4px 0;">Weeks ${phase.weeks} | ${phase.weightRange} | Level ${phase.unlockLevel}+</div>
          <div class="phase-desc" style="font-size:13px;color:var(--text-secondary);">${phase.description}</div>
        </div>
      `;
    });
    html += '</div></div>';

    return html;
  }

  renderWeightTracker() {
    const weightLog = this.load('ulf_weight', []);
    
    let html = `
      <div class="card">
        <div class="card-title">⚖️ Log Weight</div>
        <div class="weight-input-group" style="display:flex;gap:10px;margin-bottom:15px;">
          <input type="number" id="weight-input" placeholder="Weight (kg)" step="0.1" value="${this.player.currentWeight}" style="flex:1;padding:12px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;font-size:16px;">
          <button class="btn-primary" onclick="app.logWeight()" style="padding:0 20px;font-weight:bold;">LOG</button>
        </div>
      </div>
      <div class="card">
          <div class="card-title">📈 Weight Trend</div>
          <div class="weight-chart-container" style="width:100%;height:220px;position:relative;">
            <canvas id="weight-chart" style="width:100%;height:100%;display:block;"></canvas>
          </div>
      </div>
    `;

    // Weight history
    if (weightLog.length > 0) {
      html += '<div class="card" style="margin-top:20px;"><div class="card-title">📋 Weight History</div><div style="display:flex;flex-direction:column;gap:8px;">';
      weightLog.slice().reverse().slice(0, 20).forEach(entry => {
        const diff = entry.weight - PLAYER_CONFIG.startWeight;
        const color = diff < 0 ? 'var(--accent-green)' : diff > 0 ? 'var(--accent-red)' : 'var(--text-secondary)';
        html += `
          <div class="quest-log-entry" style="display:flex;justify-content:space-between;background:var(--bg-secondary);padding:10px;border-radius:6px;border:1px solid rgba(255,255,255,0.03);">
            <span class="quest-log-date" style="color:var(--text-secondary);font-size:13px;">${this.formatDate(entry.date).split(',')[0]}</span>
            <span style="color:${color};font-weight:600">${entry.weight} kg</span>
            <span style="color:${color};font-size:12px;width:50px;text-align:right;">${diff > 0 ? '+' : ''}${diff.toFixed(1)}</span>
          </div>
        `;
      });
      html += '</div></div>';
    }

    return html;
  }

  logWeight() {
    const input = document.getElementById('weight-input');
    if (!input) return;
    
    const weight = parseFloat(input.value);
    if (isNaN(weight) || weight < 30 || weight > 400) {
        this.showNotification('ERROR', 'Please enter a valid weight');
        return;
    }

    const today = this.getToday();
    const weightLog = this.load('ulf_weight', []);
    
    // Remove existing entry for today
    const existingIndex = weightLog.findIndex(e => e.date === today);
    if (existingIndex >= 0) weightLog.splice(existingIndex, 1);
    
    weightLog.push({ date: today, weight });
    weightLog.sort((a, b) => a.date.localeCompare(b.date));
    this.save('ulf_weight', weightLog);

    this.player.currentWeight = weight;
    this.savePlayer();

    this.checkAchievements();
    this.renderStatusPage();
    this.updateMacroBars();
    this.showNotification('WEIGHT LOGGED', `${weight} kg recorded — System macros & targets recalibrated!`);
    this.showProgressTab('weight');
  }

  drawWeightChart() {
    const canvas = document.getElementById('weight-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const weightLog = this.load('ulf_weight', []);
    
    // Set actual canvas resolution to match display size for sharpness
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    
    const w = canvas.width;
    const h = canvas.height;
    const padding = { top: 20, right: 20, bottom: 30, left: 40 };

    // Clear
    ctx.clearRect(0, 0, w, h);

    if (weightLog.length < 2) {
      ctx.fillStyle = '#8b949e';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Log at least 2 weights to see the chart', w / 2, h / 2);
      return;
    }

    const data = weightLog.slice(-30); // Last 30 entries
    const weights = data.map(d => d.weight);
    const minW = Math.min(...weights, PLAYER_CONFIG.targetWeight) - 1;
    const maxW = Math.max(...weights, PLAYER_CONFIG.startWeight) + 1;
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();
      
      // Labels
      const val = maxW - ((maxW - minW) / 4) * i;
      ctx.fillStyle = '#8b949e';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(val.toFixed(1), padding.left - 5, y);
    }

    // Target line
    const targetY = padding.top + chartH * (1 - (PLAYER_CONFIG.targetWeight - minW) / (maxW - minW));
    if (targetY >= padding.top && targetY <= h - padding.bottom) {
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.5)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padding.left, targetY);
      ctx.lineTo(w - padding.right, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('TARGET', w - padding.right - 45, targetY - 8);
    }

    // Line chart
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    data.forEach((d, i) => {
      const x = padding.left + (chartW / (data.length - 1)) * i;
      const y = padding.top + chartH * (1 - (d.weight - minW) / (maxW - minW));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Gradient fill under line
    const gradient = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
    gradient.addColorStop(0, 'rgba(0, 212, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(0, 212, 255, 0)');
    
    ctx.lineTo(padding.left + chartW, h - padding.bottom);
    ctx.lineTo(padding.left, h - padding.bottom);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Dots
    data.forEach((d, i) => {
      const x = padding.left + (chartW / (data.length - 1)) * i;
      const y = padding.top + chartH * (1 - (d.weight - minW) / (maxW - minW));
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#0a0a1a';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#00d4ff';
      ctx.stroke();
    });
  }

  renderAchievements() {
    const unlocked = this.load('ulf_achievements', []);
    let html = '<div class="achievement-grid">';
    ACHIEVEMENTS.forEach(a => {
      const isUnlocked = unlocked.includes(a.id);
      html += `
        <div class="achievement-card ${isUnlocked ? 'unlocked' : 'locked'}">
          <span class="achievement-icon">${a.icon}</span>
          <div class="achievement-name">${a.name}</div>
          <div class="achievement-desc">${a.desc}</div>
        </div>
      `;
    });
    html += '</div>';
    return html;
  }

  renderBodyMeasurements() {
    const measurements = this.load('ulf_measurements', []);
    const latest = measurements.length > 0 ? measurements[measurements.length - 1] : {};
    
    let html = `
      <div class="card">
        <div class="card-title">📏 Log Measurements (cm)</div>
        <div class="measurement-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="measurement-input-group">
            <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px;">Waist</label>
            <input type="number" id="measure-waist" value="${latest.waist || ''}" placeholder="cm" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
          </div>
          <div class="measurement-input-group">
            <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px;">Chest</label>
            <input type="number" id="measure-chest" value="${latest.chest || ''}" placeholder="cm" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
          </div>
          <div class="measurement-input-group">
            <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px;">Arms</label>
            <input type="number" id="measure-arms" value="${latest.arms || ''}" placeholder="cm" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
          </div>
          <div class="measurement-input-group">
            <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px;">Thighs</label>
            <input type="number" id="measure-thighs" value="${latest.thighs || ''}" placeholder="cm" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
          </div>
          <div class="measurement-input-group">
            <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px;">Hips</label>
            <input type="number" id="measure-hips" value="${latest.hips || ''}" placeholder="cm" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
          </div>
          <div class="measurement-input-group">
            <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px;">Neck</label>
            <input type="number" id="measure-neck" value="${latest.neck || ''}" placeholder="cm" style="width:100%;padding:10px;background:var(--bg-secondary);border:1px solid var(--border);color:white;border-radius:6px;">
          </div>
        </div>
        <button class="btn-primary btn-save-measurements" onclick="app.saveMeasurements()" style="width:100%;margin-top:15px;padding:12px;">💾 SAVE MEASUREMENTS</button>
      </div>
    `;

    // History
    if (measurements.length > 0) {
      html += '<div class="card" style="margin-top:20px;"><div class="card-title">📋 Measurement History</div><div style="display:flex;flex-direction:column;gap:8px;">';
      measurements.slice().reverse().slice(0, 10).forEach(m => {
        html += `<div class="quest-log-entry" style="display:flex;justify-content:space-between;background:var(--bg-secondary);padding:10px;border-radius:6px;border:1px solid rgba(255,255,255,0.03);">
          <span class="quest-log-date" style="color:var(--text-secondary);font-size:13px;">${this.formatDate(m.date).split(',')[0]}</span>
          <span style="color:var(--text-primary);font-size:12px;font-family:monospace;">W:${m.waist||'-'} C:${m.chest||'-'} A:${m.arms||'-'} T:${m.thighs||'-'}</span>
        </div>`;
      });
      html += '</div></div>';
    }

    return html;
  }

  saveMeasurements() {
    const measurements = this.load('ulf_measurements', []);
    const entry = {
      date: this.getToday(),
      waist: parseFloat(document.getElementById('measure-waist')?.value) || null,
      chest: parseFloat(document.getElementById('measure-chest')?.value) || null,
      arms: parseFloat(document.getElementById('measure-arms')?.value) || null,
      thighs: parseFloat(document.getElementById('measure-thighs')?.value) || null,
      hips: parseFloat(document.getElementById('measure-hips')?.value) || null,
      neck: parseFloat(document.getElementById('measure-neck')?.value) || null
    };
    
    // Remove existing entry for today
    const existingIndex = measurements.findIndex(m => m.date === entry.date);
    if (existingIndex >= 0) measurements.splice(existingIndex, 1);
    
    measurements.push(entry);
    this.save('ulf_measurements', measurements);
    this.showNotification('MEASUREMENTS', 'Body measurements saved!');
    this.showProgressTab('body');
  }

  // === ACHIEVEMENTS ===
  checkAchievements() {
    const unlocked = this.load('ulf_achievements', []);
    const level = this.getLevel();
    const newAchievements = [];

    ACHIEVEMENTS.forEach(a => {
      if (unlocked.includes(a.id)) return;
      
      let earned = false;
      
      try {
          if (a.condition.startsWith('workouts >=')) {
            const target = parseInt(a.condition.split('>= ')[1]);
            earned = this.player.totalWorkouts >= target;
          } else if (a.condition.startsWith('streak >=')) {
            const target = parseInt(a.condition.split('>= ')[1]);
            earned = this.player.streak >= target || this.player.longestStreak >= target;
          } else if (a.condition.startsWith('weight <=')) {
            const target = parseInt(a.condition.split('<= ')[1]);
            earned = this.player.currentWeight <= target;
          } else if (a.condition.startsWith('level >=')) {
            const target = parseInt(a.condition.split('>= ')[1]);
            earned = level >= target;
          } else if (a.condition === 'perfect_week') {
            earned = this.player.perfectDays >= 7; // simplified check
          } else if (a.condition.startsWith('protein_days >=')) {
            const target = parseInt(a.condition.split('>= ')[1]);
            const quests = this.load('ulf_quests', {});
            const count = Object.values(quests).filter(day => day['protein']).length;
            earned = count >= target;
          } else if (a.condition.startsWith('water_days >=')) {
            const target = parseInt(a.condition.split('>= ')[1]);
            const quests = this.load('ulf_quests', {});
            const count = Object.values(quests).filter(day => day['water']).length;
            earned = count >= target;
          } else if (a.condition.startsWith('creatine_days >=')) {
            const target = parseInt(a.condition.split('>= ')[1]);
            const quests = this.load('ulf_quests', {});
            const count = Object.values(quests).filter(day => day['creatine']).length;
            earned = count >= target;
          }
      } catch(e) {
          console.error('Error checking achievement', a.id, e);
      }
      
      if (earned) {
        unlocked.push(a.id);
        newAchievements.push(a);
      }
    });

    if (newAchievements.length > 0) {
      this.save('ulf_achievements', unlocked);
      
      // Queue notifications
      newAchievements.forEach((a, i) => {
        setTimeout(() => {
          this.showNotification('🏆 ACHIEVEMENT UNLOCKED', `${a.icon} ${a.name}: ${a.desc}`);
        }, i * 4500); // Wait between notifications if multiple
      });
    }
  }

  // === SYSTEM PROTOCOL & DIRECTIVES PAGE ===
  renderProtocolPage() {
    const el = document.getElementById('protocol-content');
    if (!el) return;
    
    let html = '';

    // === DAILY ROUTINE TIMELINE ===
    html += `
      <div class="card">
        <div class="card-title">⏰ Optimal Daily Routine Schedule</div>
        <div style="font-size:12px;color:var(--text-secondary);margin-bottom:14px;line-height:1.5;">
          Synchronize your day with this biological timetable for maximum fat loss, HGH recovery, and workout performance:
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
    `;

    if (typeof DAILY_ROUTINE_SCHEDULE !== 'undefined') {
      DAILY_ROUTINE_SCHEDULE.forEach(item => {
        html += `
          <div style="display:flex;gap:12px;padding:10px 12px;background:rgba(255,255,255,0.02);border-radius:10px;border-left:3px solid var(--primary);align-items:flex-start;">
            <div style="font-size:22px;line-height:1;">${item.icon}</div>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
                <span style="font-size:13px;font-weight:700;color:var(--text-primary);font-family:Rajdhani,sans-serif;">${item.title}</span>
                <span style="font-size:11px;color:var(--accent-gold);font-family:Orbitron,sans-serif;font-weight:700;">${item.time}</span>
              </div>
              <div style="font-size:12px;color:var(--text-secondary);line-height:1.4;">${item.action}</div>
            </div>
          </div>
        `;
      });
    }

    html += `
        </div>
      </div>
    `;

    // === TACTICAL DIRECTIVES & TIPS ===
    html += `
      <div class="card" style="margin-top:16px;">
        <div class="card-title">🧠 Tactical Directives & System Tips</div>
        <div style="font-size:12px;color:var(--text-secondary);margin-bottom:14px;">
          Master these core biological principles to double your transformation speed:
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
    `;

    if (typeof HUNTER_DIRECTIVES !== 'undefined') {
      HUNTER_DIRECTIVES.forEach(d => {
        html += `
          <div style="padding:14px;background:rgba(0,212,255,0.03);border-radius:12px;border:1px solid var(--border-subtle);">
            <div style="font-size:14px;font-weight:700;color:var(--primary);margin-bottom:6px;font-family:Rajdhani,sans-serif;">
              ${d.icon} ${d.category}
            </div>
            <div style="font-size:13px;font-weight:600;color:var(--text-primary);margin-bottom:8px;">
              ${d.title}
            </div>
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;">
        `;
        d.tips.forEach(tip => {
          html += `<li style="font-size:12px;color:var(--text-secondary);line-height:1.4;">${tip}</li>`;
        });
        html += `
            </ul>
          </div>
        `;
      });
    }

    html += `
        </div>
      </div>
    `;

    el.innerHTML = html;
  }

  // === HUNTER'S BOUNTY REWARD SYSTEM ===
  getEffectiveFoodStreak() {
    const confirmedCount = this.getConfirmedDaysCount();
    const claimed = this.load('ulf_food_rewards', {});
    const totalClaimed = Object.keys(claimed).length;
    
    if (totalClaimed === 0) {
      const best = Math.max(this.player.streak || 0, confirmedCount);
      if (this.player.foodStreak !== best || this.player.streak !== best) {
        this.player.foodStreak = best;
        this.player.streak = Math.max(this.player.streak || 0, best);
        this.savePlayer();
      }
      return best;
    }
    
    if (this.player.foodStreak === undefined) {
      this.player.foodStreak = this.player.streak || 0;
      this.savePlayer();
    }
    return this.player.foodStreak;
  }

  rollFoodReward(tierKey) {
    const pool = FOOD_LOOT_POOLS[tierKey];
    if (!pool) return null;
    const randomIndex = Math.floor(Math.random() * pool.items.length);
    return { ...pool.items[randomIndex], tier: tierKey, rarity: pool.rarity, color: pool.color, emoji: pool.emoji, title: pool.title, calorieCap: pool.calorieCap };
  }

  getAvailableFoodTier() {
    const streak = this.getEffectiveFoodStreak();
    const tiers = ['legendary', 'epic', 'rare', 'uncommon', 'common'];
    for (const tier of tiers) {
      if (streak >= FOOD_LOOT_POOLS[tier].streakRequired) return tier;
    }
    return null;
  }

  claimFoodReward() {
    const tier = this.getAvailableFoodTier();
    if (!tier) return;
    
    const today = this.getToday();
    const claimedRewards = this.load('ulf_food_rewards', {});
    const streakKey = `food_reward_${today}_${Date.now()}`;
    
    const reward = this.rollFoodReward(tier);
    claimedRewards[streakKey] = reward;
    this.save('ulf_food_rewards', claimedRewards);
    
    // CASH OUT! Reset reward streak to 0 while keeping overall hunter streak
    this.player.foodStreak = 0;
    this.savePlayer();
    
    // Show loot reveal
    this.showLootReveal(reward);
    this.renderQuestPage();
  }

  showLootReveal(reward) {
    const overlay = document.getElementById('level-up-overlay');
    const iconEl = document.getElementById('level-up-icon');
    const textEl = document.getElementById('level-up-text');
    const levelEl = document.getElementById('level-up-level');
    const titleEl = document.getElementById('level-up-title');
    
    if (overlay && iconEl && textEl && levelEl && titleEl) {
      iconEl.textContent = reward.emoji;
      textEl.textContent = 'LOOT DROP UNLOCKED!';
      textEl.style.color = reward.color;
      levelEl.textContent = reward.name;
      levelEl.style.fontSize = '24px';
      titleEl.textContent = `${reward.rarity} Drop — ${reward.title} (${reward.calorieCap})`;
      titleEl.style.color = reward.color;
      overlay.classList.remove('hidden');
    }
  }

  getUnlockedLevelRewards() {
    const level = this.getLevel();
    const claimed = this.load('ulf_level_rewards_claimed', []);
    return LEVEL_REWARDS.filter(r => level >= r.level).map(r => ({
      ...r,
      claimed: claimed.includes(r.level),
      unlocked: true
    }));
  }

  getUnlockedWeightRewards() {
    const weight = this.player.currentWeight;
    const claimed = this.load('ulf_weight_rewards_claimed', []);
    return WEIGHT_REWARDS.filter(r => weight <= r.weight).map(r => ({
      ...r,
      claimed: claimed.includes(r.weight),
      unlocked: true
    }));
  }

  getUnlockedStreakRewards() {
    const streak = this.player.longestStreak;
    const claimed = this.load('ulf_streak_rewards_claimed', []);
    return STREAK_LIFE_REWARDS.filter(r => streak >= r.streak).map(r => ({
      ...r,
      claimed: claimed.includes(r.streak),
      unlocked: true
    }));
  }

  claimLifeReward(type, key) {
    const storageKey = `ulf_${type}_rewards_claimed`;
    const claimed = this.load(storageKey, []);
    if (!claimed.includes(key)) {
      claimed.push(key);
      this.save(storageKey, claimed);
      this.showNotification('🎁 REWARD CLAIMED', 'Enjoy your reward, Hunter!');
      this.renderQuestPage();
    }
  }

  renderRewardsSection() {
    let html = '';
    
    // === FOOD LOOT DROP (WILLPOWER & STREAK SPENDING SYSTEM) ===
    const foodStreak = this.getEffectiveFoodStreak();
    const tier = this.getAvailableFoodTier();
    
    if (tier) {
      const pool = FOOD_LOOT_POOLS[tier];
      
      // Determine next tier if not legendary
      const nextTiers = { common: { req: 7, name: '🟢 Uncommon' }, uncommon: { req: 14, name: '🔵 Rare' }, rare: { req: 21, name: '🟣 Epic' }, epic: { req: 30, name: '🟠 Legendary' } };
      const nextInfo = nextTiers[tier];
      
      html += `
        <div class="card" style="border-color:${pool.color};background:rgba(${pool.color === '#00ff88' ? '0,255,136' : pool.color === '#00d4ff' ? '0,212,255' : pool.color === '#7b2ff7' ? '123,47,247' : pool.color === '#ff6b35' ? '255,107,53' : '139,148,158'},0.05);text-align:center;">
          <div style="font-size:44px;margin-bottom:6px;animation:float 2s ease-in-out infinite;">🎁</div>
          <div style="font-size:11px;color:${pool.color};text-transform:uppercase;letter-spacing:2px;font-family:Rajdhani,sans-serif;">${pool.emoji} ${pool.rarity} Drop Ready! (${foodStreak}-Day Reward Streak)</div>
          <div style="font-size:18px;font-weight:700;color:var(--text-primary);margin:6px 0;font-family:Rajdhani,sans-serif;">${pool.title}</div>
          <div style="font-size:12px;color:var(--accent-orange);margin-bottom:12px;line-height:1.4;">
            ⚠️ <b>CASH OUT WARNING:</b> Opening this drop will reset your Reward Streak to 0!<br>
            ${nextInfo ? `Hold out ${nextInfo.req - foodStreak} more days to unlock <b>${nextInfo.name}</b>!` : 'You reached the max tier!'}
          </div>
          <button onclick="app.claimFoodReward()" style="padding:12px 28px;background:linear-gradient(90deg,${pool.color},var(--secondary));color:var(--bg-primary);border:none;border-radius:8px;font-family:Rajdhani,sans-serif;font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:2px;cursor:pointer;box-shadow:0 0 15px rgba(0,212,255,0.3);">
            🎰 CASH OUT & OPEN ${pool.rarity.toUpperCase()} DROP
          </button>
        </div>
      `;
    } else {
      // Progress toward next loot drop (Common requires 3 days)
      const daysLeft = 3 - foodStreak;
      const progressPercent = Math.min(100, Math.round((foodStreak / 3) * 100));
      
      html += `
        <div class="card" style="text-align:center;border-color:var(--border-subtle);">
          <div style="font-size:11px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:2px;font-family:Rajdhani,sans-serif;margin-bottom:6px;">🎰 Food Reward Streak</div>
          <div style="font-size:22px;font-weight:700;color:var(--primary);font-family:Orbitron,sans-serif;">${foodStreak} / 3 Days</div>
          <div style="font-size:12px;color:var(--text-secondary);margin:6px 0;">Hold out ${daysLeft} more day${daysLeft > 1 ? 's' : ''} to unlock ⚪ Common Food Drop!</div>
          <div style="height:6px;background:rgba(255,255,255,0.05);border-radius:3px;overflow:hidden;margin-top:8px;">
            <div style="width:${progressPercent}%;height:100%;background:var(--gradient-xp);border-radius:3px;transition:width 0.5s;"></div>
          </div>
        </div>
      `;
    }

    // === LIFE REWARDS ===
    const levelRewards = this.getUnlockedLevelRewards();
    const weightRewards = this.getUnlockedWeightRewards();
    const streakRewards = this.getUnlockedStreakRewards();
    
    // All locked rewards for display
    const allLevelLocked = (typeof LEVEL_REWARDS !== 'undefined' ? LEVEL_REWARDS : []).filter(r => this.getLevel() < r.level);
    const allWeightLocked = (typeof WEIGHT_REWARDS !== 'undefined' ? WEIGHT_REWARDS : []).filter(r => this.player.currentWeight > r.weight);
    const allStreakLocked = (typeof STREAK_LIFE_REWARDS !== 'undefined' ? STREAK_LIFE_REWARDS : []).filter(r => this.player.longestStreak < r.streak);
    
    const hasAnyRewards = levelRewards.length > 0 || weightRewards.length > 0 || streakRewards.length > 0 || allLevelLocked.length > 0 || allWeightLocked.length > 0 || allStreakLocked.length > 0;
    
    if (hasAnyRewards) {
      html += '<div class="card" style="margin-top:12px;"><div class="card-title">🎁 Hunter\'s Bounty — Life Rewards</div>';
      
      // Level rewards
      if (levelRewards.length > 0 || allLevelLocked.length > 0) {
        html += '<div style="margin-bottom:12px;"><div style="font-size:12px;color:var(--primary);text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;font-family:Rajdhani,sans-serif;">🎖️ Level Milestones</div>';
        levelRewards.forEach(r => {
          html += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:rgba(0,255,136,0.05);border-radius:8px;margin-bottom:4px;border:1px solid rgba(0,255,136,0.15);">
            <span style="font-size:20px;">${r.emoji}</span>
            <div style="flex:1;"><div style="font-size:13px;font-weight:600;color:var(--text-primary);">${r.name}</div><div style="font-size:11px;color:var(--text-secondary);">${r.desc}</div></div>
            <div style="font-size:10px;color:var(--accent-gold);">Lv${r.level}</div>
            ${!r.claimed ? `<button onclick="app.claimLifeReward('level',${r.level})" style="padding:4px 10px;background:var(--accent-green);color:var(--bg-primary);border:none;border-radius:4px;font-size:10px;cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;">CLAIM</button>` : '<span style="font-size:10px;color:var(--accent-green);">✅</span>'}
          </div>`;
        });
        allLevelLocked.slice(0, 3).forEach(r => {
          html += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:rgba(255,255,255,0.02);border-radius:8px;margin-bottom:4px;opacity:0.4;">
            <span style="font-size:20px;">🔒</span>
            <div style="flex:1;"><div style="font-size:13px;color:var(--text-muted);">${r.name}</div><div style="font-size:11px;color:var(--text-muted);">Reach Level ${r.level} to unlock</div></div>
          </div>`;
        });
        html += '</div>';
      }
      
      // Weight rewards
      if (weightRewards.length > 0 || allWeightLocked.length > 0) {
        html += '<div style="margin-bottom:12px;"><div style="font-size:12px;color:var(--primary);text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;font-family:Rajdhani,sans-serif;">⚖️ Weight Milestones</div>';
        weightRewards.forEach(r => {
          html += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:rgba(0,212,255,0.05);border-radius:8px;margin-bottom:4px;border:1px solid rgba(0,212,255,0.15);">
            <span style="font-size:20px;">${r.emoji}</span>
            <div style="flex:1;"><div style="font-size:13px;font-weight:600;color:var(--text-primary);">${r.name}</div><div style="font-size:11px;color:var(--text-secondary);">${r.desc}</div></div>
            <div style="font-size:10px;color:var(--accent-gold);">${r.weight}kg</div>
            ${!r.claimed ? `<button onclick="app.claimLifeReward('weight',${r.weight})" style="padding:4px 10px;background:var(--accent-green);color:var(--bg-primary);border:none;border-radius:4px;font-size:10px;cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;">CLAIM</button>` : '<span style="font-size:10px;color:var(--accent-green);">✅</span>'}
          </div>`;
        });
        allWeightLocked.slice(0, 3).forEach(r => {
          html += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:rgba(255,255,255,0.02);border-radius:8px;margin-bottom:4px;opacity:0.4;">
            <span style="font-size:20px;">🔒</span>
            <div style="flex:1;"><div style="font-size:13px;color:var(--text-muted);">${r.name}</div><div style="font-size:11px;color:var(--text-muted);">Reach ${r.weight} kg to unlock</div></div>
          </div>`;
        });
        html += '</div>';
      }
      
      // Streak rewards
      if (streakRewards.length > 0 || allStreakLocked.length > 0) {
        html += '<div><div style="font-size:12px;color:var(--primary);text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;font-family:Rajdhani,sans-serif;">🔥 Streak Milestones</div>';
        streakRewards.forEach(r => {
          html += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:rgba(255,107,53,0.05);border-radius:8px;margin-bottom:4px;border:1px solid rgba(255,107,53,0.15);">
            <span style="font-size:20px;">${r.emoji}</span>
            <div style="flex:1;"><div style="font-size:13px;font-weight:600;color:var(--text-primary);">${r.name}</div><div style="font-size:11px;color:var(--text-secondary);">${r.desc}</div></div>
            <div style="font-size:10px;color:var(--accent-gold);">${r.streak}d</div>
            ${!r.claimed ? `<button onclick="app.claimLifeReward('streak',${r.streak})" style="padding:4px 10px;background:var(--accent-green);color:var(--bg-primary);border:none;border-radius:4px;font-size:10px;cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;">CLAIM</button>` : '<span style="font-size:10px;color:var(--accent-green);">✅</span>'}
          </div>`;
        });
        allStreakLocked.slice(0, 3).forEach(r => {
          html += `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;background:rgba(255,255,255,0.02);border-radius:8px;margin-bottom:4px;opacity:0.4;">
            <span style="font-size:20px;">🔒</span>
            <div style="flex:1;"><div style="font-size:13px;color:var(--text-muted);">${r.name}</div><div style="font-size:11px;color:var(--text-muted);">Reach ${r.streak}-day streak to unlock</div></div>
          </div>`;
        });
        html += '</div>';
      }
      
      html += '</div>';
    }
    
    return html;
  }

  // === NOTIFICATIONS ===
  showNotification(title, message) {
    const el = document.getElementById('system-notification');
    const titleEl = document.getElementById('notif-title');
    const msgEl = document.getElementById('notif-message');
    
    if (el && titleEl && msgEl) {
        titleEl.textContent = title;
        msgEl.textContent = message;
        el.classList.remove('hidden');
        
        // Clear existing timeout if showing another
        if(this.notifTimeout) clearTimeout(this.notifTimeout);
        
        this.notifTimeout = setTimeout(() => {
          el.classList.add('hidden');
        }, 4000);
    }
  }

  showLevelUp(newLevel) {
    const rank = this.getRank();
    const lvlEl = document.getElementById('level-up-level');
    const titleEl = document.getElementById('level-up-title');
    const overlay = document.getElementById('level-up-overlay');
    
    if (lvlEl && titleEl && overlay) {
        lvlEl.textContent = `Level ${newLevel}`;
        titleEl.textContent = rank.title;
        overlay.classList.remove('hidden');
    }
  }

  dismissLevelUp() {
    const overlay = document.getElementById('level-up-overlay');
    if (overlay) overlay.classList.add('hidden');
  }
}
// App class defined. Initialization in index.html.
