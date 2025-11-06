/**
 * LiveType Speed Tester - Background Script
 * Handles keyboard shortcuts and extension lifecycle events
 */

class BackgroundController {
    constructor() {
        this.init();
    }

    init() {
        // Listen for keyboard shortcuts
        this.setupCommands();
        
        // Listen for extension installation/update
        this.setupLifecycleEvents();
        
        // Handle messages from popup and content scripts
        this.setupMessageHandling();
    }

    setupCommands() {
        chrome.commands.onCommand.addListener(async (command) => {
            console.log('Command received:', command);
            
            try {
                const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
                
                if (!tab) {
                    console.error('No active tab found');
                    return;
                }

                switch (command) {
                    case 'toggle-typing-test':
                        await this.handleToggleTypingTest(tab);
                        break;
                        
                    case 'stop-typing-test':
                        await this.handleStopTypingTest(tab);
                        break;
                        
                    default:
                        console.warn('Unknown command:', command);
                }
            } catch (error) {
                console.error('Error handling command:', error);
            }
        });
    }

    async handleToggleTypingTest(tab) {
        try {
            // Send message to content script to toggle typing test
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'toggleTypingTest'
            });
            
            console.log('Toggle response:', response);
            
        } catch (error) {
            // If content script is not loaded, inject it
            if (error.message.includes('Could not establish connection')) {
                console.log('Content script not loaded, injecting...');
                await this.injectContentScript(tab);
                
                // Try again after injection
                setTimeout(async () => {
                    try {
                        await chrome.tabs.sendMessage(tab.id, {
                            action: 'toggleTypingTest'
                        });
                    } catch (retryError) {
                        console.error('Failed to toggle test after injection:', retryError);
                    }
                }, 100);
            } else {
                console.error('Error toggling typing test:', error);
            }
        }
    }

    async handleStopTypingTest(tab) {
        try {
            // Send message to content script to stop typing test
            await chrome.tabs.sendMessage(tab.id, {
                action: 'stopTypingTest'
            });
        } catch (error) {
            console.error('Error stopping typing test:', error);
        }
    }

    async injectContentScript(tab) {
        try {
            // Inject CSS first
            await chrome.scripting.insertCSS({
                target: { tabId: tab.id },
                files: ['widget.css']
            });
            
            // Then inject JavaScript
            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js']
            });
            
            console.log('Content script injected successfully');
        } catch (error) {
            console.error('Failed to inject content script:', error);
        }
    }

    setupLifecycleEvents() {
        // Handle extension installation
        chrome.runtime.onInstalled.addListener(async (details) => {
            console.log('Extension installed:', details.reason);
            
            // Set default settings
            await this.setDefaultSettings();
            
            // Show welcome message on install
            if (details.reason === 'install') {
                // Could open options page or show notification
                console.log('LiveType Speed Tester installed successfully');
            }
        });

        // Handle extension startup
        chrome.runtime.onStartup.addListener(() => {
            console.log('Extension started');
        });
    }

    async setDefaultSettings() {
        const defaultSettings = {
            // Keyboard shortcuts
            shortcuts: {
                toggleTest: 'Ctrl+Shift+T',
                stopTest: 'Ctrl+Shift+X'
            },
            
            // UI preferences
            ui: {
                theme: 'auto', // auto, light, dark
                opacity: 0.95,
                position: 'center',
                fontSize: 'medium'
            },
            
            // Test preferences
            test: {
                minCharsForMetrics: 10,
                updateInterval: 500, // milliseconds
                autoFocus: true,
                showCursor: true
            },
            
            // Statistics
            stats: {
                lastWpm: null,
                bestWpm: null,
                totalTests: 0,
                recentTests: []
            }
        };

        try {
            // Get current settings
            const currentSettings = await chrome.storage.sync.get(['settings']);
            
            // Merge with defaults
            const settings = { ...defaultSettings, ...currentSettings.settings };
            
            // Save back to storage
            await chrome.storage.sync.set({ settings });
            
            console.log('Default settings configured');
        } catch (error) {
            console.error('Failed to set default settings:', error);
        }
    }

    setupMessageHandling() {
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            console.log('Background received message:', message);
            
            switch (message.action) {
                case 'getSettings':
                    this.handleGetSettings(sendResponse);
                    break;
                    
                case 'updateSettings':
                    this.handleUpdateSettings(message.settings, sendResponse);
                    break;
                    
                case 'saveTestResults':
                    this.handleSaveTestResults(message.results, sendResponse);
                    break;
                    
                case 'getStatistics':
                    this.handleGetStatistics(sendResponse);
                    break;
                    
                default:
                    console.warn('Unknown message action:', message.action);
            }
            
            // Return true to indicate async response
            return true;
        });
    }

    async handleGetSettings(sendResponse) {
        try {
            const { settings } = await chrome.storage.sync.get(['settings']);
            sendResponse({ success: true, settings });
        } catch (error) {
            console.error('Failed to get settings:', error);
            sendResponse({ success: false, error: error.message });
        }
    }

    async handleUpdateSettings(newSettings, sendResponse) {
        try {
            await chrome.storage.sync.set({ settings: newSettings });
            sendResponse({ success: true });
        } catch (error) {
            console.error('Failed to update settings:', error);
            sendResponse({ success: false, error: error.message });
        }
    }

    async handleSaveTestResults(results, sendResponse) {
        try {
            // Get current statistics
            const { stats } = await chrome.storage.local.get(['stats']);
            const currentStats = stats || {
                lastWpm: null,
                bestWpm: null,
                totalTests: 0,
                recentTests: []
            };

            // Update statistics
            currentStats.lastWpm = results.wpm;
            currentStats.bestWpm = Math.max(currentStats.bestWpm || 0, results.wpm);
            currentStats.totalTests += 1;
            
            // Add to recent tests (keep last 10)
            currentStats.recentTests.unshift({
                wpm: results.wpm,
                cpm: results.cpm,
                accuracy: results.accuracy,
                timestamp: Date.now()
            });
            
            if (currentStats.recentTests.length > 10) {
                currentStats.recentTests = currentStats.recentTests.slice(0, 10);
            }

            // Save updated statistics
            await chrome.storage.local.set({ stats: currentStats });
            
            sendResponse({ success: true });
        } catch (error) {
            console.error('Failed to save test results:', error);
            sendResponse({ success: false, error: error.message });
        }
    }

    async handleGetStatistics(sendResponse) {
        try {
            const { stats } = await chrome.storage.local.get(['stats']);
            sendResponse({ success: true, stats: stats || {} });
        } catch (error) {
            console.error('Failed to get statistics:', error);
            sendResponse({ success: false, error: error.message });
        }
    }
}

// Initialize background controller
new BackgroundController();