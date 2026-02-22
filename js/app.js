// Main App Logic - Coordinates all modules and handles app lifecycle
class LonelinessCompanionApp {
    constructor() {
        this.isInitialized = false;
        this.deferredPrompt = null;
        this.isOnline = navigator.onLine;
        this.init();
    }

    async init() {
        try {
            console.log('Initializing Loneliness Companion App...');
            
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }

            // Initialize app components
            await this.initializeApp();
            
            // Setup PWA features
            this.setupPWA();
            
            // Setup service worker
            await this.setupServiceWorker();
            
            // Setup online/offline detection
            this.setupConnectivityDetection();
            
            // Setup error handling
            this.setupErrorHandling();
            
            // Mark as initialized
            this.isInitialized = true;
            
            console.log('App initialized successfully');
            
            // Show welcome message for first-time users
            await this.showWelcomeIfNeeded();
            
        } catch (error) {
            console.error('App initialization failed:', error);
            this.handleCriticalError(error);
        }
    }

    async initializeApp() {
        // Wait for storage to be ready
        if (typeof storage !== 'undefined') {
            await new Promise(resolve => {
                const checkStorage = () => {
                    if (storage.db) {
                        resolve();
                    } else {
                        setTimeout(checkStorage, 100);
                    }
                };
                checkStorage();
            });
        }

        // Load initial data
        await this.loadInitialData();
        
        // Setup periodic data refresh
        this.setupPeriodicRefresh();
    }

    async loadInitialData() {
        try {
            // Load dashboard data
            if (typeof ui !== 'undefined') {
                await ui.loadDashboard();
            }
            
            // Check for any pending actions
            await this.checkPendingActions();
            
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    setupPWA() {
        // Handle PWA install prompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallBanner();
        });

        // Handle PWA install success
        window.addEventListener('appinstalled', () => {
            console.log('PWA installed successfully');
            this.hideInstallBanner();
            ui.showSuccessMessage('App installed successfully!');
        });

        // Handle PWA install dismissed
        window.addEventListener('appinstalldismissed', () => {
            console.log('PWA install dismissed');
            this.hideInstallBanner();
        });

        // Check if app is running in standalone mode
        if (window.matchMedia('(display-mode: standalone)').matches) {
            console.log('App running in standalone mode');
            document.body.classList.add('standalone-mode');
        }
    }

    showInstallBanner() {
        const banner = document.getElementById('install-banner');
        if (banner && !localStorage.getItem('install-banner-dismissed')) {
            banner.classList.remove('hidden');
        }
    }

    hideInstallBanner() {
        const banner = document.getElementById('install-banner');
        if (banner) {
            banner.classList.add('hidden');
            localStorage.setItem('install-banner-dismissed', 'true');
        }
    }

    async setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered:', registration);
                
                // Handle service worker updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    console.log('New service worker found');
                    
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New worker is ready, show update notification
                            this.showUpdateNotification();
                        }
                    });
                });
                
                // Handle service worker messages
                navigator.serviceWorker.addEventListener('message', (event) => {
                    this.handleServiceWorkerMessage(event);
                });
                
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }

    setupConnectivityDetection() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('App is online');
            this.updateConnectivityStatus();
            this.syncOfflineData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('App is offline');
            this.updateConnectivityStatus();
        });

        // Initial status
        this.updateConnectivityStatus();
    }

    updateConnectivityStatus() {
        const statusIndicator = document.getElementById('connectivity-status');
        if (statusIndicator) {
            statusIndicator.textContent = this.isOnline ? '🟢 Online' : '🔴 Offline';
            statusIndicator.className = this.isOnline ? 'online' : 'offline';
        }
    }

    async syncOfflineData() {
        try {
            // Sync any offline data when coming back online
            console.log('Syncing offline data...');
            
            // This would sync with a server in a real app
            // For now, we'll just trigger a data refresh
            if (typeof ui !== 'undefined') {
                await ui.loadDashboard();
            }
            
        } catch (error) {
            console.error('Error syncing offline data:', error);
        }
    }

    setupErrorHandling() {
        // Global error handler
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
            this.handleError(event.error);
        });

        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.handleError(event.reason);
        });
    }

    handleError(error) {
        // Log error for debugging
        console.error('App error:', error);
        
        // Show user-friendly error message
        if (typeof ui !== 'undefined') {
            ui.showErrorMessage('Something went wrong. Please try again.');
        }
        
        // In development, show more details
        if (process.env.NODE_ENV === 'development') {
            console.error('Error details:', error);
        }
    }

    handleCriticalError(error) {
        console.error('Critical error:', error);
        
        // Show critical error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'critical-error';
        errorDiv.innerHTML = `
            <h2>App Error</h2>
            <p>Sorry, something went wrong while loading the app.</p>
            <p>Please refresh the page to try again.</p>
            <button onclick="location.reload()">Refresh</button>
        `;
        
        document.body.innerHTML = '';
        document.body.appendChild(errorDiv);
    }

    setupPeriodicRefresh() {
        // Refresh dashboard data every 5 minutes
        setInterval(async () => {
            if (this.isOnline && document.visibilityState === 'visible') {
                try {
                    if (typeof ui !== 'undefined') {
                        await ui.loadDashboard();
                    }
                } catch (error) {
                    console.error('Error during periodic refresh:', error);
                }
            }
        }, 5 * 60 * 1000);

        // Refresh when page becomes visible
        document.addEventListener('visibilitychange', async () => {
            if (!document.hidden && typeof ui !== 'undefined') {
                await ui.loadDashboard();
            }
        });
    }

    async checkPendingActions() {
        try {
            // Check for any pending notifications
            if (typeof notifications !== 'undefined') {
                // Send any pending notifications
                await this.checkPendingNotifications();
            }
            
            // Check for any reminders
            await this.checkReminders();
            
        } catch (error) {
            console.error('Error checking pending actions:', error);
        }
    }

    async checkPendingNotifications() {
        // This would check for any notifications that should have been sent while offline
        // For now, we'll just ensure the notification system is working
        console.log('Checking pending notifications...');
    }

    async checkReminders() {
        try {
            const settings = await storage.getAllSettings();
            const lastReminder = settings.last_reminder;
            const now = new Date();
            
            // Check if we should send a reminder
            if (lastReminder) {
                const lastReminderDate = new Date(lastReminder);
                const hoursSinceLastReminder = (now - lastReminderDate) / (1000 * 60 * 60);
                const reminderFrequency = parseInt(settings.reminder_frequency) || 12;
                
                if (hoursSinceLastReminder >= reminderFrequency) {
                    // Send reminder
                    if (typeof notifications !== 'undefined' && notifications.settings.enabled) {
                        await notifications.sendScheduledNotification();
                        await storage.updateSetting('last_reminder', now.toISOString());
                    }
                }
            }
        } catch (error) {
            console.error('Error checking reminders:', error);
        }
    }

    handleServiceWorkerMessage(event) {
        const { type, data } = event.data;
        
        switch (type) {
            case 'NOTIFICATION_CLICK':
                if (typeof notifications !== 'undefined') {
                    notifications.handleNotificationClick(data);
                }
                break;
                
            case 'SYNC_COMPLETE':
                console.log('Background sync completed');
                break;
                
            case 'CACHE_UPDATED':
                console.log('Cache updated');
                break;
                
            default:
                console.log('Unknown message type:', type);
        }
    }

    showUpdateNotification() {
        const updateDiv = document.createElement('div');
        updateDiv.className = 'update-notification';
        updateDiv.innerHTML = `
            <div class="update-content">
                <span>🔄 A new version of the app is available!</span>
                <button onclick="app.updateApp()">Update Now</button>
                <button onclick="this.parentElement.parentElement.remove()">Later</button>
            </div>
        `;
        
        document.body.appendChild(updateDiv);
        
        // Auto-hide after 10 seconds
        setTimeout(() => {
            if (updateDiv.parentElement) {
                updateDiv.remove();
            }
        }, 10000);
    }

    async updateApp() {
        try {
            // Remove update notification
            const updateNotification = document.querySelector('.update-notification');
            if (updateNotification) {
                updateNotification.remove();
            }
            
            // Show loading message
            if (typeof ui !== 'undefined') {
                ui.showSuccessMessage('Updating app...');
            }
            
            // Reload the page to get the new version
            window.location.reload();
            
        } catch (error) {
            console.error('Error updating app:', error);
            if (typeof ui !== 'undefined') {
                ui.showErrorMessage('Failed to update app');
            }
        }
    }

    async showWelcomeIfNeeded() {
        try {
            const settings = await storage.getAllSettings();
            const userPrefs = settings.user_preferences ? JSON.parse(settings.user_preferences) : null;
            const firstVisit = settings.first_visit;
            
            if (firstVisit && !userPrefs) {
                this.showWelcomeMessage();
            } else if (userPrefs) {
                // Show personalized welcome back
                const userName = userPrefs.name;
                if (userName) {
                    this.showPersonalizedWelcome(userName);
                }
            }
            
            // Show encouragement after 7 days
            if (firstVisit) {
                const visitDate = new Date(firstVisit);
                const today = new Date();
                const daysSinceFirstVisit = Math.floor((today - visitDate) / (1000 * 60 * 60 * 24));
                
                // Show welcome message on first day
                if (daysSinceFirstVisit === 0) {
                    this.showWelcomeMessage();
                }
                // Show encouragement after 7 days
                else if (daysSinceFirstVisit === 7) {
                    this.showWeekEncouragement();
                }
                // Show milestone after 30 days
                else if (daysSinceFirstVisit === 30) {
                    this.showMonthMilestone();
                }
            }
        } catch (error) {
            console.error('Error checking welcome message:', error);
        }
    }

    showWelcomeMessage() {
        const welcomeDiv = document.createElement('div');
        welcomeDiv.className = 'welcome-modal';
        welcomeDiv.innerHTML = `
            <div class="welcome-content">
                <h2>🚀 Welcome to Thrive Daily!</h2>
                <p>This is your personal growth companion - designed to help you build amazing habits and live your best life!</p>
                <div class="welcome-features">
                    <h3>Getting Started:</h3>
                    <ul>
                        <li>📊 Track your daily mood and progress</li>
                        <li>⚡ Complete power-ups to build streaks</li>
                        <li>🏆 Save your victories and wins</li>
                        <li>🔔 Receive motivating reminders</li>
                        <li>💪 Access support when needed</li>
                    </ul>
                </div>
                <p>All your data is stored privately and locally on your device.</p>
                <button class="primary-btn" onclick="app.closeWelcomeModal()">Let's Get Started! 🚀</button>
            </div>
        `;
        
        document.body.appendChild(welcomeDiv);
    }

    showPersonalizedWelcome(userName) {
        const welcomeDiv = document.createElement('div');
        welcomeDiv.className = 'welcome-modal';
        welcomeDiv.innerHTML = `
            <div class="welcome-content">
                <h2>👋 Welcome back, ${userName}!</h2>
                <p>Ready to continue your amazing journey today?</p>
                <div class="daily-motivation">
                    <h3>🔥 Today's Fire</h3>
                    <p>${this.getDailyMotivation()}</p>
                </div>
                <button class="primary-btn" onclick="app.closeWelcomeModal()">Let's Go! 💪</button>
            </div>
        `;
        
        document.body.appendChild(welcomeDiv);
    }

    getDailyMotivation() {
        const motivations = [
            "Today is your opportunity to build your tomorrow!",
            "Your future is created by what you do today, not tomorrow!",
            "Small steps daily lead to big changes yearly!",
            "You're exactly where you need to be to start!",
            "Progress, not perfection, is the goal today!",
            "Your consistency is your superpower!",
            "Every expert was once a beginner. Keep going!",
            "Trust the process and enjoy the journey!"
        ];
        return motivations[Math.floor(Math.random() * motivations.length)];
    }

    closeWelcomeModal() {
        const welcomeModal = document.querySelector('.welcome-modal');
        if (welcomeModal) {
            welcomeModal.remove();
        }
    }

    // Public API methods
    async refreshData() {
        try {
            if (typeof ui !== 'undefined') {
                await ui.loadDashboard();
                await ui.loadActivities();
                await ui.loadMood();
                await ui.loadMemories();
            }
        } catch (error) {
            console.error('Error refreshing data:', error);
        }
    }

    async exportAllData() {
        try {
            if (typeof ui !== 'undefined') {
                await ui.exportData();
            }
        } catch (error) {
            console.error('Error exporting data:', error);
        }
    }

    async clearAllData() {
        try {
            if (typeof ui !== 'undefined') {
                await ui.clearData();
            }
        } catch (error) {
            console.error('Error clearing data:', error);
        }
    }

    getAppInfo() {
        return {
            name: 'Loneliness Companion',
            version: '1.0.0',
            isOnline: this.isOnline,
            isInitialized: this.isInitialized,
            isStandalone: window.matchMedia('(display-mode: standalone)').matches,
            userAgent: navigator.userAgent,
            platform: navigator.platform
        };
    }

    // Performance monitoring
    logPerformance() {
        if ('performance' in window) {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('Page Load Performance:', {
                domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
                totalTime: perfData.loadEventEnd - perfData.fetchStart
            });
        }
    }
}

// Initialize the app when DOM is ready
let app;

document.addEventListener('DOMContentLoaded', async () => {
    app = new LonelinessCompanionApp();
    
    // Log performance after page load
    window.addEventListener('load', () => {
        setTimeout(() => {
            app.logPerformance();
        }, 1000);
    });
});

// Make app available globally
window.app = app;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LonelinessCompanionApp;
}
