// AI Coach Module - Local AI Assistant with No External Costs
class AICoach {
    constructor() {
        this.knowledgeBase = {
            workouts: {
                beginner: [
                    { name: "Push-ups", sets: 2, reps: 8, difficulty: "easy", equipment: "none" },
                    { name: "Bodyweight Squats", sets: 2, reps: 12, difficulty: "easy", equipment: "none" },
                    { name: "Plank Hold", sets: 1, reps: 30, difficulty: "easy", equipment: "none" },
                    { name: "Jumping Jacks", sets: 2, reps: 20, difficulty: "easy", equipment: "none" },
                    { name: "Lunges", sets: 2, reps: 10, difficulty: "easy", equipment: "none" }
                ],
                intermediate: [
                    { name: "Push-ups", sets: 3, reps: 15, difficulty: "medium", equipment: "none" },
                    { name: "Bodyweight Squats", sets: 3, reps: 20, difficulty: "medium", equipment: "none" },
                    { name: "Plank Hold", sets: 3, reps: 60, difficulty: "medium", equipment: "none" },
                    { name: "Burpees", sets: 2, reps: 8, difficulty: "medium", equipment: "none" },
                    { name: "Mountain Climbers", sets: 3, reps: 20, difficulty: "medium", equipment: "none" }
                ],
                advanced: [
                    { name: "Push-ups", sets: 4, reps: 25, difficulty: "hard", equipment: "none" },
                    { name: "Pistol Squats", sets: 3, reps: 8, difficulty: "hard", equipment: "none" },
                    { name: "Plank Hold", sets: 3, reps: 120, difficulty: "hard", equipment: "none" },
                    { name: "Muscle-ups", sets: 2, reps: 5, difficulty: "hard", equipment: "pull-up bar" },
                    { name: "Handstand Push-ups", sets: 2, reps: 8, difficulty: "hard", equipment: "wall" }
                ]
            },
            mindfulness: {
                techniques: [
                    { name: "Box Breathing", duration: 300, description: "Breathe in for 4s, hold for 4s, out for 4s, hold for 4s" },
                    { name: "Body Scan", duration: 600, description: "Systematically focus on each body part from head to toe" },
                    { name: "Loving Kindness", duration: 450, description: "Send positive thoughts to yourself and others" },
                    { name: "Mindful Walking", duration: 900, description: "Walk slowly and focus on each step and sensation" },
                    { name: "5-4-3-2-1 Grounding", duration: 300, description: "Notice 5 things you see, 4 you hear, 3 you feel, 2 you smell, 1 you taste" }
                ],
                benefits: ["Reduced stress", "Better focus", "Emotional regulation", "Improved sleep", "Increased self-awareness"]
            },
            nutrition: {
                meals: {
                    breakfast: [
                        "Oatmeal with berries and nuts",
                        "Greek yogurt with granola and honey",
                        "Whole grain toast with avocado and eggs",
                        "Smoothie with spinach, banana, and protein powder",
                        "Quinoa bowl with fruits and seeds"
                    ],
                    lunch: [
                        "Grilled chicken salad with mixed greens",
                        "Quinoa Buddha bowl with roasted vegetables",
                        "Turkey and avocado wrap with whole grain tortilla",
                        "Lentil soup with whole grain bread",
                        "Salmon with quinoa and steamed broccoli"
                    ],
                    dinner: [
                        "Grilled fish with sweet potato and asparagus",
                        "Lean beef stir-fry with brown rice",
                        "Vegetable curry with chickpeas and brown rice",
                        "Pasta with lean turkey meatballs and tomato sauce",
                        "Tofu stir-fry with mixed vegetables"
                    ]
                },
                tips: [
                    "Drink at least 8 glasses of water daily",
                    "Eat protein with every meal",
                    "Include vegetables in every meal",
                    "Choose whole grains over refined grains",
                    "Limit processed foods and added sugars",
                    "Eat slowly and mindfully",
                    "Plan meals in advance"
                ]
            },
            learning: {
                techniques: [
                    { name: "Pomodoro Technique", description: "25 minutes focused work, 5 minutes break" },
                    { name: "Feynman Technique", description: "Explain concepts in simple terms to test understanding" },
                    { name: "Spaced Repetition", description: "Review information at increasing intervals" },
                    { name: "Active Recall", description: "Test yourself instead of re-reading" },
                    { name: "Mind Mapping", description: "Create visual diagrams to connect ideas" }
                ],
                subjects: ["Programming", "Languages", "Music", "Art", "Science", "Business", "Philosophy", "History"]
            },
            creativity: {
                exercises: [
                    { name: "Morning Pages", description: "Write 3 pages of stream-of-consciousness thoughts" },
                    { name: "Random Word Association", description: "Connect random words to generate ideas" },
                    { name: "Reverse Brainstorming", description: "Think of ways to cause problems, then reverse them" },
                    { name: "SCAMPER Method", description: "Substitute, Combine, Adapt, Modify, Put to other uses, Eliminate, Reverse" },
                    { name: "Mind Mapping", description: "Visually organize ideas around a central concept" }
                ],
                projects: ["Write a short story", "Create a piece of art", "Compose music", "Design something", "Start a blog", "Make a video"]
            },
            motivation: {
                quotes: [
                    "The only way to do great work is to love what you do. - Steve Jobs",
                    "Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill",
                    "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
                    "Your limitation—it's only your imagination. - Unknown",
                    "Great things never come from comfort zones. - Unknown"
                ],
                strategies: [
                    "Set specific, measurable goals",
                    "Break large goals into small steps",
                    "Track your progress daily",
                    "Celebrate small wins",
                    "Find your 'why'",
                    "Create accountability partnerships",
                    "Visualize success"
                ]
            }
        };
        
        this.userContext = {};
        this.init();
    }

    init() {
        this.loadUserContext();
        this.setupEventListeners();
    }

    async loadUserContext() {
        try {
            const settings = await storage.getAllSettings();
            const userPrefs = settings.user_preferences ? JSON.parse(settings.user_preferences) : {};
            const activities = await storage.getActivities();
            const moods = await storage.getMoods();
            
            this.userContext = {
                preferences: userPrefs,
                recentActivities: activities.slice(-10),
                recentMoods: moods.slice(-7),
                streak: await this.calculateStreak(activities),
                goals: userPrefs.goal || [],
                fitnessLevel: this.assessFitnessLevel(activities),
                learningInterests: userPrefs.learning || []
            };
        } catch (error) {
            console.error('Error loading user context:', error);
        }
    }

    assessFitnessLevel(activities) {
        const workouts = activities.filter(a => a.type === 'gym-workout');
        if (workouts.length === 0) return 'beginner';
        
        const avgExercises = workouts.reduce((sum, w) => sum + (w.details?.exercises || 0), 0) / workouts.length;
        if (avgExercises >= 6) return 'advanced';
        if (avgExercises >= 4) return 'intermediate';
        return 'beginner';
    }

    async calculateStreak(activities) {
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

    setupEventListeners() {
        // AI Coach button
        document.getElementById('ai-coach-btn')?.addEventListener('click', () => {
            this.openAICoach();
        });

        // Chat input
        document.getElementById('send-chat-btn')?.addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('chat-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Quick action buttons
        document.querySelectorAll('.quick-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                this.handleQuickAction(action);
            });
        });
    }

    openAICoach() {
        if (typeof ui !== 'undefined') {
            ui.openModal('ai-coach-modal');
        }
    }

    async sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        // Add user message
        this.addMessage(message, 'user');
        input.value = '';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Generate response
        setTimeout(() => {
            const response = this.generateResponse(message);
            this.hideTypingIndicator();
            this.addMessage(response, 'ai');
        }, 1000 + Math.random() * 1000);
    }

    addMessage(content, sender) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = sender === 'ai' ? '🤖' : '👤';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.innerHTML = `<p>${content}</p>`;
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        messagesContainer.appendChild(messageDiv);
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('chat-messages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'ai-message typing-indicator';
        typingDiv.id = 'typing-indicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Workout related
        if (lowerMessage.includes('workout') || lowerMessage.includes('exercise') || lowerMessage.includes('gym')) {
            return this.generateWorkoutResponse(lowerMessage);
        }
        
        // Mindfulness related
        if (lowerMessage.includes('mindful') || lowerMessage.includes('meditation') || lowerMessage.includes('stress')) {
            return this.generateMindfulnessResponse(lowerMessage);
        }
        
        // Nutrition related
        if (lowerMessage.includes('food') || lowerMessage.includes('eat') || lowerMessage.includes('nutrition') || lowerMessage.includes('meal')) {
            return this.generateNutritionResponse(lowerMessage);
        }
        
        // Learning related
        if (lowerMessage.includes('learn') || lowerMessage.includes('study') || lowerMessage.includes('skill')) {
            return this.generateLearningResponse(lowerMessage);
        }
        
        // Creativity related
        if (lowerMessage.includes('creative') || lowerMessage.includes('art') || lowerMessage.includes('project')) {
            return this.generateCreativityResponse(lowerMessage);
        }
        
        // Motivation related
        if (lowerMessage.includes('motivat') || lowerMessage.includes('inspir') || lowerMessage.includes('encourage')) {
            return this.generateMotivationResponse(lowerMessage);
        }
        
        // Personal recommendations
        if (lowerMessage.includes('recommend') || lowerMessage.includes('suggest') || lowerMessage.includes('what should')) {
            return this.generatePersonalizedRecommendation(lowerMessage);
        }
        
        // Default response
        return this.generateDefaultResponse(lowerMessage);
    }

    generateWorkoutResponse(message) {
        const fitnessLevel = this.userContext.fitnessLevel || 'beginner';
        const workouts = this.knowledgeBase.workouts[fitnessLevel];
        
        let response = `Based on your ${fitnessLevel} fitness level, here's a workout plan for you:\n\n`;
        
        workouts.forEach((exercise, index) => {
            response += `${index + 1}. **${exercise.name}**: ${exercise.sets} sets × ${exercise.reps} ${exercise.reps > 1 ? 'reps' : 'seconds'}\n`;
        });
        
        response += `\n**Tips:**\n• Warm up for 5 minutes before starting\n• Rest 60 seconds between sets\n• Focus on proper form\n• Cool down with stretching afterwards\n\nWould you like me to create a more specific workout plan for you?`;
        
        return response;
    }

    generateMindfulnessResponse(message) {
        const techniques = this.knowledgeBase.mindfulness.techniques;
        const randomTechnique = techniques[Math.floor(Math.random() * techniques.length)];
        
        let response = `I recommend trying **${randomTechnique.name}**!\n\n`;
        response += `**Duration:** ${Math.floor(randomTechnique.duration / 60)} minutes\n`;
        response += `**How to do it:** ${randomTechnique.description}\n\n`;
        response += `**Benefits of mindfulness:**\n`;
        
        this.knowledgeBase.mindfulness.benefits.slice(0, 3).forEach(benefit => {
            response += `• ${benefit}\n`;
        });
        
        response += `\nWould you like me to guide you through this exercise or suggest another technique?`;
        
        return response;
    }

    generateNutritionResponse(message) {
        const meals = this.knowledgeBase.nutrition.meals;
        const tips = this.knowledgeBase.nutrition.tips;
        const mealTypes = Object.keys(meals);
        
        let response = `Here are some healthy meal suggestions:\n\n`;
        
        mealTypes.forEach(mealType => {
            const mealList = meals[mealType];
            const randomMeal = mealList[Math.floor(Math.random() * mealList.length)];
            response += `**${mealType.charAt(0).toUpperCase() + mealType.slice(1)}:** ${randomMeal}\n`;
        });
        
        response += `\n**Nutrition Tips:**\n`;
        tips.slice(0, 4).forEach(tip => {
            response += `• ${tip}\n`;
        });
        
        response += `\nWould you like more specific meal plans or dietary advice?`;
        
        return response;
    }

    generateLearningResponse(message) {
        const techniques = this.knowledgeBase.learning.techniques;
        const subjects = this.knowledgeBase.learning.subjects;
        
        let response = `Here are effective learning techniques:\n\n`;
        
        techniques.slice(0, 3).forEach(technique => {
            response += `**${technique.name}:** ${technique.description}\n\n`;
        });
        
        response += `**Popular subjects to learn:**\n`;
        subjects.slice(0, 5).forEach(subject => {
            response += `• ${subject}\n`;
        });
        
        response += `\nWhat subject are you interested in learning? I can create a specific learning plan for you!`;
        
        return response;
    }

    generateCreativityResponse(message) {
        const exercises = this.knowledgeBase.creativity.exercises;
        const projects = this.knowledgeBase.creativity.projects;
        
        let response = `Let's boost your creativity! Here are some exercises:\n\n`;
        
        const randomExercise = exercises[Math.floor(Math.random() * exercises.length)];
        response += `**Exercise:** ${randomExercise.name}\n`;
        response += `${randomExercise.description}\n\n`;
        
        response += `**Project Ideas:**\n`;
        projects.slice(0, 4).forEach(project => {
            response += `• ${project}\n`;
        });
        
        response += `\nWhich creative area interests you most?`;
        
        return response;
    }

    generateMotivationResponse(message) {
        const quotes = this.knowledgeBase.motivation.quotes;
        const strategies = this.knowledgeBase.motivation.strategies;
        
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        
        let response = `**"${randomQuote}"**\n\n`;
        response += `**Motivation Strategies:**\n`;
        strategies.slice(0, 4).forEach(strategy => {
            response += `• ${strategy}\n`;
        });
        
        response += `\nYou're currently on a **${this.userContext.streak} day streak** - that's amazing! Keep it up! 🔥`;
        
        return response;
    }

    generatePersonalizedRecommendation(message) {
        const streak = this.userContext.streak;
        const recentActivities = this.userContext.recentActivities;
        const goals = this.userContext.preferences.goal || [];
        
        let response = `Based on your current **${streak} day streak** and goals, here are my recommendations:\n\n`;
        
        if (streak < 3) {
            response += `🎯 **Focus on consistency**: Start with shorter activities (5-10 minutes) to build the habit\n`;
        } else if (streak < 7) {
            response += `🚀 **Increase intensity**: Try longer sessions (15-20 minutes) and add variety\n`;
        } else {
            response += `🏆 **Challenge yourself**: Try advanced activities and new skills\n`;
        }
        
        if (goals.includes('health') || goals.includes('fitness')) {
            response += `💪 **Fitness focus**: Add more workout sessions and healthy meal prep\n`;
        }
        
        if (goals.includes('mindfulness') || goals.includes('mental')) {
            response += `🧘 **Mindfulness focus**: Practice daily meditation and reflection\n`;
        }
        
        if (goals.includes('learning') || goals.includes('career')) {
            response += `📚 **Learning focus**: Dedicate time to skill-building and knowledge acquisition\n`;
        }
        
        response += `\nWould you like me to create a specific plan for any of these areas?`;
        
        return response;
    }

    generateDefaultResponse(message) {
        const responses = [
            "That's interesting! Tell me more about what you'd like to achieve.",
            "I'm here to help you grow! What specific area would you like to focus on?",
            "Based on your progress, you're doing great! What challenge would you like to tackle next?",
            "I can help with workouts, mindfulness, learning, creativity, nutrition, and motivation. What interests you?",
            "You're on an amazing journey! What would make today even better for you?"
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        return `${randomResponse}\n\nYou can also try the quick action buttons for specific help with:\n• 💪 Workout plans\n• 🧘 Mindfulness exercises\n• 📚 Learning strategies\n• 🥗 Nutrition advice\n• 🎨 Creative projects\n• 🔥 Motivation boost`;
    }

    handleQuickAction(action) {
        const actionMessages = {
            workout: "Can you create a personalized workout plan for me?",
            mindfulness: "I need help with mindfulness and stress reduction",
            learning: "I want to learn a new skill effectively",
            nutrition: "Give me some healthy meal suggestions",
            creativity: "I need creative inspiration and project ideas",
            motivation: "I need some motivation and encouragement"
        };
        
        const message = actionMessages[action];
        document.getElementById('chat-input').value = message;
        this.sendMessage();
    }

    // Generate personalized workout based on user context
    generatePersonalizedWorkout() {
        const fitnessLevel = this.userContext.fitnessLevel;
        const goals = this.userContext.preferences.goal || [];
        const recentActivities = this.userContext.recentActivities;
        
        let workout = { exercises: [], warmup: [], cooldown: [] };
        
        // Base exercises
        const baseExercises = this.knowledgeBase.workouts[fitnessLevel];
        workout.exercises = [...baseExercises];
        
        // Goal-specific modifications
        if (goals.includes('health') || goals.includes('fitness')) {
            workout.exercises.push({ name: "Jump Squats", sets: 3, reps: 15, difficulty: "medium", equipment: "none" });
        }
        
        // Warmup
        workout.warmup = [
            { name: "Arm Circles", duration: 30 },
            { name: "Leg Swings", duration: 30 },
            { name: "Light Jogging", duration: 120 }
        ];
        
        // Cooldown
        workout.cooldown = [
            { name: "Hamstring Stretch", duration: 30 },
            { name: "Quad Stretch", duration: 30 },
            { name: "Shoulder Stretch", duration: 30 }
        ];
        
        return workout;
    }

    // Generate daily recommendations
    generateDailyRecommendations() {
        const streak = this.userContext.streak;
        const goals = this.userContext.preferences.goal || [];
        const recentActivities = this.userContext.recentActivities;
        const todayActivities = recentActivities.filter(a => {
            const today = new Date();
            const actDate = new Date(a.completedAt || a.timestamp);
            return actDate.toDateString() === today.toDateString();
        });
        
        const recommendations = [];
        
        // Based on streak
        if (streak === 0) {
            recommendations.push({
                type: 'starter',
                title: '🌅 Morning Routine',
                description: 'Start your journey with a simple 10-minute routine',
                priority: 'high'
            });
        } else if (streak < 7) {
            recommendations.push({
                type: 'consistency',
                title: '🧘 Mindful Moment',
                description: 'Build consistency with 5-minute daily meditation',
                priority: 'high'
            });
        }
        
        // Based on goals
        if (goals.includes('health')) {
            recommendations.push({
                type: 'fitness',
                title: '💪 Quick Workout',
                description: '15-minute bodyweight exercises for energy',
                priority: 'medium'
            });
        }
        
        if (goals.includes('learning')) {
            recommendations.push({
                type: 'learning',
                title: '📚 Skill Session',
                description: '20 minutes of focused learning',
                priority: 'medium'
            });
        }
        
        // Based on what's missing today
        const activityTypes = todayActivities.map(a => a.type);
        if (!activityTypes.includes('gratitude')) {
            recommendations.push({
                type: 'gratitude',
                title: '🙏 Gratitude Practice',
                description: 'Write 3 things you\'re grateful for',
                priority: 'low'
            });
        }
        
        if (!activityTypes.includes('connection')) {
            recommendations.push({
                type: 'connection',
                title: '🤝 Reach Out',
                description: 'Connect with someone meaningful today',
                priority: 'low'
            });
        }
        
        return recommendations.slice(0, 3); // Return top 3 recommendations
    }
}

// Initialize AI Coach when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.aiCoach = new AICoach();
});
