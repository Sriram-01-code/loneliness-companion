# App Screenshots

This directory contains screenshots for the Loneliness Companion app, used in the PWA manifest and app stores.

## Required Screenshots

The following screenshots are referenced in the manifest.json:

### Desktop Screenshots
- **desktop-dashboard.png** - 1280x720 pixels
  - Dashboard view on desktop
  - Shows main interface with all features visible

### Mobile Screenshots  
- **mobile-dashboard.png** - 375x667 pixels
  - Dashboard view on mobile device
  - Shows responsive design
- **mobile-mood.png** - 375x667 pixels
  - Mood tracking interface on mobile
  - Shows mood selector and note input
- **mobile-activities.png** - 375x667 pixels
  - Activity tracking on mobile
  - Shows activity cards and completion

## Screenshot Guidelines

### Technical Requirements
- **Format**: PNG
- **Resolution**: As specified above
- **Quality**: High quality, no compression artifacts
- **Background**: Clean, professional appearance
- **No UI overlays**: Status bars, notifications, or debugging tools

### Content Guidelines
- Show actual app functionality
- Use realistic data (not empty states)
- Ensure text is readable
- Highlight key features
- Show both light and dark themes if applicable

### Device Preparation
- Clean device screen
- Use consistent device settings
- Disable notifications and overlays
- Use standard device resolution
- Ensure proper aspect ratio

## Taking Screenshots

### Desktop Screenshots
1. Open app in Chrome browser
2. Set window size to 1280x720
3. Use Chrome DevTools device mode if needed
4. Take screenshot using:
   - Chrome DevTools screenshot tool
   - System screenshot tools (Snipping Tool, etc.)
   - Browser extensions

### Mobile Screenshots
1. Open app on mobile device
2. Navigate to appropriate screen
3. Take screenshot using:
   - Device screenshot functionality
   - Browser developer tools (if using device emulation)
   - Screen recording software

## Editing Screenshots

### Required Edits
- Crop to exact dimensions
- Remove any personal information
- Ensure consistent styling
- Add device frame if desired (optional)

### Recommended Tools
- **Desktop**: Photoshop, GIMP, Affinity Photo
- **Online**: Canva, Figma, Photopea
- **Quick**: Preview (Mac), Paint (Windows)

## File Naming Convention

Use descriptive names following this pattern:
```
[platform]-[screen]-[theme].png
```

Examples:
- `desktop-dashboard-light.png`
- `mobile-mood-dark.png`
- `tablet-activities-light.png`

## Testing Screenshots

Test screenshots on:
- Different devices and screen sizes
- Various browsers
- App store submission processes
- PWA manifest validation tools

## Storage and Backup

- Keep original high-resolution versions
- Store in version control
- Create backups before major updates
- Document any editing steps

## Legal Considerations

- Ensure no copyrighted content is visible
- Blur or remove any personal data
- Get permission for any user-generated content shown
- Follow platform-specific guidelines

## Automation

Consider using automated screenshot tools:
- **Puppeteer** for headless Chrome screenshots
- **Playwright** for cross-browser screenshots
- **BrowserStack** for real device screenshots
- **Fastlane** for mobile app screenshots

### Example Puppeteer Script

```javascript
const puppeteer = require('puppeteer');

async function takeScreenshot(url, filename, width, height) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  await page.setViewport({ width, height });
  await page.goto(url);
  await page.waitForSelector('#app');
  
  await page.screenshot({ path: filename, fullPage: false });
  await browser.close();
}

// Usage
takeScreenshot('http://localhost:3000', 'desktop-dashboard.png', 1280, 720);
```

## Updates

Update screenshots when:
- Major UI changes occur
- New features are added
- Platform requirements change
- App store guidelines update
