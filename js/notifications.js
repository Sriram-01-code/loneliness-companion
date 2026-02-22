// Notification System - Handles push notifications and browser notifications
class NotificationManager {
    constructor() {
        this.permission = 'default';
        this.subscription = null;
        this.settings = {
            enabled: true,
            frequency: 12, // hours
            quietStart: '22:00',
            quietEnd: '08:00',
            level: 'normal'
        };
        this.init();
    }

    async init() {
        try {
            // Load settings from storage
            await this.loadSettings();
            
            // Check notification permission
            this.permission = Notification.permission;
            
            // Request permission if not granted
            if (this.permission === 'default') {
                await this.requestPermission();
            }
            
            // Initialize service worker for push notifications
            if ('serviceWorker' in navigator) {
                await this.initServiceWorker();
            }
            
            // Schedule periodic notifications
            this.scheduleNotifications();
            
            console.log('Notification system initialized');
        } catch (error) {
            console.error('Error initializing notification system:', error);
        }
    }

    async loadSettings() {
        try {
            const settings = await storage.getAllSettings();
            this.settings = {
                enabled: settings.notifications_enabled !== false,
                frequency: parseInt(settings.reminder_frequency) || 12,
                quietStart: settings.quiet_start || '22:00',
                quietEnd: settings.quiet_end || '08:00',
                level: settings.notification_level || 'normal'
            };
        } catch (error) {
            console.error('Error loading notification settings:', error);
        }
    }

    async requestPermission() {
        try {
            if ('Notification' in window) {
                this.permission = await Notification.requestPermission();
                return this.permission === 'granted';
            }
            return false;
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return false;
        }
    }

    async initServiceWorker() {
        try {
            const registration = await navigator.serviceWorker.ready;
            
            // Check for existing subscription
            this.subscription = await registration.pushManager.getSubscription();
            
            // Subscribe to push notifications if not already subscribed
            if (!this.subscription && this.settings.enabled) {
                await this.subscribeToPush();
            }
        } catch (error) {
            console.error('Error initializing service worker:', error);
        }
    }

    async subscribeToPush() {
        try {
            const registration = await navigator.serviceWorker.ready;
            
            // In a real implementation, you would have VAPID keys here
            // For this demo, we'll use a simple subscription
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: this.urlBase64ToUint8Array(
                    'BMxzFTmF3i9j9A5DhxGJ5g0N7v3Z7q8r9w2y1x6c3v5b8n1m4k7j2h5g8f3d6s9'
                )
            });
            
            this.subscription = subscription;
            console.log('Push subscription created:', subscription);
            
            // In a real app, you would send this subscription to your server
            // For this demo, we'll store it locally
            await storage.updateSetting('push_subscription', JSON.stringify(subscription));
            
        } catch (error) {
            console.error('Error subscribing to push notifications:', error);
        }
    }

    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');
        
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    scheduleNotifications() {
        // Clear existing schedule
        if (this.notificationInterval) {
            clearInterval(this.notificationInterval);
        }
        
        if (!this.settings.enabled) {
            return;
        }
        
        // Schedule notifications based on frequency
        const intervalMs = this.settings.frequency * 60 * 60 * 1000;
        
        this.notificationInterval = setInterval(async () => {
            if (await this.isQuietHours()) {
                console.log('Quiet hours - skipping notification');
                return;
            }
            
            await this.sendScheduledNotification();
        }, intervalMs);
        
        // Send initial notification after a short delay
        setTimeout(async () => {
            if (await this.isQuietHours()) {
                return;
            }
            await this.sendScheduledNotification();
        }, 5000);
    }

    async isQuietHours() {
        try {
            const now = new Date();
            const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                              now.getMinutes().toString().padStart(2, '0');
            
            const quietStart = this.settings.quietStart;
            const quietEnd = this.settings.quietEnd;
            
            // Handle overnight quiet hours (e.g., 22:00 to 08:00)
            if (quietStart > quietEnd) {
                return currentTime >= quietStart || currentTime <= quietEnd;
            } else {
                return currentTime >= quietStart && currentTime <= quietEnd;
            }
        } catch (error) {
            console.error('Error checking quiet hours:', error);
            return false;
        }
    }

    async sendScheduledNotification() {
        try {
            const messages = this.getNotificationMessages();
            const message = messages[Math.floor(Math.random() * messages.length)];
            
            await this.showNotification(message.title, message.body, message.actions);
        } catch (error) {
            console.error('Error sending scheduled notification:', error);
        }
    }

    getNotificationMessages() {
        const gentleMessages = [
            {
                title: '🌟 Gentle Reminder',
                body: 'How are you feeling today? Take a moment to check in with yourself.',
                actions: [
                    { action: 'log_mood', title: 'Log Mood' },
                    { action: 'dismiss', title: 'Later' }
                ]
            },
            {
                title: '🌸 Time for Self-Care',
                body: 'You deserve a moment of peace. Consider a quick mindfulness exercise.',
                actions: [
                    { action: 'mindfulness', title: 'Start Exercise' },
                    { action: 'dismiss', title: 'Not Now' }
                ]
            }
        ];

        const normalMessages = [
            {
                title: '🤝 Daily Check-in',
                body: 'It\'s time to log your mood and activities. Your consistency matters!',
                actions: [
                    { action: 'open_app', title: 'Open App' },
                    { action: 'log_mood', title: 'Log Mood' }
                ]
            },
            {
                title: '🎯 Stay on Track',
                body: 'You\'re doing great! Keep building those positive habits.',
                actions: [
                    { action: 'activities', title: 'View Activities' },
                    { action: 'dismiss', title: 'Later' }
                ]
            }
        ];

        const urgentMessages = [
            {
                title: '⚠️ Important Reminder',
                body: 'You haven\'t checked in today. Your mental health matters!',
                actions: [
                    { action: 'open_app', title: 'Check In Now' },
                    { action: 'emergency', title: 'Need Help?' }
                ]
            }
        ];

        switch (this.settings.level) {
            case 'gentle':
                return gentleMessages;
            case 'urgent':
                return urgentMessages;
            default:
                return normalMessages;
        }
    }

    async showNotification(title, body, actions = []) {
        try {
            if (this.permission !== 'granted') {
                console.log('Notification permission not granted');
                return false;
            }

            const options = {
                body: body,
                icon: '/icons/icon-192x192.png',
                badge: '/icons/badge-72x72.png',
                vibrate: [200, 100, 200],
                tag: 'loneliness-companion',
                renotify: true,
                requireInteraction: false,
                actions: actions,
                data: {
                    url: '/',
                    timestamp: Date.now()
                }
            };

            // Use service worker if available
            if ('serviceWorker' in navigator) {
                const registration = await navigator.serviceWorker.ready;
                await registration.showNotification(title, options);
            } else {
                // Fallback to browser notification
                const notification = new Notification(title, options);
                
                // Handle notification clicks
                notification.onclick = (event) => {
                    event.preventDefault();
                    window.focus();
                    notification.close();
                };
            }

            return true;
        } catch (error) {
            console.error('Error showing notification:', error);
            return false;
        }
    }

    async sendMoodReminder() {
        try {
            const message = {
                title: '💭 Mood Check-in',
                body: 'How are you feeling right now? Take a moment to log your mood.',
                actions: [
                    { action: 'log_mood', title: 'Log Mood' },
                    { action: 'dismiss', title: 'Later' }
                ]
            };
            
            return await this.showNotification(message.title, message.body, message.actions);
        } catch (error) {
            console.error('Error sending mood reminder:', error);
            return false;
        }
    }

    async sendActivityReminder(activityName) {
        try {
            const message = {
                title: '🎯 Activity Reminder',
                body: `Time for ${activityName}! You can do this.`,
                actions: [
                    { action: 'complete_activity', title: 'Mark Complete' },
                    { action: 'dismiss', title: 'Later' }
                ]
            };
            
            return await this.showNotification(message.title, message.body, message.actions);
        } catch (error) {
            console.error('Error sending activity reminder:', error);
            return false;
        }
    }

    async sendStreakCelebration(streakDays) {
        try {
            const message = {
                title: `🎉 ${streakDays} Day Streak!`,
                body: `Amazing! You've maintained your streak for ${streakDays} days. Keep it up!`,
                actions: [
                    { action: 'celebrate', title: 'View Progress' },
                    { action: 'share', title: 'Share' }
                ]
            };
            
            return await this.showNotification(message.title, message.body, message.actions);
        } catch (error) {
            console.error('Error sending streak celebration:', error);
            return false;
        }
    }

    async sendEncouragement() {
        try {
            const encouragements = [
                {
                    title: '💪 You\'ve Got This',
                    body: 'Every small step counts. You\'re doing better than you think.',
                    actions: [{ action: 'open_app', title: 'Open App' }]
                },
                {
                    title: '🌟 Keep Going',
                    body: 'Your consistency is building something beautiful. Don\'t give up.',
                    actions: [{ action: 'open_app', title: 'Continue' }]
                },
                {
                    title: '🌈 Progress Happens',
                    body: 'One day at a time. You\'re making progress, even when it doesn\'t feel like it.',
                    actions: [{ action: 'memories', title: 'View Memories' }]
                }
            ];
            
            const message = encouragements[Math.floor(Math.random() * encouragements.length)];
            return await this.showNotification(message.title, message.body, message.actions);
        } catch (error) {
            console.error('Error sending encouragement:', error);
            return false;
        }
    }

    async updateSettings(newSettings) {
        try {
            this.settings = { ...this.settings, ...newSettings };
            
            // Update storage
            await storage.updateSetting('notifications_enabled', this.settings.enabled);
            await storage.updateSetting('reminder_frequency', this.settings.frequency.toString());
            await storage.updateSetting('quiet_start', this.settings.quietStart);
            await storage.updateSetting('quiet_end', this.settings.quietEnd);
            await storage.updateSetting('notification_level', this.settings.level);
            
            // Reschedule notifications with new settings
            this.scheduleNotifications();
            
            return { success: true };
        } catch (error) {
            console.error('Error updating notification settings:', error);
            return { success: false, error: error.message };
        }
    }

    async testNotification() {
        try {
            const message = {
                title: '🔔 Test Notification',
                body: 'This is a test notification from Loneliness Companion.',
                actions: [
                    { action: 'test_success', title: 'Working!' },
                    { action: 'dismiss', title: 'Dismiss' }
                ]
            };
            
            return await this.showNotification(message.title, message.body, message.actions);
        } catch (error) {
            console.error('Error sending test notification:', error);
            return false;
        }
    }

    async enableNotifications() {
        try {
            if (this.permission === 'default') {
                const granted = await this.requestPermission();
                if (!granted) {
                    return { success: false, error: 'Permission denied' };
                }
            }
            
            this.settings.enabled = true;
            await this.updateSettings({ enabled: true });
            
            // Subscribe to push notifications
            if (!this.subscription) {
                await this.subscribeToPush();
            }
            
            return { success: true };
        } catch (error) {
            console.error('Error enabling notifications:', error);
            return { success: false, error: error.message };
        }
    }

    async disableNotifications() {
        try {
            this.settings.enabled = false;
            await this.updateSettings({ enabled: false });
            
            // Clear notification interval
            if (this.notificationInterval) {
                clearInterval(this.notificationInterval);
                this.notificationInterval = null;
            }
            
            // Unsubscribe from push notifications
            if (this.subscription) {
                await this.subscription.unsubscribe();
                this.subscription = null;
                await storage.updateSetting('push_subscription', null);
            }
            
            return { success: true };
        } catch (error) {
            console.error('Error disabling notifications:', error);
            return { success: false, error: error.message };
        }
    }

    getNotificationStatus() {
        return {
            permission: this.permission,
            enabled: this.settings.enabled,
            subscribed: !!this.subscription,
            settings: this.settings
        };
    }

    // Handle notification clicks from service worker
    async handleNotificationClick(event) {
        try {
            const action = event.action;
            const notification = event.notification;
            
            notification.close();
            
            // Focus or open the app
            if (clients.openWindow) {
                await clients.openWindow('/');
            }
            
            // Handle specific actions
            switch (action) {
                case 'log_mood':
                    // Navigate to mood tab
                    setTimeout(() => {
                        if (typeof ui !== 'undefined') {
                            ui.switchTab('mood');
                        }
                    }, 500);
                    break;
                    
                case 'activities':
                    setTimeout(() => {
                        if (typeof ui !== 'undefined') {
                            ui.switchTab('activities');
                        }
                    }, 500);
                    break;
                    
                case 'memories':
                    setTimeout(() => {
                        if (typeof ui !== 'undefined') {
                            ui.switchTab('memories');
                        }
                    }, 500);
                    break;
                    
                case 'emergency':
                    setTimeout(() => {
                        if (typeof ui !== 'undefined') {
                            ui.switchTab('support');
                        }
                    }, 500);
                    break;
                    
                case 'celebrate':
                    setTimeout(() => {
                        if (typeof ui !== 'undefined') {
                            ui.switchTab('dashboard');
                        }
                    }, 500);
                    break;
                    
                default:
                    // Just open the app
                    break;
            }
        } catch (error) {
            console.error('Error handling notification click:', error);
        }
    }
}

// Initialize notification manager
const notifications = new NotificationManager();

// Handle service worker message events
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'NOTIFICATION_CLICK') {
            notifications.handleNotificationClick(event.data);
        }
    });
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationManager;
}
