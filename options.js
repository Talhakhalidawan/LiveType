/**
 * LiveType Speed Tester - Options Page JavaScript
 * Handles settings management and statistics display
 */

class OptionsController {
    constructor() {
        this.settings = null;
        this.recordingShortcut = null;
        this.currentShortcut = null;
        
        this.init();
    }

    async init() {
        // Load settings
        await this.loadSettings();
        
        // Load statistics
        await this.loadStatistics();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Populate UI
        this.populateUI();
        
        console.log('Options page initialized');
    }

    async loadSettings() {
        try {
            const response = await chrome.runtime.sendMessage({
                action: 'getSettings'
            });
            
            if (response.success) {
                this.settings = response.settings;
            } else {
                throw new Error(response.error || 'Failed to load settings');
            }
        } catch (error) {
            console.error('Failed to load settings:', error);
            // Use default settings
            this.settings = this.getDefaultSettings();
        }
    }

    async loadStatistics() {
        try {
            const response = await chrome.runtime.sendMessage({
                action: 'getStatistics'
            });
            
            if (response.success) {
                this.updateStatistics(response.stats);
            }
        } catch (error) {
            console.error('Failed to load statistics:', error);
        }
    }

    getDefaultSettings() {
        return {
            shortcuts: {
                toggleTest: 'Ctrl+Shift+T',
                stopTest: 'Ctrl+Shift+X'
            },
            test: {
                minCharsForMetrics: 10,
                updateInterval: 500,
                autoFocus: true
            },
            ui: {
                theme: 'auto',
                opacity: 0.95
            }
        };
    }

    setupEventListeners() {
        // Shortcut inputs
        document.getElementById('changeToggleShortcut').addEventListener('click', () => {
            this.startShortcutRecording('toggleTest');
        });
        
        document.getElementById('changeStopShortcut').addEventListener('click', () => {
            this.startShortcutRecording('stopTest');
        });

        // Test settings
        document.getElementById('minChars').addEventListener('change', (e) => {
            this.settings.test.minCharsForMetrics = parseInt(e.target.value);
        });
        
        document.getElementById('updateInterval').addEventListener('change', (e) => {
            this.settings.test.updateInterval = parseInt(e.target.value);
        });
        
        document.getElementById('autoFocus').addEventListener('change', (e) => {
            this.settings.test.autoFocus = e.target.checked;
        });

        // UI settings
        document.getElementById('theme').addEventListener('change', (e) => {
            this.settings.ui.theme = e.target.value;
        });
        
        document.getElementById('opacity').addEventListener('input', (e) => {
            this.settings.ui.opacity = parseFloat(e.target.value);
            document.getElementById('opacityValue').textContent = `${Math.round(e.target.value * 100)}%`;
        });

        // Statistics actions
        document.getElementById('resetStats').addEventListener('click', () => {
            this.resetStatistics();
        });
        
        document.getElementById('exportStats').addEventListener('click', () => {
            this.exportStatistics();
        });

        // Footer actions
        document.getElementById('saveSettings').addEventListener('click', () => {
            this.saveSettings();
        });
        
        document.getElementById('resetSettings').addEventListener('click', () => {
            this.resetSettings();
        });

        // Modal events
        document.getElementById('saveShortcut').addEventListener('click', () => {
            this.saveShortcut();
        });
        
        document.getElementById('cancelShortcut').addEventListener('click', () => {
            this.cancelShortcutRecording();
        });

        // Global keyboard events for shortcut recording
        document.addEventListener('keydown', (e) => {
            if (this.recordingShortcut) {
                e.preventDefault();
                this.recordKeyCombo(e);
            }
        });
    }

    populateUI() {
        // Populate shortcut inputs
        document.getElementById('toggleShortcut').value = this.settings.shortcuts.toggleTest;
        document.getElementById('stopShortcut').value = this.settings.shortcuts.stopTest;

        // Populate test settings
        document.getElementById('minChars').value = this.settings.test.minCharsForMetrics;
        document.getElementById('updateInterval').value = this.settings.test.updateInterval;
        document.getElementById('autoFocus').checked = this.settings.test.autoFocus;

        // Populate UI settings
        document.getElementById('theme').value = this.settings.ui.theme;
        document.getElementById('opacity').value = this.settings.ui.opacity;
        document.getElementById('opacityValue').textContent = `${Math.round(this.settings.ui.opacity * 100)}%`;
    }

    startShortcutRecording(type) {
        this.recordingShortcut = type;
        this.currentShortcut = [];
        
        // Show modal
        const modal = document.getElementById('shortcutModal');
        modal.classList.add('active');
        
        // Update modal content
        const display = document.getElementById('shortcutDisplay');
        display.textContent = 'Press keys...';
        
        // Focus modal
        document.getElementById('cancelShortcut').focus();
        
        console.log('Recording shortcut for:', type);
    }

    recordKeyCombo(e) {
        const keys = [];
        
        // Add modifier keys
        if (e.ctrlKey) keys.push('Ctrl');
        if (e.shiftKey) keys.push('Shift');
        if (e.altKey) keys.push('Alt');
        if (e.metaKey) keys.push('Meta');
        
        // Add main key (exclude modifiers)
        const mainKey = e.key;
        if (!['Control', 'Shift', 'Alt', 'Meta'].includes(mainKey)) {
            keys.push(mainKey);
        }
        
        this.currentShortcut = keys;
        
        // Update display
        const display = document.getElementById('shortcutDisplay');
        display.textContent = keys.join(' + ') || 'Press keys...';
    }

    saveShortcut() {
        if (this.currentShortcut && this.currentShortcut.length > 0) {
            const shortcutString = this.currentShortcut.join('+');
            this.settings.shortcuts[this.recordingShortcut] = shortcutString;
            
            // Update input
            const inputId = this.recordingShortcut === 'toggleTest' ? 'toggleShortcut' : 'stopShortcut';
            document.getElementById(inputId).value = shortcutString;
            
            console.log('Saved shortcut:', this.recordingShortcut, shortcutString);
        }
        
        this.cancelShortcutRecording();
    }

    cancelShortcutRecording() {
        this.recordingShortcut = null;
        this.currentShortcut = null;
        
        // Hide modal
        const modal = document.getElementById('shortcutModal');
        modal.classList.remove('active');
    }

    updateStatistics(stats) {
        // Update best WPM
        document.getElementById('bestWpm').textContent = stats.bestWpm || '--';
        
        // Update total tests
        document.getElementById('totalTests').textContent = stats.totalTests || 0;
        
        // Calculate average WPM
        let avgWpm = '--';
        if (stats.recentTests && stats.recentTests.length > 0) {
            const sum = stats.recentTests.reduce((acc, test) => acc + test.wpm, 0);
            avgWpm = Math.round(sum / stats.recentTests.length);
        }
        document.getElementById('avgWpm').textContent = avgWpm;
    }

    async resetStatistics() {
        if (!confirm('Are you sure you want to reset all statistics? This action cannot be undone.')) {
            return;
        }

        try {
            await chrome.storage.local.set({
                stats: {
                    lastWpm: null,
                    bestWpm: null,
                    totalTests: 0,
                    recentTests: []
                }
            });
            
            this.updateStatistics({});
            this.showNotification('Statistics reset successfully', 'success');
            
        } catch (error) {
            console.error('Failed to reset statistics:', error);
            this.showNotification('Failed to reset statistics', 'error');
        }
    }

    async exportStatistics() {
        try {
            const { stats } = await chrome.storage.local.get(['stats']);
            const { settings } = await chrome.storage.sync.get(['settings']);
            
            const exportData = {
                version: '1.0.0',
                exportDate: new Date().toISOString(),
                statistics: stats || {},
                settings: settings || this.getDefaultSettings()
            };
            
            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const url = URL.createObjectURL(dataBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `livetype-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showNotification('Data exported successfully', 'success');
            
        } catch (error) {
            console.error('Failed to export data:', error);
            this.showNotification('Failed to export data', 'error');
        }
    }

    async saveSettings() {
        try {
            const response = await chrome.runtime.sendMessage({
                action: 'updateSettings',
                settings: this.settings
            });
            
            if (response.success) {
                this.showNotification('Settings saved successfully', 'success');
            } else {
                throw new Error(response.error || 'Failed to save settings');
            }
        } catch (error) {
            console.error('Failed to save settings:', error);
            this.showNotification('Failed to save settings', 'error');
        }
    }

    async resetSettings() {
        if (!confirm('Are you sure you want to reset all settings to defaults? This action cannot be undone.')) {
            return;
        }

        try {
            this.settings = this.getDefaultSettings();
            
            const response = await chrome.runtime.sendMessage({
                action: 'updateSettings',
                settings: this.settings
            });
            
            if (response.success) {
                this.populateUI();
                this.showNotification('Settings reset to defaults', 'success');
            } else {
                throw new Error(response.error || 'Failed to reset settings');
            }
        } catch (error) {
            console.error('Failed to reset settings:', error);
            this.showNotification('Failed to reset settings', 'error');
        }
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.add('active');
        }, 10);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('active');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// Initialize options page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new OptionsController();
});

// Add notification styles
const notificationStyles = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 16px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    max-width: 300px;
}

.notification.active {
    transform: translateX(0);
}

.notification-success {
    border-color: #10b981;
    background: #f0fdf4;
}

.notification-error {
    border-color: #ef4444;
    background: #fef2f2;
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 8px;
}

.notification-message {
    font-size: 13px;
    color: #1e293b;
    font-weight: 500;
}

@media (prefers-color-scheme: dark) {
    .notification {
        background: #1e293b;
        border-color: #334155;
    }
    
    .notification-success {
        background: #064e3b;
        border-color: #10b981;
    }
    
    .notification-error {
        background: #7f1d1d;
        border-color: #ef4444;
    }
    
    .notification-message {
        color: #f1f5f9;
    }
}
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);