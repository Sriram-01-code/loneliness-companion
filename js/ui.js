// UI Module - Handles all user interface interactions and updates
class UIManager {
    constructor() {
        this.currentTab = 'dashboard';
        this.isModalOpen = false;
        this.motivationalQuotes = [
            "🔥 The only way to do great work is to love what you do. - Steve Jobs",
            "💪 Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill",
            "🚀 The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
            "⭐ Your limitation—it's only your imagination. - Unknown",
            "🌟 Great things never come from comfort zones. - Unknown",
            "💎 Success usually comes to those who are too busy to be looking for it. - Henry David Thoreau",
            "🔥 Don't watch the clock; do what it does. Keep going. - Sam Levenson",
            "🌱 The secret of getting ahead is getting started. - Mark Twain",
            "⚡ The harder you work for something, the greater you'll feel when you achieve it. - Unknown",
            "🏆 Believe you can and you're halfway there. - Theodore Roosevelt",
            "🎯 Focus on being productive instead of busy. - Tim Ferriss",
            "💭 The way to get started is to quit talking and begin doing. - Walt Disney",
            "🌟 Your time is limited, don't waste it living someone else's life. - Steve Jobs",
            "🔥 The best time to plant a tree was 20 years ago. The second best time is now. - Chinese Proverb",
            "💪 Strength doesn't come from what you can do. It comes from overcoming the things you once thought you couldn't. - Rikki Rogers",
            "🚀 Don't be afraid to give up the good to go for the great. - John D. Rockefeller",
            "⭐ I find that the harder I work, the more luck I seem to have. - Thomas Jefferson",
            "🌱 The only impossible thing is that which you don't attempt. - Unknown",
            "💎 You don't have to be great to start, but you have to start to be great. - Zig Ziglar"
        ];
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
        document.getElementById('progress-btn')?.addEventListener('click', () => this.openModal('progress-modal'));

        // AI Coach button
        document.getElementById('ai-coach-btn')?.addEventListener('click', () => {
            if (window.aiCoach) {
                window.aiCoach.openAICoach();
            }
        });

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

        // Welcome modal
        document.getElementById('start-journey-btn')?.addEventListener('click', () => this.saveWelcomeData());
        
        // Progress modal
        document.getElementById('send-encouragement-btn')?.addEventListener('click', () => this.sendEncouragement());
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
            const [todayActivities, weekMoods, memories] = await Promise.all([
                storage.getTodayActivities(),
                storage.getWeekMoods(),
                storage.getRecentMemories(3)
            ]);

            this.updateProgressStats(todayActivities, weekMoods);
            this.updateWeeklyChart(weekMoods);
            this.updateRecentMemories(memories);
            
            // Load recommendations and achievements
            await this.loadRecommendations();
            await this.loadAchievements();
        } catch (error) {
            console.error('Error loading dashboard:', error);
        }
    }

    async loadRecommendations() {
        try {
            const container = document.getElementById('recommendations-list');
            if (!container) return;

            if (window.aiCoach) {
                const recommendations = window.aiCoach.generateDailyRecommendations();
                
                if (recommendations.length === 0) {
                    container.innerHTML = '<p>No specific recommendations today. Keep up the great work!</p>';
                    return;
                }

                container.innerHTML = recommendations.map(rec => `
                    <div class="recommendation-item ${rec.priority}" onclick="ui.startActivityFromRecommendation('${rec.type}')">
                        <div class="recommendation-title">${rec.title}</div>
                        <div class="recommendation-description">${rec.description}</div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p>AI Coach is loading...</p>';
            }
        } catch (error) {
            console.error('Error loading recommendations:', error);
        }
    }

    async loadAchievements() {
        try {
            const container = document.getElementById('achievements-list');
            if (!container) return;

            const activities = await storage.getActivities();
            const achievements = this.generateAchievements(activities);
            
            if (achievements.length === 0) {
                container.innerHTML = '<p>Complete activities to unlock achievements!</p>';
                return;
            }

            container.innerHTML = achievements.map(achievement => `
                <div class="achievement-item">
                    <div class="achievement-icon">${achievement.icon}</div>
                    <div class="achievement-title">${achievement.title}</div>
                    <div class="achievement-description">${achievement.description}</div>
                    <div class="achievement-date">${this.formatDate(achievement.date)}</div>
                </div>
            `).join('');
        } catch (error) {
            console.error('Error loading achievements:', error);
        }
    }

    generateAchievements(activities) {
        const achievements = [];
        const today = new Date();
        
        // Streak achievements
        const streak = this.calculateStreak(activities);
        if (streak >= 3) {
            achievements.push({
                icon: '',
                title: '3 Day Streak',
                description: 'Consistent effort for 3 days',
                date: today
            });
        }
        
        if (streak >= 7) {
            achievements.push({
                icon: '',
                title: 'Week Warrior',
                description: 'One full week of activities',
                date: today
            });
        }
        
        if (streak >= 30) {
            achievements.push({
                icon: '',
                title: 'Month Master',
                description: '30 days of consistent growth',
                date: today
            });
        }
        
        // Activity-specific achievements
        const workoutCount = activities.filter(a => a.type === 'gym-workout').length;
        if (workoutCount >= 5) {
            achievements.push({
                icon: '',
                title: 'Fitness Enthusiast',
                description: 'Completed 5 workouts',
                date: today
            });
        }
        
        const mindfulnessCount = activities.filter(a => a.type === 'mindfulness').length;
        if (mindfulnessCount >= 10) {
            achievements.push({
                icon: '',
                title: 'Zen Master',
                description: '10 mindfulness sessions',
                date: today
            });
        }
        
        const learningCount = activities.filter(a => a.type === 'learn-grow').length;
        if (learningCount >= 7) {
            achievements.push({
                icon: '',
                title: 'Knowledge Seeker',
                description: '7 learning sessions',
                date: today
            });
        }
        
        // Special achievements
        const todayActivities = activities.filter(a => {
            const actDate = new Date(a.completedAt || a.timestamp);
            return actDate.toDateString() === today.toDateString();
        });
        
        if (todayActivities.length >= 5) {
            achievements.push({
                icon: '',
                title: 'Super Productive Day',
                description: '5+ activities in one day',
                date: today
            });
        }
        
        // Sort by date (most recent first)
        return achievements.sort((a, b) => b.date - a.date).slice(0, 6);
    }

    calculateStreak(activities) {
        if (activities.length === 0) return 0;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let streak = 0;
        let currentDate = new Date(today);
        
        while (true) {
            const dayActivities = activities.filter(a => {
                const actDate = new Date(a.completedAt || a.timestamp);
                actDate.setHours(0, 0, 0, 0);
                return actDate.getTime() === currentDate.getTime();
            });
            
            if (dayActivities.length > 0) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (streak === 0) {
                // Check if today has no activities but yesterday did
                currentDate.setDate(currentDate.getDate() - 1);
                const yesterdayActivities = activities.filter(a => {
                    const actDate = new Date(a.completedAt || a.timestamp);
                    actDate.setHours(0, 0, 0, 0);
                    return actDate.getTime() === currentDate.getTime();
                });
                if (yesterdayActivities.length > 0) {
                    streak++;
                    currentDate.setDate(currentDate.getDate() - 1);
                } else {
                    break;
                }
            } else {
                break;
            }
        }
        
        return streak;
    }

    startActivityFromRecommendation(type) {
        // Map recommendation types to activity types
        const typeMapping = {
            'starter': 'morning-routine',
            'consistency': 'mindfulness',
            'fitness': 'gym-workout',
            'learning': 'learn-grow',
            'gratitude': 'gratitude',
            'connection': 'connection'
        };
        
        const activityType = typeMapping[type] || 'morning-routine';
        this.startActivity(activityType);
    }

    updateRecentMemories(memories) {
        const container = document.getElementById('recent-memories');
        if (!container) return;

        if (memories.length === 0) {
            container.innerHTML = '<p>No wins yet. Start adding some!</p>';
            return;
        }

        container.innerHTML = memories.map(memory => `
            <div class="memory-item">
                <div class="memory-title">🏆 ${this.escapeHtml(memory.title)}</div>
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
            this.updateActivitiesList(activities);
        } catch (error) {
            console.error('Error loading activities:', error);
        }
    }

    updateActivitiesList(activities) {
        const container = document.getElementById('activity-list');
        if (!container) return;

        if (activities.length === 0) {
            container.innerHTML = '<p>No activities completed yet. Start your first power-up!</p>';
            return;
        }

        // Sort activities by completion time (most recent first)
        const sortedActivities = activities.sort((a, b) => 
            new Date(b.completedAt || b.timestamp) - new Date(a.completedAt || a.timestamp)
        );

        container.innerHTML = sortedActivities.map(activity => {
            const completedDate = new Date(activity.completedAt || activity.timestamp);
            const dateStr = completedDate.toLocaleDateString();
            const timeStr = completedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            let detailsHtml = '';
            if (activity.details) {
                const details = activity.details;
                if (details.exercises) {
                    detailsHtml = `<span class="history-details">🏋️ ${details.exercises} exercises completed</span>`;
                } else if (details.steps) {
                    detailsHtml = `<span class="history-details">📋 ${details.steps} steps completed</span>`;
                } else if (details.duration) {
                    detailsHtml = `<span class="history-details">⏱️ Duration: ${details.duration}</span>`;
                }
                
                if (details.notes) {
                    detailsHtml += `<span class="history-notes">"${details.notes}"</span>`;
                }
                if (details.reflection) {
                    detailsHtml += `<span class="history-notes">"${details.reflection}"</span>`;
                }
            }

            return `
                <div class="history-item">
                    <div class="history-content">
                        <div class="history-title">${this.getActivityTitle(activity.type)}</div>
                        ${detailsHtml}
                    </div>
                    <div class="history-time">
                        <div class="history-date">${dateStr}</div>
                        <div>${timeStr}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    getActivityTitle(activityType) {
        const titles = {
            'morning-routine': '🌅 Morning Power-Up',
            'connection': '🤝 Connection & Share',
            'gym-workout': '💪 Gym Workout',
            'learn-grow': '🧠 Learn & Grow',
            'mindfulness': '🧘 Mindful Moment',
            'gratitude': '🙏 Gratitude Practice',
            'healthy-meal': '🥗 Healthy Meal Prep',
            'reading': '📖 Daily Reading',
            'walk': '🚶 Daily Walk',
            'guided-activity': '⚡ Guided Activity'
        };
        return titles[activityType] || '⚡ Power-Up';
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

        // Handle start buttons for interactive activities
        document.querySelectorAll('.start-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const activityType = e.target.dataset.activity;
                this.startActivity(activityType);
            });
        });
    }

    startActivity(activityType) {
        const activityConfigs = {
            'morning-routine': {
                title: '🌅 Morning Power-Up Routine',
                steps: [
                    'Drink a glass of water 💧',
                    'Stretch for 2 minutes 🤸',
                    'Set 3 daily intentions 🎯',
                    'Review your schedule 📅',
                    'Take 5 deep breaths 🧘'
                ],
                duration: 10,
                type: 'guided'
            },
            'connection': {
                title: '🤝 Connection & Share',
                steps: [
                    'Choose who to connect with 👥',
                    'Decide on message type (text/call) 📱',
                    'Craft your message 📝',
                    'Send and follow up ✅'
                ],
                duration: 15,
                type: 'guided'
            },
            'gym-workout': {
                title: '🏋️ Gym Workout Session',
                exercises: [
                    { name: 'Warm-up Cardio', duration: 5, type: 'cardio' },
                    { name: 'Push-ups', sets: 3, reps: 12, type: 'strength' },
                    { name: 'Squats', sets: 3, reps: 15, type: 'strength' },
                    { name: 'Plank Hold', duration: 60, type: 'core' },
                    { name: 'Dumbbell Rows', sets: 3, reps: 10, type: 'strength' },
                    { name: 'Cool-down Stretch', duration: 5, type: 'flexibility' }
                ],
                duration: 45,
                type: 'workout'
            },
            'learn-grow': {
                title: '🧠 Learn & Grow Session',
                steps: [
                    'Choose learning topic 📚',
                    'Set timer for 15 minutes ⏰',
                    'Focus completely on learning 🎯',
                    'Take notes on key points 📝',
                    'Reflect on what you learned 💭'
                ],
                duration: 15,
                type: 'guided'
            },
            'mindfulness': {
                title: '🧘 Mindful Moment',
                steps: [
                    'Find comfortable position 🪑',
                    'Close eyes gently 👁️',
                    'Focus on breathing 🌬️',
                    'Notice thoughts without judgment 💭',
                    'Return to breath repeatedly 🔄'
                ],
                duration: 5,
                type: 'meditation'
            },
            'gratitude': {
                title: '🙏 Gratitude Practice',
                steps: [
                    'Think about today\'s events 📅',
                    'Write 3 things you\'re grateful for ✍️',
                    'Be specific about each item 🎯',
                    'Feel the gratitude in your heart ❤️',
                    'Share with someone if you\'d like 📤'
                ],
                duration: 10,
                type: 'reflection'
            },
            'healthy-meal': {
                title: '🥗 Healthy Meal Prep',
                steps: [
                    'Choose your meal plan 📋',
                    'Gather ingredients 🥕',
                    'Wash and prep vegetables 🥬',
                    'Cook with mindfulness 🍳',
                    'Enjoy your nutritious meal 😋'
                ],
                duration: 30,
                type: 'guided'
            },
            'reading': {
                title: '📖 Daily Reading',
                steps: [
                    'Get comfortable reading spot 📚',
                    'Set timer for 20 minutes ⏰',
                    'Read 10 pages minimum 📄',
                    'Take notes on interesting points 📝',
                    'Reflect on what you read 💭'
                ],
                duration: 20,
                type: 'guided'
            },
            'walk': {
                title: '🚶 Daily Walk',
                steps: [
                    'Wear comfortable shoes 👟',
                    'Choose your route 🗺️',
                    'Start walking at steady pace 🚶',
                    'Notice your surroundings 🌳',
                    'Return feeling refreshed 😊'
                ],
                duration: 30,
                type: 'guided'
            }
        };

        const config = activityConfigs[activityType];
        if (!config) return;

        if (config.type === 'workout') {
            this.showWorkoutModal(config);
        } else {
            this.showGuidedActivityModal(config);
        }
    }

    showWorkoutModal(config) {
        let currentExercise = 0;
        let timerInterval = null;
        let currentTime = 0;

        const modalContent = `
            <div class="workout-container">
                <div class="workout-header">
                    <h3>${config.title}</h3>
                    <div class="workout-timer">
                        <span id="workout-timer-display">00:00</span>
                        <div class="timer-controls">
                            <button id="start-workout-timer" class="primary-btn">▶️ Start</button>
                            <button id="pause-workout-timer" class="secondary-btn">⏸️ Pause</button>
                            <button id="reset-workout-timer" class="secondary-btn">🔄 Reset</button>
                        </div>
                    </div>
                </div>
                
                <div class="workout-progress">
                    <div class="progress-bar">
                        <div id="workout-progress" class="progress-fill" style="width: 0%"></div>
                    </div>
                    <span id="exercise-counter">Exercise 1 of ${config.exercises.length}</span>
                </div>

                <div class="current-exercise" id="current-exercise">
                    <h4>${config.exercises[0].name}</h4>
                    <div class="exercise-details">
                        ${config.exercises[0].sets ? `<span>Sets: ${config.exercises[0].sets} × ${config.exercises[0].reps} reps</span>` : ''}
                        ${config.exercises[0].duration ? `<span>Duration: ${config.exercises[0].duration} seconds</span>` : ''}
                    </div>
                    <div class="exercise-timer">
                        <span id="exercise-timer-display">${config.exercises[0].duration || 'N/A'}</span>
                    </div>
                </div>

                <div class="exercise-list">
                    ${config.exercises.map((ex, index) => `
                        <div class="exercise-item ${index === 0 ? 'current' : ''}" data-index="${index}">
                            <span class="exercise-name">${ex.name}</span>
                            <span class="exercise-info">
                                ${ex.sets ? `${ex.sets}×${ex.reps}` : ''}
                                ${ex.duration ? `${ex.duration}s` : ''}
                            </span>
                        </div>
                    `).join('')}
                </div>

                <div class="workout-controls">
                    <button id="complete-exercise" class="primary-btn">✅ Complete Exercise</button>
                    <button id="skip-exercise" class="secondary-btn">⏭️ Skip</button>
                </div>

                <div class="workout-notes">
                    <h5>Workout Notes:</h5>
                    <textarea id="workout-notes" placeholder="How did you feel? Any achievements or challenges?" rows="3"></textarea>
                </div>
            </div>
        `;

        this.showExerciseModal(config.title, modalContent);

        // Setup workout controls
        this.setupWorkoutControls(config, currentExercise, timerInterval, currentTime);
    }

    setupWorkoutControls(config, currentExercise, timerInterval, currentTime) {
        let isPaused = false;
        let workoutStartTime = null;
        let exerciseStartTime = null;

        // Timer controls
        document.getElementById('start-workout-timer')?.addEventListener('click', () => {
            if (!workoutStartTime) workoutStartTime = Date.now();
            isPaused = false;
            this.startWorkoutTimer(currentTime, timerInterval);
        });

        document.getElementById('pause-workout-timer')?.addEventListener('click', () => {
            isPaused = true;
            clearInterval(timerInterval);
        });

        document.getElementById('reset-workout-timer')?.addEventListener('click', () => {
            clearInterval(timerInterval);
            currentTime = 0;
            workoutStartTime = null;
            document.getElementById('workout-timer-display').textContent = '00:00';
            document.getElementById('workout-progress').style.width = '0%';
        });

        // Exercise controls
        document.getElementById('complete-exercise')?.addEventListener('click', () => {
            this.completeExercise(config, currentExercise);
        });

        document.getElementById('skip-exercise')?.addEventListener('click', () => {
            this.nextExercise(config, currentExercise);
        });
    }

    startWorkoutTimer(currentTime, timerInterval) {
        timerInterval = setInterval(() => {
            currentTime++;
            const minutes = Math.floor(currentTime / 60);
            const seconds = currentTime % 60;
            document.getElementById('workout-timer-display').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    completeExercise(config, currentExercise) {
        // Mark exercise as complete
        const exerciseItem = document.querySelector(`.exercise-item[data-index="${currentExercise}"]`);
        if (exerciseItem) {
            exerciseItem.classList.add('completed');
            exerciseItem.classList.remove('current');
        }

        // Move to next exercise
        this.nextExercise(config, currentExercise);
    }

    nextExercise(config, currentExercise) {
        currentExercise++;
        
        if (currentExercise >= config.exercises.length) {
            // Workout complete
            this.completeWorkout(config);
        } else {
            // Update current exercise display
            const exercise = config.exercises[currentExercise];
            document.getElementById('current-exercise').innerHTML = `
                <h4>${exercise.name}</h4>
                <div class="exercise-details">
                    ${exercise.sets ? `<span>Sets: ${exercise.sets} × ${exercise.reps} reps</span>` : ''}
                    ${exercise.duration ? `<span>Duration: ${exercise.duration} seconds</span>` : ''}
                </div>
                <div class="exercise-timer">
                    <span id="exercise-timer-display">${exercise.duration || 'N/A'}</span>
                </div>
            `;

            // Update exercise list
            document.querySelectorAll('.exercise-item').forEach((item, index) => {
                item.classList.toggle('current', index === currentExercise);
            });

            // Update counter
            document.getElementById('exercise-counter').textContent = 
                `Exercise ${currentExercise + 1} of ${config.exercises.length}`;

            // Update progress
            const progress = ((currentExercise + 1) / config.exercises.length) * 100;
            document.getElementById('workout-progress').style.width = `${progress}%`;
        }
    }

    completeWorkout(config) {
        const notes = document.getElementById('workout-notes')?.value || '';
        const duration = document.getElementById('workout-timer-display').textContent;
        
        // Save workout completion
        this.saveActivityCompletion('gym-workout', {
            duration: duration,
            exercises: config.exercises.length,
            notes: notes,
            completedAt: new Date().toISOString()
        });

        this.showSuccessMessage('🏆 Workout completed! Great job!');
        this.closeAllModals();
    }

    showGuidedActivityModal(config) {
        let currentStep = 0;
        let timerInterval = null;
        let currentTime = 0;

        const modalContent = `
            <div class="guided-activity">
                <div class="activity-header">
                    <h3>${config.title}</h3>
                    <div class="activity-timer">
                        <span id="activity-timer-display">00:00</span>
                        <div class="timer-controls">
                            <button id="start-activity-timer" class="primary-btn">▶️ Start</button>
                            <button id="pause-activity-timer" class="secondary-btn">⏸️ Pause</button>
                            <button id="reset-activity-timer" class="secondary-btn">🔄 Reset</button>
                        </div>
                    </div>
                </div>

                <div class="step-progress">
                    <div class="progress-bar">
                        <div id="step-progress" class="progress-fill" style="width: 0%"></div>
                    </div>
                    <span id="step-counter">Step 1 of ${config.steps.length}</span>
                </div>

                <div class="current-step" id="current-step">
                    <h4>${config.steps[0]}</h4>
                    <div class="step-instructions">
                        <p>Take your time with this step. Focus on the present moment.</p>
                    </div>
                </div>

                <div class="step-list">
                    ${config.steps.map((step, index) => `
                        <div class="step-item ${index === 0 ? 'current' : ''}" data-index="${index}">
                            <span class="step-number">${index + 1}</span>
                            <span class="step-text">${step}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="activity-controls">
                    <button id="complete-step" class="primary-btn">✅ Complete Step</button>
                    <button id="skip-step" class="secondary-btn">⏭️ Skip</button>
                </div>

                <div class="activity-reflection">
                    <h5>Reflection:</h5>
                    <textarea id="activity-reflection" placeholder="How did this activity make you feel? What did you learn?" rows="3"></textarea>
                </div>
            </div>
        `;

        this.showExerciseModal(config.title, modalContent);
        this.setupGuidedActivityControls(config, currentStep, timerInterval, currentTime);
    }

    setupGuidedActivityControls(config, currentStep, timerInterval, currentTime) {
        let isPaused = false;

        // Timer controls
        document.getElementById('start-activity-timer')?.addEventListener('click', () => {
            isPaused = false;
            this.startActivityTimer(currentTime, timerInterval);
        });

        document.getElementById('pause-activity-timer')?.addEventListener('click', () => {
            isPaused = true;
            clearInterval(timerInterval);
        });

        document.getElementById('reset-activity-timer')?.addEventListener('click', () => {
            clearInterval(timerInterval);
            currentTime = 0;
            document.getElementById('activity-timer-display').textContent = '00:00';
            document.getElementById('step-progress').style.width = '0%';
        });

        // Step controls
        document.getElementById('complete-step')?.addEventListener('click', () => {
            this.completeStep(config, currentStep);
        });

        document.getElementById('skip-step')?.addEventListener('click', () => {
            this.nextStep(config, currentStep);
        });
    }

    startActivityTimer(currentTime, timerInterval) {
        timerInterval = setInterval(() => {
            currentTime++;
            const minutes = Math.floor(currentTime / 60);
            const seconds = currentTime % 60;
            document.getElementById('activity-timer-display').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    completeStep(config, currentStep) {
        const stepItem = document.querySelector(`.step-item[data-index="${currentStep}"]`);
        if (stepItem) {
            stepItem.classList.add('completed');
            stepItem.classList.remove('current');
        }

        this.nextStep(config, currentStep);
    }

    nextStep(config, currentStep) {
        currentStep++;
        
        if (currentStep >= config.steps.length) {
            this.completeActivity(config);
        } else {
            document.getElementById('current-step').innerHTML = `
                <h4>${config.steps[currentStep]}</h4>
                <div class="step-instructions">
                    <p>Take your time with this step. Focus on the present moment.</p>
                </div>
            `;

            document.querySelectorAll('.step-item').forEach((item, index) => {
                item.classList.toggle('current', index === currentStep);
            });

            document.getElementById('step-counter').textContent = 
                `Step ${currentStep + 1} of ${config.steps.length}`;

            const progress = ((currentStep + 1) / config.steps.length) * 100;
            document.getElementById('step-progress').style.width = `${progress}%`;
        }
    }

    completeActivity(config) {
        const reflection = document.getElementById('activity-reflection')?.value || '';
        const duration = document.getElementById('activity-timer-display').textContent;
        
        this.saveActivityCompletion(config.type || 'guided-activity', {
            duration: duration,
            steps: config.steps.length,
            reflection: reflection,
            completedAt: new Date().toISOString()
        });

        this.showSuccessMessage('🎉 Activity completed! Amazing work!');
        this.closeAllModals();
    }

    async saveActivityCompletion(activityType, details) {
        try {
            const activity = {
                type: activityType,
                completedAt: details.completedAt,
                duration: details.duration,
                details: details,
                timestamp: new Date().toISOString()
            };

            await storage.saveActivity(activity);
            await this.loadActivities(); // Refresh the activities list
        } catch (error) {
            console.error('Error saving activity completion:', error);
            this.showErrorMessage('Failed to save activity completion');
        }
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
            
            // Display daily motivational quote
            this.displayDailyQuote();
        } catch (error) {
            console.error('Error loading mood data:', error);
        }
    }

    displayDailyQuote() {
        const quoteElement = document.getElementById('daily-quote');
        if (quoteElement) {
            const randomQuote = this.motivationalQuotes[Math.floor(Math.random() * this.motivationalQuotes.length)];
            quoteElement.innerHTML = `<p>🌟 <em>${randomQuote}</em></p>`;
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
                    <p>🏆 No victories yet. Add your first win today!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = memories.map(memory => `
            <div class="memory-card">
                <div class="memory-title">🏆 ${this.escapeHtml(memory.title)}</div>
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
            "🔥 I am capable of amazing things!",
            "💪 I am stronger than my challenges!",
            "🚀 I am worthy of success and happiness!",
            "⭐ I choose to focus on what I can control!",
            "🌟 Every day I'm getting better and stronger!",
            "💎 I am exactly where I need to be right now!",
            "🎯 I trust the timing of my life!",
            "🌱 I am proud of the progress I'm making!",
            "⚡ I have everything I need within me to succeed!"
        ];

        const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
        
        this.showExerciseModal('🔥 Daily Fire', `
            <div class="affirmation-display">
                <div class="affirmation-text">"${randomAffirmation}"</div>
                <button class="primary-btn" onclick="ui.showAffirmations()">🔥 Get More Fire</button>
                <div class="affirmation-actions">
                    <button class="secondary-btn" onclick="ui.shareAffirmation('${randomAffirmation}')">📤 Share</button>
                    <button class="secondary-btn" onclick="ui.saveAffirmation('${randomAffirmation}')">💾 Save</button>
                </div>
            </div>
        `);
    }

    shareAffirmation(affirmation) {
        if (navigator.share) {
            navigator.share({
                title: 'Daily Fire',
                text: affirmation
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(affirmation);
            this.showSuccessMessage('Affirmation copied to clipboard!');
        }
    }

    async saveAffirmation(affirmation) {
        try {
            await storage.saveMemory({
                title: 'Daily Affirmation',
                content: affirmation,
                tags: ['joy', 'growth', 'motivation']
            });
            this.showSuccessMessage('Affirmation saved to your Victory Wall!');
        } catch (error) {
            console.error('Error saving affirmation:', error);
            this.showErrorMessage('Failed to save affirmation');
        }
    }

    saveWelcomeData() {
        const userName = document.getElementById('user-name').value.trim();
        const userGoal = document.getElementById('user-goal').value;
        const dailyTime = document.getElementById('daily-time').value;
        const motivationStyle = document.getElementById('motivation-style').value;

        if (!userName || !userGoal || !dailyTime || !motivationStyle) {
            this.showErrorMessage('Please fill in all fields to personalize your experience');
            return;
        }

        // Save user preferences
        const userData = {
            name: userName,
            goal: userGoal,
            dailyTime: dailyTime,
            motivationStyle: motivationStyle,
            completed: true
        };

        storage.updateSetting('user_preferences', JSON.stringify(userData));
        
        this.showSuccessMessage(`Welcome ${userName}! 🚀 Your journey begins now!`);
        this.closeAllModals();
        
        // Show personalized recommendations based on user input
        this.showPersonalizedRecommendations(userData);
    }

    showPersonalizedRecommendations(userData) {
        const recommendations = this.getRecommendations(userData);
        
        // Show a toast with personalized recommendations
        const recommendationText = `🎯 Based on your goals, we recommend: ${recommendations.join(', ')}`;
        this.showToast(recommendationText, 'info', 8000);
    }

    getRecommendations(userData) {
        const { goal, dailyTime, motivationStyle } = userData;
        let recommendations = [];

        // Goal-based recommendations
        switch (goal) {
            case 'career':
                recommendations = ['📚 Skill building', '🤝 Networking', '📊 Progress tracking'];
                break;
            case 'health':
                recommendations = ['💪 Daily workouts', '🥗 Healthy meals', '😴 Sleep tracking'];
                break;
            case 'relationships':
                recommendations = ['📞 Regular check-ins', '💌 Quality time', '🤝 Active listening'];
                break;
            case 'mindfulness':
                recommendations = ['🧘 Daily meditation', '📝 Journaling', '🌅 Morning routine'];
                break;
            case 'learning':
                recommendations = ['📚 Daily reading', '🎯 Skill practice', '💡 Knowledge sharing'];
                break;
            case 'creativity':
                recommendations = ['🎨 Creative projects', '💭 Idea journaling', '🌟 Inspiration gathering'];
                break;
        }

        // Time-based adjustments
        if (dailyTime === '5') {
            recommendations = recommendations.map(r => r.replace(/📚|💪|📞|🧘|🎨/, '⚡ Quick'));
        } else if (dailyTime === '60') {
            recommendations = recommendations.map(r => r.replace(/📚|💪|📞|🧘|🎨/, '🏆 Deep'));
        }

        return recommendations;
    }

    async sendEncouragement() {
        const encouragementText = document.getElementById('encouragement-text').value.trim();
        
        if (!encouragementText) {
            this.showErrorMessage('Please write an encouraging message');
            return;
        }

        try {
            // Save encouragement as a memory
            await storage.saveMemory({
                title: 'Encouragement Received',
                content: encouragementText,
                tags: ['connection', 'support', 'gratitude']
            });

            // In a real app, this would send a notification to the friend
            this.showSuccessMessage('💌 Encouragement sent successfully!');
            document.getElementById('encouragement-text').value = '';
            
        } catch (error) {
            console.error('Error sending encouragement:', error);
            this.showErrorMessage('Failed to send encouragement');
        }
    }

    showExerciseModal(title, content) {
        // First, close any existing exercise modals to prevent overlapping
        this.closeAllModals();
        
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
        overlay.innerHTML = ''; // Clear any existing modals
        overlay.insertAdjacentHTML('beforeend', modalHtml);
        
        // Setup close handlers
        const modal = document.getElementById('exercise-modal');
        modal.querySelector('.close-modal').addEventListener('click', () => {
            this.closeAllModals();
        });
        
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.closeAllModals();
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
