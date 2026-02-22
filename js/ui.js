// UI Module - Handles all user interface interactions and updates
class UIManager {
    constructor() {
        this.currentTab = 'dashboard';
        this.isModalOpen = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabNavigation();
        this.setupModals();
        this.setupActivityCards();
        this.setupMoodSelector();
        this.setupSupportResources();
        console.log('UI Manager initialized');
    }

    setupEventListeners() {
        // Header buttons
        document.getElementById('settings-btn')?.addEventListener('click', () => this.openModal('settings-modal'));
        document.getElementById('export-btn')?.addEventListener('click', () => this.exportData());

        // Quick action buttons
        document.getElementById('log-mood-btn')?.addEventListener('click', () => {
            this.switchTab('mood');
        });
        
        document.getElementById('add-activity-btn')?.addEventListener('click', () => {
            this.openModal('activity-modal');
        });
        
        document.getElementById('memory-btn')?.addEventListener('click', () => {
            this.openModal('memory-modal');
        });

        // Install banner
        document.getElementById('install-btn')?.addEventListener('click', () => this.handleInstallClick());
        document.getElementById('close-install-btn')?.addEventListener('click', () => this.closeInstallBanner());
    }

    setupTabNavigation() {
        const tabButtons = document.querySelectorAll('.nav-tab');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.dataset.tab;
                this.switchTab(targetTab);
            });
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.nav-tab').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // Update tab contents
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });

        const targetContent = document.getElementById(`${tabName}-tab`);
        if (targetContent) {
            targetContent.classList.add('active');
        }

        this.currentTab = tabName;

        // Load tab-specific data
        this.loadTabData(tabName);
    }

    async loadTabData(tabName) {
        try {
            switch (tabName) {
                case 'dashboard':
                    await this.loadDashboard();
                    break;
                case 'activities':
                    await this.loadActivities();
                    break;
                case 'mood':
                    await this.loadMood();
                    break;
                case 'memories':
                    await this.loadMemories();
                    break;
                case 'support':
                    // Support tab doesn't need dynamic data loading
                    break;
            }
        } catch (error) {
            console.error(`Error loading ${tabName} data:`, error);
        }
    }

    async loadDashboard() {
        try {
            const dashboardData = await storage.getDashboardData();
            
            // Update streak count
            const streakElement = document.getElementById('streak-count');
            if (streakElement) {
                streakElement.textContent = dashboardData.overallStreak;
            }

            // Update today's activities count
            const activitiesElement = document.getElementById('activities-today');
            if (activitiesElement) {
                activitiesElement.textContent = dashboardData.todayActivitiesCount;
            }

            // Update today's mood
            const moodElement = document.getElementById('mood-today');
            if (moodElement) {
                const moodEmojis = ['', '😢', '😔', '😐', '🙂', '😊'];
                moodElement.textContent = dashboardData.todayMood 
                    ? moodEmojis[dashboardData.todayMood.mood] 
                    : '-';
            }

            // Update recent memories
            this.updateRecentMemories(dashboardData.recentMemories);

            // Update weekly chart
            this.updateWeeklyChart(dashboardData.weekMoods);

        } catch (error) {
            console.error('Error loading dashboard:', error);
        }
    }

    updateRecentMemories(memories) {
        const container = document.getElementById('recent-memories');
        if (!container) return;

        if (memories.length === 0) {
            container.innerHTML = '<p>No memories yet. Start adding some!</p>';
            return;
        }

        container.innerHTML = memories.map(memory => `
            <div class="memory-item">
                <div class="memory-title">${this.escapeHtml(memory.title)}</div>
                <div class="memory-date">${this.formatDate(memory.timestamp)}</div>
            </div>
        `).join('');
    }

    updateWeeklyChart(weekMoods) {
        const container = document.getElementById('weekly-chart');
        if (!container) return;

        if (weekMoods.length === 0) {
            container.innerHTML = '<p>No mood data this week</p>';
            return;
        }

        // Simple text-based chart for now
        const moodData = this.processWeeklyMoodData(weekMoods);
        container.innerHTML = `
            <div class="simple-chart">
                ${moodData.map((day, index) => `
                    <div class="chart-bar" style="height: ${day.percentage}%">
                        <div class="chart-label">${day.day}</div>
                        <div class="chart-value">${day.mood}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    processWeeklyMoodData(moods) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const moodEmojis = ['', '😢', '😔', '😐', '🙂', '😊'];
        
        const today = new Date();
        const weekData = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateString = date.toDateString();
            
            const dayMood = moods.find(m => m.date === dateString);
            const dayIndex = date.getDay();
            
            weekData.push({
                day: days[dayIndex],
                mood: dayMood ? moodEmojis[dayMood.mood] : '-',
                percentage: dayMood ? (dayMood.mood / 5) * 100 : 0
            });
        }
        
        return weekData;
    }

    async loadActivities() {
        try {
            const activities = await storage.getActivities();
            this.updateActivityHistory(activities);
            this.updateActivityCards();
        } catch (error) {
            console.error('Error loading activities:', error);
        }
    }

    updateActivityHistory(activities) {
        const container = document.getElementById('activity-list');
        if (!container) return;

        if (activities.length === 0) {
            container.innerHTML = '<p>No activities completed yet.</p>';
            return;
        }

        container.innerHTML = activities.map(activity => `
            <div class="history-item">
                <div>
                    <div class="activity-name">${this.escapeHtml(activity.name)}</div>
                    <div class="activity-category">${activity.category}</div>
                </div>
                <div class="history-date">${this.formatDate(activity.timestamp)}</div>
            </div>
        `).join('');
    }

    async updateActivityCards() {
        try {
            const todayActivities = await storage.getTodayActivities();
            const activityCards = document.querySelectorAll('.activity-card');
            
            activityCards.forEach(card => {
                const activityType = card.dataset.activity;
                const isCompleted = todayActivities.some(a => a.name.toLowerCase().includes(activityType));
                const button = card.querySelector('.complete-btn');
                
                if (isCompleted) {
                    button.textContent = 'Completed ✓';
                    button.classList.add('completed');
                    button.disabled = true;
                } else {
                    button.textContent = 'Mark Complete';
                    button.classList.remove('completed');
                    button.disabled = false;
                }
            });
        } catch (error) {
            console.error('Error updating activity cards:', error);
        }
    }

    setupActivityCards() {
        document.querySelectorAll('.complete-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const activityType = e.target.dataset.activity;
                await this.completeActivity(activityType);
            });
        });

        document.getElementById('add-activity-modal-btn')?.addEventListener('click', () => {
            this.openModal('activity-modal');
        });
    }

    async completeActivity(activityType) {
        try {
            const activityData = {
                name: activityType.charAt(0).toUpperCase() + activityType.slice(1),
                category: activityType,
                description: `Completed ${activityType} activity`,
                completed: true
            };

            const result = await storage.saveActivity(activityData);
            
            if (result.success) {
                this.showSuccessMessage('Activity completed successfully!');
                await this.loadActivities();
                
                // Send notification if enabled
                if (notifications.settings.enabled) {
                    await notifications.sendStreakCelebration(await storage.getStreak('activity'));
                }
            } else {
                this.showErrorMessage('Failed to save activity');
            }
        } catch (error) {
            console.error('Error completing activity:', error);
            this.showErrorMessage('Error completing activity');
        }
    }

    async loadMood() {
        try {
            const moods = await storage.getMoods();
            const todayMood = await storage.getTodayMood();
            
            this.updateMoodHistory(moods);
            
            if (todayMood) {
                this.selectMood(todayMood.mood);
                document.getElementById('mood-note').value = todayMood.note || '';
            }
        } catch (error) {
            console.error('Error loading mood data:', error);
        }
    }

    updateMoodHistory(moods) {
        const container = document.getElementById('mood-list');
        if (!container) return;

        if (moods.length === 0) {
            container.innerHTML = '<p>No mood entries yet.</p>';
            return;
        }

        container.innerHTML = moods.map(mood => {
            const moodEmojis = ['', '😢', '😔', '😐', '🙂', '😊'];
            return `
                <div class="history-item">
                    <div>
                        <div class="mood-emoji">${moodEmojis[mood.mood]}</div>
                        ${mood.note ? `<div class="mood-note">${this.escapeHtml(mood.note)}</div>` : ''}
                    </div>
                    <div class="history-date">${this.formatDate(mood.timestamp)}</div>
                </div>
            `;
        }).join('');
    }

    setupMoodSelector() {
        const moodButtons = document.querySelectorAll('.mood-btn');
        let selectedMood = null;

        moodButtons.forEach(button => {
            button.addEventListener('click', () => {
                moodButtons.forEach(btn => btn.classList.remove('selected'));
                button.classList.add('selected');
                selectedMood = parseInt(button.dataset.mood);
            });
        });

        document.getElementById('save-mood-btn')?.addEventListener('click', async () => {
            if (!selectedMood) {
                this.showErrorMessage('Please select your mood');
                return;
            }

            const note = document.getElementById('mood-note').value;
            
            try {
                const result = await storage.saveMood({ mood: selectedMood, note });
                
                if (result.success) {
                    this.showSuccessMessage('Mood saved successfully!');
                    document.getElementById('mood-note').value = '';
                    moodButtons.forEach(btn => btn.classList.remove('selected'));
                    selectedMood = null;
                    
                    await this.loadMood();
                    await this.loadDashboard();
                    
                    // Send notification if enabled
                    if (notifications.settings.enabled) {
                        await notifications.sendStreakCelebration(await storage.getStreak('mood'));
                    }
                } else {
                    this.showErrorMessage('Failed to save mood');
                }
            } catch (error) {
                console.error('Error saving mood:', error);
                this.showErrorMessage('Error saving mood');
            }
        });
    }

    selectMood(moodValue) {
        const moodButtons = document.querySelectorAll('.mood-btn');
        moodButtons.forEach(button => {
            button.classList.remove('selected');
            if (parseInt(button.dataset.mood) === moodValue) {
                button.classList.add('selected');
            }
        });
    }

    async loadMemories() {
        try {
            const memories = await storage.getMemories();
            this.updateMemoriesGrid(memories);
        } catch (error) {
            console.error('Error loading memories:', error);
        }
    }

    updateMemoriesGrid(memories) {
        const container = document.getElementById('memories-grid');
        if (!container) return;

        if (memories.length === 0) {
            container.innerHTML = `
                <div class="memory-placeholder">
                    <p>No memories yet. Add your first positive memory!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = memories.map(memory => `
            <div class="memory-card">
                <div class="memory-title">${this.escapeHtml(memory.title)}</div>
                <div class="memory-content">${this.escapeHtml(memory.content)}</div>
                <div class="memory-tags">
                    ${memory.tags.map(tag => `<span class="memory-tag">${tag}</span>`).join('')}
                </div>
                <div class="memory-date">${this.formatDate(memory.timestamp)}</div>
            </div>
        `).join('');
    }

    setupSupportResources() {
        const resourceButtons = document.querySelectorAll('.resource-btn');
        
        resourceButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const resource = e.target.dataset.resource;
                this.handleResourceClick(resource);
            });
        });

        document.getElementById('add-memory-modal-btn')?.addEventListener('click', () => {
            this.openModal('memory-modal');
        });
    }

    handleResourceClick(resource) {
        switch (resource) {
            case 'breathing':
                this.startBreathingExercise();
                break;
            case 'grounding':
                this.startGroundingExercise();
                break;
            case 'affirmations':
                this.showAffirmations();
                break;
        }
    }

    startBreathingExercise() {
        this.showExerciseModal('Breathing Exercise', `
            <div class="breathing-exercise">
                <h3>4-7-8 Breathing Technique</h3>
                <div class="breathing-timer">
                    <div class="breathing-circle"></div>
                    <div class="breathing-instruction">Get ready...</div>
                </div>
                <div class="breathing-steps">
                    <p><strong>Step 1:</strong> Breathe in through your nose for 4 seconds</p>
                    <p><strong>Step 2:</strong> Hold your breath for 7 seconds</p>
                    <p><strong>Step 3:</strong> Exhale through your mouth for 8 seconds</p>
                    <p><strong>Step 4:</strong> Repeat 3-4 times</p>
                </div>
            </div>
        `);
    }

    startGroundingExercise() {
        this.showExerciseModal('Grounding Technique', `
            <div class="grounding-exercise">
                <h3>5-4-3-2-1 Grounding Method</h3>
                <div class="grounding-steps">
                    <p><strong>5:</strong> Name 5 things you can see</p>
                    <p><strong>4:</strong> Name 4 things you can touch</p>
                    <p><strong>3:</strong> Name 3 things you can hear</p>
                    <p><strong>2:</strong> Name 2 things you can smell</p>
                    <p><strong>1:</strong> Name 1 thing you can taste</p>
                </div>
                <div class="grounding-instruction">
                    <p>Take your time with each step. Focus on your senses and stay present in the moment.</p>
                </div>
            </div>
        `);
    }

    showAffirmations() {
        const affirmations = [
            "I am worthy of love and respect",
            "I am doing my best, and that is enough",
            "I deserve to be happy and healthy",
            "I am stronger than I think",
            "I am not alone in this journey",
            "I deserve kindness, especially from myself",
            "I am capable of overcoming challenges",
            "I am growing and learning every day"
        ];

        const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
        
        this.showExerciseModal('Daily Affirmation', `
            <div class="affirmation-display">
                <div class="affirmation-text">"${randomAffirmation}"</div>
                <button class="primary-btn" onclick="ui.showAffirmations()">New Affirmation</button>
            </div>
        `);
    }

    showExerciseModal(title, content) {
        const modalHtml = `
            <div class="modal" id="exercise-modal">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="close-modal">×</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;
        
        // Create and show modal
        const overlay = document.getElementById('modal-overlay');
        overlay.classList.remove('hidden');
        overlay.insertAdjacentHTML('beforeend', modalHtml);
        
        // Setup close handlers
        const modal = document.getElementById('exercise-modal');
        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.remove();
            overlay.classList.add('hidden');
        });
        
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                modal.remove();
                overlay.classList.add('hidden');
            }
        });
    }

    setupModals() {
        // Modal overlay click to close
        document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
            if (e.target.id === 'modal-overlay') {
                this.closeAllModals();
            }
        });

        // Close modal buttons
        document.querySelectorAll('.close-modal').forEach(button => {
            button.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        // Cancel buttons
        document.querySelectorAll('.cancel-btn').forEach(button => {
            button.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        // Activity modal
        document.querySelector('.save-activity-btn')?.addEventListener('click', () => this.saveActivity());
        
        // Memory modal
        document.querySelector('.save-memory-btn')?.addEventListener('click', () => this.saveMemory());
        
        // Settings modal
        document.querySelector('.save-settings-btn')?.addEventListener('click', () => this.saveSettings());
        
        // Settings specific buttons
        document.getElementById('export-data-btn')?.addEventListener('click', () => this.exportData());
        document.getElementById('import-data-btn')?.addEventListener('click', () => this.importData());
        document.getElementById('clear-data-btn')?.addEventListener('click', () => this.clearData());
    }

    openModal(modalId) {
        const overlay = document.getElementById('modal-overlay');
        const modal = document.getElementById(modalId);
        
        if (overlay && modal) {
            overlay.classList.remove('hidden');
            modal.classList.remove('hidden');
            this.isModalOpen = true;
        }
    }

    closeAllModals() {
        const overlay = document.getElementById('modal-overlay');
        const modals = document.querySelectorAll('.modal');
        
        overlay.classList.add('hidden');
        modals.forEach(modal => modal.classList.add('hidden'));
        this.isModalOpen = false;
    }

    async saveActivity() {
        const name = document.getElementById('activity-name').value.trim();
        const description = document.getElementById('activity-description').value.trim();
        const category = document.getElementById('activity-category').value;
        
        if (!name) {
            this.showErrorMessage('Please enter an activity name');
            return;
        }
        
        try {
            const result = await storage.saveActivity({
                name,
                category,
                description,
                completed: true
            });
            
            if (result.success) {
                this.showSuccessMessage('Activity saved successfully!');
                this.closeAllModals();
                this.clearActivityForm();
                await this.loadActivities();
            } else {
                this.showErrorMessage('Failed to save activity');
            }
        } catch (error) {
            console.error('Error saving activity:', error);
            this.showErrorMessage('Error saving activity');
        }
    }

    async saveMemory() {
        const title = document.getElementById('memory-title').value.trim();
        const content = document.getElementById('memory-content').value.trim();
        const tags = Array.from(document.querySelectorAll('.tag-options input:checked'))
            .map(input => input.value);
        
        if (!title || !content) {
            this.showErrorMessage('Please fill in both title and content');
            return;
        }
        
        try {
            const result = await storage.saveMemory({
                title,
                content,
                tags
            });
            
            if (result.success) {
                this.showSuccessMessage('Memory saved successfully!');
                this.closeAllModals();
                this.clearMemoryForm();
                await this.loadMemories();
            } else {
                this.showErrorMessage('Failed to save memory');
            }
        } catch (error) {
            console.error('Error saving memory:', error);
            this.showErrorMessage('Error saving memory');
        }
    }

    async saveSettings() {
        const settings = {
            notifications_enabled: document.getElementById('notifications-enabled').checked,
            reminder_frequency: document.getElementById('reminder-frequency').value,
            quiet_start: document.getElementById('quiet-start').value,
            quiet_end: document.getElementById('quiet-end').value
        };
        
        try {
            // Update notification settings
            await notifications.updateSettings({
                enabled: settings.notifications_enabled,
                frequency: parseInt(settings.reminder_frequency),
                quietStart: settings.quiet_start,
                quietEnd: settings.quiet_end
            });
            
            this.showSuccessMessage('Settings saved successfully!');
            this.closeAllModals();
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showErrorMessage('Error saving settings');
        }
    }

    clearActivityForm() {
        document.getElementById('activity-name').value = '';
        document.getElementById('activity-description').value = '';
        document.getElementById('activity-category').value = 'exercise';
    }

    clearMemoryForm() {
        document.getElementById('memory-title').value = '';
        document.getElementById('memory-content').value = '';
        document.querySelectorAll('.tag-options input').forEach(input => {
            input.checked = false;
        });
    }

    async exportData() {
        try {
            const result = await storage.exportData();
            
            if (result.success) {
                const dataStr = JSON.stringify(result.data, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                
                const link = document.createElement('a');
                link.href = url;
                link.download = `loneliness-companion-backup-${new Date().toISOString().split('T')[0]}.json`;
                link.click();
                
                URL.revokeObjectURL(url);
                this.showSuccessMessage('Data exported successfully!');
            } else {
                this.showErrorMessage('Failed to export data');
            }
        } catch (error) {
            console.error('Error exporting data:', error);
            this.showErrorMessage('Error exporting data');
        }
    }

    async importData() {
        const input = document.getElementById('import-file');
        input.click();
        
        input.onchange = async (event) => {
            const file = event.target.files[0];
            if (!file) return;
            
            try {
                const text = await file.text();
                const data = JSON.parse(text);
                
                const result = await storage.importData(data);
                
                if (result.success) {
                    this.showSuccessMessage('Data imported successfully!');
                    await this.loadDashboard();
                    await this.loadActivities();
                    await this.loadMood();
                    await this.loadMemories();
                } else {
                    this.showErrorMessage('Failed to import data');
                }
            } catch (error) {
                console.error('Error importing data:', error);
                this.showErrorMessage('Error importing data');
            }
            
            input.value = '';
        };
    }

    async clearData() {
        if (!confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
            return;
        }
        
        try {
            const result = await storage.clearAllData();
            
            if (result.success) {
                this.showSuccessMessage('All data cleared successfully!');
                await this.loadDashboard();
                await this.loadActivities();
                await this.loadMood();
                await this.loadMemories();
            } else {
                this.showErrorMessage('Failed to clear data');
            }
        } catch (error) {
            console.error('Error clearing data:', error);
            this.showErrorMessage('Error clearing data');
        }
    }

    handleInstallClick() {
        // This will be handled by the PWA install prompt in app.js
        if (window.deferredPrompt) {
            window.deferredPrompt.prompt();
        }
    }

    closeInstallBanner() {
        const banner = document.getElementById('install-banner');
        if (banner) {
            banner.classList.add('hidden');
        }
    }

    showSuccessMessage(message) {
        this.showToast(message, 'success');
    }

    showErrorMessage(message) {
        this.showToast(message, 'error');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        // Add styles if not already present
        if (!document.querySelector('#toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `
                .toast {
                    position: fixed;
                    bottom: 2rem;
                    right: 2rem;
                    padding: 1rem 1.5rem;
                    border-radius: 0.5rem;
                    color: white;
                    font-weight: 500;
                    z-index: 10000;
                    max-width: 300px;
                    animation: slideIn 0.3s ease-out;
                }
                .toast-success { background: #10b981; }
                .toast-error { background: #ef4444; }
                .toast-info { background: #6366f1; }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Utility functions
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(timestamp) {
        const date = new Date(timestamp);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
    }
}

// Initialize UI manager
const ui = new UIManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
}
