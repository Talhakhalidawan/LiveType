/**
 * LiveType Speed Tester - Content Script (New Approach)
 * Monitors typing speed in existing page inputs without overlay
 */

class LiveTypeContentScript {
    constructor() {
        this.isActive = false;
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = null;
        this.pauseTime = 0;
        this.totalChars = 0;
        this.correctChars = 0;
        this.errors = 0;
        this.updateInterval = null;
        this.settings = null;
        this.widget = null;
        this.currentInput = null;
        this.originalValue = '';
        
        this.init();
    }

    async init() {
        // Load settings
        await this.loadSettings();
        
        // Set up message listener
        this.setupMessageListener();
        
        // Find and monitor input elements
        this.findInputElements();
        
        console.log('LiveType content script initialized (new approach)');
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

    getDefaultSettings() {
        return {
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

    setupMessageListener() {
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            console.log('Content script received message:', message);
            
            switch (message.action) {
                case 'startTypingTest':
                case 'toggleTypingTest':
                    this.toggleTypingTest();
                    sendResponse({ success: true });
                    break;
                    
                case 'stopTypingTest':
                    this.stopTypingTest();
                    sendResponse({ success: true });
                    break;
                    
                case 'getTestStatus':
                    sendResponse({ 
                        success: true, 
                        isActive: this.isActive,
                        isRunning: this.isRunning 
                    });
                    break;
                    
                default:
                    console.warn('Unknown message action:', message.action);
            }
            
            return true;
        });
    }

    findInputElements() {
        // Find all text inputs, textareas, and contenteditable elements
        const inputs = document.querySelectorAll(
            'input[type="text"], input[type="email"], input[type="search"], ' +
            'textarea, [contenteditable="true"], [contenteditable=""]'
        );
        
        console.log(`Found ${inputs.length} input elements on page`);
        
        inputs.forEach(input => {
            // Add data attribute for identification
            if (!input.dataset.livetypeId) {
                input.dataset.livetypeId = Math.random().toString(36).substr(2, 9);
            }
        });
    }

    toggleTypingTest() {
        if (this.isActive) {
            this.stopMonitoring();
        } else {
            this.startMonitoring();
        }
    }

    startMonitoring() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.showWidget();
        this.attachInputListeners();
        
        console.log('Started monitoring page inputs');
    }

    stopMonitoring() {
        if (!this.isActive) return;
        
        this.stopTypingTest();
        this.isActive = false;
        this.detachInputListeners();
        this.hideWidget();
        
        console.log('Stopped monitoring page inputs');
    }

    attachInputListeners() {
        const inputs = document.querySelectorAll(
            'input[type="text"], input[type="email"], input[type="search"], ' +
            'textarea, [contenteditable="true"], [contenteditable=""]'
        );
        
        inputs.forEach(input => {
            input.addEventListener('focus', this.handleInputFocus.bind(this));
            input.addEventListener('input', this.handleInputChange.bind(this));
            input.addEventListener('blur', this.handleInputBlur.bind(this));
        });
    }

    detachInputListeners() {
        const inputs = document.querySelectorAll(
            'input[type="text"], input[type="email"], input[type="search"], ' +
            'textarea, [contenteditable="true"], [contenteditable=""]'
        );
        
        inputs.forEach(input => {
            input.removeEventListener('focus', this.handleInputFocus.bind(this));
            input.removeEventListener('input', this.handleInputChange.bind(this));
            input.removeEventListener('blur', this.handleInputBlur.bind(this));
        });
    }

    handleInputFocus(e) {
        this.currentInput = e.target;
        this.originalValue = this.getInputValue(this.currentInput);
        
        // Start test if not already running
        if (!this.isRunning) {
            this.startTypingTest();
        }
        
        console.log('Input focused:', this.currentInput.dataset.livetypeId);
    }

    handleInputChange(e) {
        if (!this.currentInput || !this.isRunning) return;
        
        const currentValue = this.getInputValue(this.currentInput);
        const previousValue = this.originalValue;
        
        // Calculate changes
        const addedChars = currentValue.length - previousValue.length;
        
        if (addedChars > 0) {
            // User added characters
            this.totalChars += addedChars;
            this.correctChars += addedChars; // For simplicity, assume correct
        } else if (addedChars < 0) {
            // User deleted characters (backspace)
            this.totalChars = Math.max(0, this.totalChars + addedChars);
        }
        
        this.originalValue = currentValue;
        
        // Update metrics if we have enough characters
        if (this.totalChars >= this.settings.test.minCharsForMetrics) {
            this.updateMetrics();
        }
    }

    handleInputBlur(e) {
        // Don't stop the test, just note that input lost focus
        console.log('Input blurred:', e.target.dataset.livetypeId);
    }

    getInputValue(input) {
        if (input.tagName === 'TEXTAREA' || input.tagName === 'INPUT') {
            return input.value;
        } else if (input.isContentEditable) {
            return input.textContent;
        }
        return '';
    }

    startTypingTest() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.isPaused = false;
        this.startTime = performance.now();
        this.pauseTime = 0;
        this.totalChars = 0;
        this.correctChars = 0;
        this.errors = 0;

        // Update widget
        this.updateWidgetStatus('running', 'Monitoring typing...');
        
        // Start metrics update interval
        this.updateInterval = setInterval(() => {
            this.updateMetrics();
        }, this.settings.test.updateInterval);

        console.log('Typing test started - monitoring page input');
    }

    stopTypingTest() {
        if (!this.isRunning) return;

        this.isRunning = false;
        this.isPaused = false;

        // Clear update interval
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }

        // Calculate final results
        const results = this.calculateResults();
        
        // Show final results in widget
        this.showFinalResults(results);
        
        // Save results
        this.saveResults(results);

        console.log('Typing test stopped', results);
    }

    togglePause() {
        if (!this.isRunning) return;

        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.pauseTime = performance.now();
            this.updateWidgetStatus('paused', 'Test paused');
            
            if (this.updateInterval) {
                clearInterval(this.updateInterval);
                this.updateInterval = null;
            }
        } else {
            const pauseDuration = performance.now() - this.pauseTime;
            this.startTime += pauseDuration;
            this.updateWidgetStatus('running', 'Test resumed');
            
            this.updateInterval = setInterval(() => {
                this.updateMetrics();
            }, this.settings.test.updateInterval);
        }
    }

    resetTest() {
        this.stopTypingTest();
        
        // Reset counters
        this.totalChars = 0;
        this.correctChars = 0;
        this.errors = 0;
        this.originalValue = this.currentInput ? this.getInputValue(this.currentInput) : '';
        
        // Reset widget
        this.updateWidgetStatus('ready', 'Ready to start');
        this.updateWidgetMetrics({ wpm: 0, cpm: 0, accuracy: 0 });

        console.log('Typing test reset');
    }

    calculateResults() {
        if (!this.startTime) {
            return { wpm: 0, cpm: 0, accuracy: 0, timeElapsed: 0 };
        }

        const currentTime = this.isPaused ? this.pauseTime : performance.now();
        const timeElapsed = (currentTime - this.startTime) / 1000 / 60; // minutes
        
        // Calculate WPM (words per minute - standard is 5 characters per word)
        const wordsTyped = this.correctChars / 5;
        const wpm = timeElapsed > 0 ? wordsTyped / timeElapsed : 0;
        
        // Calculate CPM (characters per minute)
        const cpm = timeElapsed > 0 ? this.correctChars / timeElapsed : 0;
        
        // Calculate accuracy
        const accuracy = this.totalChars > 0 ? (this.correctChars / this.totalChars) * 100 : 0;

        return {
            wpm,
            cpm,
            accuracy,
            timeElapsed: timeElapsed * 60, // seconds
            totalChars: this.totalChars,
            correctChars: this.correctChars,
            errors: this.errors
        };
    }

    updateMetrics() {
        if (!this.isRunning || this.isPaused) return;

        const results = this.calculateResults();
        this.updateWidgetMetrics(results);
    }

    // Widget methods
    showWidget() {
        if (this.widget) {
            this.hideWidget();
        }

        this.widget = this.createWidget();
        document.body.appendChild(this.widget);
        
        console.log('Widget shown');
    }

    hideWidget() {
        if (this.widget) {
            this.widget.remove();
            this.widget = null;
            console.log('Widget hidden');
        }
    }

    createWidget() {
        const widget = document.createElement('div');
        widget.className = 'livetype-widget';
        widget.innerHTML = `
            <div class="livetype-widget-header">
                <div class="livetype-widget-title">LiveType</div>
                <div class="livetype-widget-controls">
                    <button class="livetype-widget-btn" id="minimizeBtn" title="Minimize">−</button>
                    <button class="livetype-widget-btn" id="pauseBtn" title="Pause/Resume">⏸</button>
                    <button class="livetype-widget-btn" id="resetBtn" title="Reset">⟲</button>
                    <button class="livetype-widget-btn" id="closeBtn" title="Close">×</button>
                </div>
            </div>
            <div class="livetype-metrics">
                <div class="livetype-metric">
                    <div class="livetype-metric-label">WPM</div>
                    <div class="livetype-metric-value" id="wpmValue">--</div>
                </div>
                <div class="livetype-metric">
                    <div class="livetype-metric-label">CPM</div>
                    <div class="livetype-metric-value" id="cpmValue">--</div>
                </div>
                <div class="livetype-metric">
                    <div class="livetype-metric-label">Accuracy</div>
                    <div class="livetype-metric-value" id="accuracyValue">--</div>
                </div>
            </div>
            <div class="livetype-status">
                <div class="livetype-status-indicator"></div>
                <div class="livetype-status-text" id="statusText">Ready to start</div>
            </div>
        `;
        
        // Add event listeners
        this.setupWidgetEvents(widget);
        
        return widget;
    }

    setupWidgetEvents(widget) {
        const minimizeBtn = widget.querySelector('#minimizeBtn');
        const pauseBtn = widget.querySelector('#pauseBtn');
        const resetBtn = widget.querySelector('#resetBtn');
        const closeBtn = widget.querySelector('#closeBtn');

        minimizeBtn.addEventListener('click', () => this.toggleMinimize());
        pauseBtn.addEventListener('click', () => this.togglePause());
        resetBtn.addEventListener('click', () => this.resetTest());
        closeBtn.addEventListener('click', () => this.stopMonitoring());
    }

    toggleMinimize() {
        if (!this.widget) return;
        
        const isMinimized = this.widget.classList.contains('minimized');
        
        if (isMinimized) {
            this.widget.classList.remove('minimized');
            this.widget.querySelector('#minimizeBtn').textContent = '−';
        } else {
            this.widget.classList.add('minimized');
            this.widget.querySelector('#minimizeBtn').textContent = '+';
        }
    }

    updateWidgetStatus(status, text) {
        if (!this.widget) return;
        
        const indicator = this.widget.querySelector('.livetype-status-indicator');
        const statusText = this.widget.querySelector('#statusText');
        
        indicator.className = `livetype-status-indicator ${status}`;
        statusText.textContent = text;
    }

    updateWidgetMetrics(results) {
        if (!this.widget) return;
        
        const wpmValue = this.widget.querySelector('#wpmValue');
        const cpmValue = this.widget.querySelector('#cpmValue');
        const accuracyValue = this.widget.querySelector('#accuracyValue');
        
        wpmValue.textContent = results.wpm > 0 ? Math.round(results.wpm) : '--';
        cpmValue.textContent = results.cpm > 0 ? Math.round(results.cpm) : '--';
        accuracyValue.textContent = results.accuracy > 0 ? `${Math.round(results.accuracy)}%` : '--%';
    }

    showFinalResults(results) {
        if (!this.widget) return;
        
        this.updateWidgetStatus('complete', 'Test complete!');
        
        // Show results for a few seconds, then reset
        setTimeout(() => {
            if (this.widget) {
                this.updateWidgetStatus('ready', 'Ready to start');
            }
        }, 3000);
    }

    async saveResults(results) {
        try {
            await chrome.runtime.sendMessage({
                action: 'saveTestResults',
                results: results
            });
        } catch (error) {
            console.error('Failed to save results:', error);
        }
    }
}

// Initialize content script when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new LiveTypeContentScript();
    });
} else {
    new LiveTypeContentScript();
}