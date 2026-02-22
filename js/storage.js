// Storage Module - Handles all IndexedDB operations using Dexie
class StorageManager {
    constructor() {
        this.db = null;
        this.init();
    }

    async init() {
        try {
            // Initialize Dexie database
            this.db = new Dexie('LonelinessCompanionDB');
            
            // Define schema
            this.db.version(1).stores({
                moods: '++id, date, mood, note, timestamp',
                activities: '++id, name, category, description, completed, date, timestamp',
                memories: '++id, title, content, tags, date, timestamp',
                settings: '++id, key, value, timestamp',
                streaks: '++id, type, startDate, currentStreak, lastActivityDate'
            });

            // Create default settings if they don't exist
            await this.createDefaultSettings();
            
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Database initialization failed:', error);
        }
    }

    async createDefaultSettings() {
        const defaultSettings = [
            { key: 'notifications_enabled', value: true },
            { key: 'reminder_frequency', value: '12' },
            { key: 'quiet_start', value: '22:00' },
            { key: 'quiet_end', value: '08:00' },
            { key: 'notification_level', value: 'normal' },
            { key: 'first_visit', value: new Date().toISOString() },
            { key: 'last_backup', value: null }
        ];

        for (const setting of defaultSettings) {
            const existing = await this.db.settings.where('key').equals(setting.key).first();
            if (!existing) {
                await this.db.settings.add({
                    ...setting,
                    timestamp: new Date().toISOString()
                });
            }
        }
    }

    // Mood operations
    async saveMood(moodData) {
        try {
            const moodEntry = {
                mood: moodData.mood,
                note: moodData.note || '',
                date: new Date().toDateString(),
                timestamp: new Date().toISOString()
            };
            
            const id = await this.db.moods.add(moodEntry);
            
            // Update streak
            await this.updateStreak('mood');
            
            return { success: true, id };
        } catch (error) {
            console.error('Error saving mood:', error);
            return { success: false, error: error.message };
        }
    }

    async getMoods(limit = 30) {
        try {
            return await this.db.moods.orderBy('timestamp').reverse().limit(limit).toArray();
        } catch (error) {
            console.error('Error getting moods:', error);
            return [];
        }
    }

    async getMoodsByDateRange(startDate, endDate) {
        try {
            return await this.db.moods
                .where('timestamp')
                .between(startDate, endDate)
                .toArray();
        } catch (error) {
            console.error('Error getting moods by date range:', error);
            return [];
        }
    }

    async getTodayMood() {
        try {
            const today = new Date().toDateString();
            return await this.db.moods.where('date').equals(today).first();
        } catch (error) {
            console.error('Error getting today mood:', error);
            return null;
        }
    }

    // Activity operations
    async saveActivity(activityData) {
        try {
            const activityEntry = {
                name: activityData.name,
                category: activityData.category,
                description: activityData.description || '',
                completed: activityData.completed || true,
                date: new Date().toDateString(),
                timestamp: new Date().toISOString()
            };
            
            const id = await this.db.activities.add(activityEntry);
            
            // Update streak
            if (activityEntry.completed) {
                await this.updateStreak('activity');
            }
            
            return { success: true, id };
        } catch (error) {
            console.error('Error saving activity:', error);
            return { success: false, error: error.message };
        }
    }

    async getActivities(limit = 50) {
        try {
            return await this.db.activities.orderBy('timestamp').reverse().limit(limit).toArray();
        } catch (error) {
            console.error('Error getting activities:', error);
            return [];
        }
    }

    async getTodayActivities() {
        try {
            const today = new Date().toDateString();
            return await this.db.activities.where('date').equals(today).toArray();
        } catch (error) {
            console.error('Error getting today activities:', error);
            return [];
        }
    }

    async getActivitiesByCategory(category, limit = 20) {
        try {
            return await this.db.activities
                .where('category')
                .equals(category)
                .reverse()
                .limit(limit)
                .toArray();
        } catch (error) {
            console.error('Error getting activities by category:', error);
            return [];
        }
    }

    // Memory operations
    async saveMemory(memoryData) {
        try {
            const memoryEntry = {
                title: memoryData.title,
                content: memoryData.content,
                tags: memoryData.tags || [],
                date: new Date().toDateString(),
                timestamp: new Date().toISOString()
            };
            
            const id = await this.db.memories.add(memoryEntry);
            return { success: true, id };
        } catch (error) {
            console.error('Error saving memory:', error);
            return { success: false, error: error.message };
        }
    }

    async getMemories(limit = 20) {
        try {
            return await this.db.memories.orderBy('timestamp').reverse().limit(limit).toArray();
        } catch (error) {
            console.error('Error getting memories:', error);
            return [];
        }
    }

    async getMemoriesByTag(tag, limit = 10) {
        try {
            return await this.db.memories
                .where('tags')
                .equals(tag)
                .reverse()
                .limit(limit)
                .toArray();
        } catch (error) {
            console.error('Error getting memories by tag:', error);
            return [];
        }
    }

    async deleteMemory(id) {
        try {
            await this.db.memories.delete(id);
            return { success: true };
        } catch (error) {
            console.error('Error deleting memory:', error);
            return { success: false, error: error.message };
        }
    }

    // Settings operations
    async getSetting(key) {
        try {
            const setting = await this.db.settings.where('key').equals(key).first();
            return setting ? setting.value : null;
        } catch (error) {
            console.error('Error getting setting:', error);
            return null;
        }
    }

    async updateSetting(key, value) {
        try {
            const existing = await this.db.settings.where('key').equals(key).first();
            if (existing) {
                await this.db.settings.update(existing.id, {
                    value: value,
                    timestamp: new Date().toISOString()
                });
            } else {
                await this.db.settings.add({
                    key: key,
                    value: value,
                    timestamp: new Date().toISOString()
                });
            }
            return { success: true };
        } catch (error) {
            console.error('Error updating setting:', error);
            return { success: false, error: error.message };
        }
    }

    async getAllSettings() {
        try {
            const settings = await this.db.settings.toArray();
            const settingsObj = {};
            settings.forEach(setting => {
                settingsObj[setting.key] = setting.value;
            });
            return settingsObj;
        } catch (error) {
            console.error('Error getting all settings:', error);
            return {};
        }
    }

    // Streak operations
    async updateStreak(type) {
        try {
            const today = new Date().toDateString();
            let streak = await this.db.streaks.where('type').equals(type).first();
            
            if (!streak) {
                // Create new streak
                streak = {
                    type: type,
                    startDate: today,
                    currentStreak: 1,
                    lastActivityDate: today
                };
                await this.db.streaks.add(streak);
            } else {
                const lastDate = new Date(streak.lastActivityDate);
                const todayDate = new Date(today);
                const diffTime = Math.abs(todayDate - lastDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays === 0) {
                    // Same day, no change
                    return;
                } else if (diffDays === 1) {
                    // Consecutive day, increment streak
                    streak.currentStreak += 1;
                } else {
                    // Streak broken, reset
                    streak.currentStreak = 1;
                    streak.startDate = today;
                }
                
                streak.lastActivityDate = today;
                await this.db.streaks.update(streak.id, streak);
            }
        } catch (error) {
            console.error('Error updating streak:', error);
        }
    }

    async getStreak(type) {
        try {
            const streak = await this.db.streaks.where('type').equals(type).first();
            return streak ? streak.currentStreak : 0;
        } catch (error) {
            console.error('Error getting streak:', error);
            return 0;
        }
    }

    async getAllStreaks() {
        try {
            return await this.db.streaks.toArray();
        } catch (error) {
            console.error('Error getting all streaks:', error);
            return [];
        }
    }

    // Dashboard data
    async getDashboardData() {
        try {
            const today = new Date().toDateString();
            const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            
            const [todayMood, todayActivities, recentMemories, moodStreak, activityStreak, weekMoods] = await Promise.all([
                this.getTodayMood(),
                this.getTodayActivities(),
                this.getMemories(3),
                this.getStreak('mood'),
                this.getStreak('activity'),
                this.getMoodsByDateRange(weekAgo.toISOString(), new Date().toISOString())
            ]);
            
            return {
                todayMood,
                todayActivitiesCount: todayActivities.filter(a => a.completed).length,
                recentMemories,
                moodStreak,
                activityStreak,
                weekMoods,
                overallStreak: Math.max(moodStreak, activityStreak)
            };
        } catch (error) {
            console.error('Error getting dashboard data:', error);
            return {
                todayMood: null,
                todayActivitiesCount: 0,
                recentMemories: [],
                moodStreak: 0,
                activityStreak: 0,
                weekMoods: [],
                overallStreak: 0
            };
        }
    }

    // Data export/import
    async exportData() {
        try {
            const [moods, activities, memories, settings, streaks] = await Promise.all([
                this.db.moods.toArray(),
                this.db.activities.toArray(),
                this.db.memories.toArray(),
                this.db.settings.toArray(),
                this.db.streaks.toArray()
            ]);
            
            const exportData = {
                version: '1.0',
                exportDate: new Date().toISOString(),
                data: {
                    moods,
                    activities,
                    memories,
                    settings,
                    streaks
                }
            };
            
            return { success: true, data: exportData };
        } catch (error) {
            console.error('Error exporting data:', error);
            return { success: false, error: error.message };
        }
    }

    async importData(importData) {
        try {
            if (!importData.data) {
                throw new Error('Invalid import data format');
            }
            
            const { moods, activities, memories, settings, streaks } = importData.data;
            
            // Clear existing data
            await this.db.clear();
            
            // Import data
            if (moods && moods.length > 0) {
                await this.db.moods.bulkAdd(moods);
            }
            if (activities && activities.length > 0) {
                await this.db.activities.bulkAdd(activities);
            }
            if (memories && memories.length > 0) {
                await this.db.memories.bulkAdd(memories);
            }
            if (settings && settings.length > 0) {
                await this.db.settings.bulkAdd(settings);
            }
            if (streaks && streaks.length > 0) {
                await this.db.streaks.bulkAdd(streaks);
            }
            
            return { success: true };
        } catch (error) {
            console.error('Error importing data:', error);
            return { success: false, error: error.message };
        }
    }

    async clearAllData() {
        try {
            await this.db.clear();
            await this.createDefaultSettings();
            return { success: true };
        } catch (error) {
            console.error('Error clearing data:', error);
            return { success: false, error: error.message };
        }
    }

    // Statistics
    async getStatistics() {
        try {
            const [totalMoods, totalActivities, totalMemories, moodStreak, activityStreak] = await Promise.all([
                this.db.moods.count(),
                this.db.activities.count(),
                this.db.memories.count(),
                this.getStreak('mood'),
                this.getStreak('activity')
            ]);
            
            return {
                totalMoods,
                totalActivities,
                totalMemories,
                moodStreak,
                activityStreak,
                overallStreak: Math.max(moodStreak, activityStreak)
            };
        } catch (error) {
            console.error('Error getting statistics:', error);
            return {
                totalMoods: 0,
                totalActivities: 0,
                totalMemories: 0,
                moodStreak: 0,
                activityStreak: 0,
                overallStreak: 0
            };
        }
    }
}

// Initialize storage manager
const storage = new StorageManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}
