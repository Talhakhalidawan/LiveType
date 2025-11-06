# LiveType Speed Tester

A professional Chrome extension for real-time typing speed measurement that monitors your typing in existing page inputs without intrusive overlays.

## Features

- **Real-time Metrics**: Live WPM, CPM, and accuracy tracking
- **Professional Timing**: High-precision timing with pause/resume functionality
- **Clean Interface**: Minimalist, semi-transparent overlay that doesn't obstruct content
- **Keyboard Shortcuts**: Fully configurable shortcuts (default: Ctrl+Shift+T)
- **Privacy-Focused**: 100% client-side processing, no data collection
- **Accessibility**: Full ARIA support, high contrast options, keyboard navigation
- **Statistics**: Track your progress with detailed performance metrics

## Installation

### Method 1: Load as Unpacked Extension (Development)

1. **Download the Extension Files**
   - Download all files to a local directory
   - Ensure all files are in the same folder:
     - `manifest.json`
     - `popup.html`, `popup.css`, `popup.js`
     - `background.js`
     - `content.js`
     - `overlay.css`
     - `options.html`, `options.css`, `options.js`
     - `icons/` folder with icon files

2. **Open Chrome Extensions Page**
   - Open Chrome and navigate to `chrome://extensions/`
   - Or go to Settings → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

4. **Load the Extension**
   - Click "Load unpacked" button
   - Select the folder containing the extension files
   - The extension will appear in your extensions list

5. **Verify Installation**
   - Look for the LiveType Speed Tester icon in your Chrome toolbar
   - Click the icon to test the popup
   - Use Ctrl+Shift+T to activate the typing test

### Method 2: Chrome Web Store (Future)

The extension will be available on the Chrome Web Store soon for easy one-click installation.

## Usage

### Starting Typing Monitoring

1. **Keyboard Shortcut**: Press `Ctrl+Shift+T` (configurable)
2. **Toolbar Icon**: Click the LiveType icon and select "Start Monitoring"
3. **Auto-Start**: Begin typing in any text field on the page

### During Monitoring

- **Type Naturally**: Type in any text input, textarea, or contenteditable element
- **Live Metrics**: WPM, CPM, and accuracy update in real-time in the floating widget
- **Pause/Resume**: Click the pause button in the widget or use Space (when not typing)
- **Reset**: Click the reset button in the widget or use Ctrl+R
- **Stop**: Click the close button in the widget or use Ctrl+Shift+X

### Understanding Metrics

- **WPM (Words Per Minute)**: Calculated as (net characters / 5) / time in minutes
- **CPM (Characters Per Minute)**: Total characters typed per minute
- **Accuracy**: Percentage of correctly typed characters
- **Time**: Total monitoring duration

### Customization

1. **Options Page**: Right-click the extension icon → Options
2. **Keyboard Shortcuts**: Change default shortcuts to your preference
3. **Interface Settings**: Adjust theme, opacity, and other UI preferences
4. **Test Settings**: Configure update intervals and minimum character requirements

## Keyboard Shortcuts

| Action | Default Shortcut | Description |
|--------|------------------|-------------|
| Toggle Monitoring | Ctrl+Shift+T | Start/stop typing speed monitoring |
| Stop Monitoring | Ctrl+Shift+X | Stop current monitoring and show results |
| Pause/Resume | Space | Pause or resume the current monitoring |
| Reset | Ctrl+R | Clear current monitoring and start over |

## Technical Details

### Performance
- **Non-blocking Updates**: Smooth performance with efficient DOM updates
- **Memory Efficient**: Minimal resource usage with proper cleanup
- **Cross-site Compatible**: Works on any webpage without conflicts

### Privacy & Security
- **Local Storage**: All data stored locally on your device
- **No Permissions**: Only requires basic extension permissions
- **No Tracking**: No analytics or data collection
- **Open Source**: Transparent code for security review

### Accessibility
- **ARIA Labels**: Screen reader compatible
- **High Contrast**: Supports high contrast mode
- **Keyboard Navigation**: Full keyboard accessibility
- **Reduced Motion**: Respects motion preferences

## Troubleshooting

### Common Issues

1. **Extension Not Loading**
   - Ensure all files are in the same directory
   - Check that Developer Mode is enabled
   - Verify manifest.json is valid

2. **Keyboard Shortcuts Not Working**
   - Check for conflicts with other extensions
   - Try refreshing the page
   - Verify shortcuts in Options page

3. **Widget Not Appearing**
   - Ensure content script loaded properly
   - Check browser console for errors
   - Try on a different webpage

4. **Performance Issues**
   - Close unnecessary tabs
   - Check for conflicting extensions
   - Ensure Chrome is updated

### Getting Help

- Check the browser console for error messages
- Verify all files are properly loaded
- Test on different websites to isolate issues
- Ensure Chrome is updated to the latest version

## Development

### Project Structure
```
livetype-speed-tester/
├── manifest.json          # Extension manifest
├── popup.html            # Extension popup
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── background.js         # Background script
├── content.js            # Content script
├── widget.css            # Floating widget styles
├── options.html          # Settings page
├── options.css           # Settings styles
├── options.js            # Settings logic
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

### Building Icons

The extension requires icons in three sizes:
- **16x16px**: Toolbar icon
- **48x48px**: Extensions page icon
- **128x128px**: Chrome Web Store icon

You can create simple icons using any image editor or online tool.

## License

This project is open source. Feel free to modify and distribute according to your needs.

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## Changelog

### v1.0.0
- Initial release
- Real-time typing speed measurement
- Professional timing accuracy
- Configurable keyboard shortcuts
- Clean, minimalist interface
- Full accessibility support
- Local statistics tracking