# Loneliness Companion

A 100% free, privacy-first Progressive Web App designed to help build meaningful habits and reduce loneliness.

## 🎯 Purpose

This app is designed for a Python developer in Chennai to:
- Build consistent loneliness-reducing habits
- Track mood and activities
- Receive intelligent notifications
- Access crisis support when needed
- Store all data privately and locally

## 🏗️ Architecture

### Tech Stack (100% Free)
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Storage**: IndexedDB with Dexie.js wrapper
- **PWA**: Service Worker + Web App Manifest
- **Notifications**: Web Push API (VAPID) + Browser notifications
- **Hosting**: GitHub Pages (free)
- **Deployment**: GitHub Actions (free)

### Key Features
- ✅ Works completely offline
- ✅ All data stored locally (privacy-first)
- ✅ Installable on mobile and desktop
- ✅ Smart notification system
- ✅ Activity tracking with streaks
- ✅ Mood tracking and analysis
- ✅ Memory wall with encouraging messages
- ✅ Crisis helpline integration
- ✅ Export/import functionality
- ✅ Zero cost to develop, host, maintain

## 📁 Project Structure

```
loneliness-companion/
├── index.html              # Main app entry point
├── manifest.json           # PWA manifest
├── sw.js                   # Service worker
├── README.md               # This file
├── js/
│   ├── app.js             # Main application logic
│   ├── storage.js         # Database operations
│   ├── notifications.js   # Notification system
│   └── ui.js              # UI interactions
├── css/
│   └── styles.css         # App styles
├── icons/
│   └── [icon files]       # PWA icons
└── screenshots/
    └── [screenshots]      # App screenshots
```

## 🚀 Getting Started

### Prerequisites
- Any modern web browser
- A code editor (VS Code recommended)
- Git (for version control)

### Installation
1. Clone this repository
2. Open `index.html` in your browser
3. Click "Install" to add to home screen

### Development
1. Use any local server (Live Server extension in VS Code)
2. Open browser developer tools for debugging
3. Test PWA features in Chrome DevTools

## 📱 How It Works

### Data Storage
- All data stored in IndexedDB (browser local storage)
- No data sent to any server
- Export functionality for backup
- Import functionality for restoration

### Notification System
- Web Push API with self-hosted VAPID keys
- GitHub Actions for scheduled notifications
- Fallback to browser notifications
- Configurable quiet hours and escalation

### PWA Features
- Service worker for offline support
- Web app manifest for installability
- Responsive design for all devices
- Background sync capabilities

## 🔧 Configuration

### Settings
- Reminder frequency (6/12/24 hours)
- Quiet hours configuration
- Notification levels (gentle/normal/urgent)
- Activity preferences

### Data Management
- Export data as JSON
- Import data from backup
- Clear all data option
- Automatic local backup

## 🆘 Crisis Support

Integrated helplines for India/Chennai:
- iCall (Tata Institute): 9152987821
- Vandrevala Foundation: 18602662345
- Chennai Mental Health: 04612345678

## 🌐 Deployment

### Free Hosting Options
1. **GitHub Pages** (recommended)
   - Free static hosting
   - Custom domain support
   - HTTPS included

2. **Netlify/Vercel** (alternatives)
   - Free tier available
   - CI/CD integration
   - Global CDN

### Deployment Steps
1. Push to GitHub repository
2. Enable GitHub Pages
3. Configure custom domain (optional)
4. Test PWA installation

## 🔒 Privacy & Security

### Privacy Features
- 100% local data storage
- No tracking or analytics
- No third-party cookies
- Optional encrypted backup

### Security Measures
- HTTPS only
- Content Security Policy
- Service worker security
- Input sanitization

## 📊 Cost Breakdown

| Component | Cost | Notes |
|-----------|------|-------|
| Development | ₹0 | Free tools and libraries |
| Hosting | ₹0 | GitHub Pages free tier |
| Notifications | ₹0 | Web Push API (self-hosted) |
| Domain | ₹0 | GitHub subdomain or custom domain |
| Maintenance | ₹0 | Automated via GitHub Actions |

**Total Cost: ₹0 forever**

## 🤝 Contributing

This is an open-source project. Contributions welcome:
- Bug fixes
- Feature improvements
- Documentation updates
- Translation support

## 📄 License

MIT License - Free to use, modify, and distribute.

## 🙏 Acknowledgments

Built with love for someone who needs it. No companies, no subscriptions, no data harvesting - just genuine support.

---

*Remember: You are not alone. This app is here to help you build meaningful connections and habits, one day at a time.*
