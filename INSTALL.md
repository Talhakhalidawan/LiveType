# LiveType Speed Tester - Quick Installation Guide

## 🚀 Quick Start

### 1. Load Extension in Chrome

1. **Open Chrome Extensions Page**
   - Type `chrome://extensions/` in your address bar
   - Or go to Settings → More Tools → Extensions

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch (top right corner)

3. **Load the Extension**
   - Click "Load unpacked" button
   - Select the folder containing all the extension files

4. **Verify Installation**
   - Look for the LiveType icon (⌨️) in your toolbar
   - The extension is ready to use!

### 2. Test the Extension

**Method 1: Keyboard Shortcut**
- Press `Ctrl+Shift+T` on any webpage
- Start typing in any text field on the page
- Watch the floating widget show your typing speed

**Method 2: Toolbar Icon**
- Click the LiveType icon in your toolbar
- Click "Start Monitoring" button

### 3. Customize Settings

1. Right-click the LiveType icon
2. Select "Options"
3. Customize keyboard shortcuts, themes, and other preferences
4. Click "Save Settings"

## 📁 Required Files

Ensure all these files are in the same folder before loading:

```
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── background.js
├── content.js
├── widget.css
├── options.html
├── options.css
├── options.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 🎯 First Test

1. Go to any website with text inputs (e.g., google.com, Gmail, Twitter)
2. Press `Ctrl+Shift+T` or click "Start Monitoring"
3. Start typing in any text field on the page
4. Watch the floating widget show your WPM, CPM, and accuracy in real-time!
5. Click the close button or use Ctrl+Shift+X to stop monitoring

## 🔧 Troubleshooting

**Extension not showing?**
- Refresh the webpage
- Check that Developer Mode is enabled
- Verify all files are in the same directory

**Keyboard shortcut not working?**
- Try the toolbar icon instead
- Check for conflicts with other extensions
- Customize the shortcut in Options

**Widget not appearing?**
- Open browser console (F12) and check for errors
- Try on a different website
- Ensure content script loaded properly

## 📊 Features to Explore

- **Real-time Metrics**: Live WPM, CPM, and accuracy
- **Pause/Resume**: Press Space to pause monitoring (when not typing)
- **Reset**: Press Ctrl+R to start over
- **Statistics**: Track your progress over time
- **Customization**: Adjust themes, shortcuts, and settings

## 🎉 You're Ready!

Start practici