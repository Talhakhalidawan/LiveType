/**
 * LiveType Speed Tester - Popup JavaScript
 * Handles popup interactions and communication with background script
 */

class PopupController {
    constructor() {
        this.elements = {
            startBtn: document.getElementById('startTestBtn'),
            optionsBtn: document.getElementById('optionsBtn'),
            aboutBtn: document.getElementById('aboutBtn'),
            lastWpm: document.getElementById('lastWpm'),
            bestWpm: document.getElementById('bestWpm'),
            totalTests: document.getElementById('totalTests')
        };
        
        this.init();
    }

    async init() {
        // Bind event listeners
        this.bindEvents();
        
        // Load and display statistics
        await this.loadStatistics();
        
        // Check if test is active
        await this.checkTestStatus();
    }

    bindEvents() {
        // Start test button
        this.elements.startBtn.addEventListener('click', () => {
            this.startTypingMonitoring();
        });

        // Options button
        this.elements.optionsBtn.addEventListener('click', () => {
            chrome.runtime.openOptionsPage();
            window.close();
        });

        // About button
        this.elements.aboutBtn.addEventListener('click', () => {
            this.showAbout();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                this.startTypingMonitoring();
            }
        });
    }

    async startTypingMonitoring() {
        try {
            // Add loading state
            this.setLoadingState(true);
            
            // Get current active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab) {
                throw new Error('No active tab found');
            }

            // Send message to content script to start monitoring
            await chrome.tabs.sendMessage(tab.id, {
                action: 'startTypingTest'
            });

            // Close popup
            window.close();
            
        } catch (error) {
            console.error('Failed to start typing monitoring:', error);
            this.showError('Failed to start monitoring. Refresh the page and try again.');
            this.setLoadingState(false);
        }
    }

    async loadStatistics() {
        try {
            // Get statistics from storage
            const stats = await chrome.storage.local.get([
                'lastWpm', 
                'bestWpm', 
                'totalTests',
                'recentTests'
            ]);

            // Update UI with statistics
            this.elements.lastWpm.textContent = stats.lastWpm || '--';
            this.elements.bestWpm.textContent = stats.bestWpm || '--';
            this.elements.totalTests.textContent = stats.totalTests || 0;

            // Add animation to stats
            this.animateStats();
            
        } catch (error) {
            console.error('Failed to load statistics:', error);
        }
    }

    async checkTestStatus() {
        try {
            // Check if there's an active test
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (tab) {
                const response = await chrome.tabs.sendMessage(tab.id, {
                    action: 'getTestStatus'
                });
                
                if (response && response.isActive) {
                    this.updateForActiveMonitoring();
                }
            }
        } catch (error) {
            // Content script might not be loaded, which is fine
            console.log('Content script not available:', error.message);
        }
    }

    updateForActiveMonitoring() {
        this.elements.startBtn.textContent = 'Monitoring Active';
        this.elements.startBtn.disabled = true;
        this.elements.startBtn.classList.add('btn-disabled');
    }

    setLoadingState(isLoading) {
        if (isLoading) {
            this.elements.startBtn.classList.add('loading');
            this.elements.startBtn.innerHTML = '<span class="btn-icon">⏳</span>Starting...';
            this.elements.startBtn.disabled = true;
        } else {
            this.elements.startBtn.classList.remove('loading');
            this.elements.startBtn.innerHTML = '<span class="btn-icon">▶️</span>Start Test';
            this.elements.startBtn.disabled = false;
        }
    }

    animateStats() {
        const statValues = document.querySelectorAll('.stat-value');
        statValues.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(10px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.3s ease';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    showError(message) {
        // Create error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.innerHTML = `
            <div class="error-content">
                <span class="error-icon">⚠️</span>
                <span class="error-message">${message}</span>
            </div>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Remove after 3 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 3000);
    }

    showAbout() {
        const aboutDiv = document.createElement('div');
        aboutDiv.className = 'about-modal';
        aboutDiv.innerHTML = `
            <div class="about-content">
                <h3>LiveType Speed Tester</h3>
                <p>Professional real-time typing speed measurement with precision timing.</p>
                <div class="about-features">
                    <div class="about-feature">
                        <span class="feature-icon">⚡</span>
                        <span>Real-time WPM, CPM, and accuracy tracking</span>
                    </div>
                    <div class="about-feature">
                        <span class="feature-icon">🎯</span>
                        <span>Professional-grade precision timing</span>
                    </div>
                    <div class="about-feature">
                        <span class="feature-icon">🔒</span>
                        <span>100% client-side, no data collection</span>
                    </div>
                    <div class="about-feature">
                        <span class="feature-icon">♿</span>
                        <span>Full accessibility support</span>
                    </div>
                </div>
                <div class="about-actions">
                    <button class="btn btn-primary" onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(aboutDiv);
    }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PopupController();
});

// Add CSS for additional elements
const additionalStyles = `
.error-notification {
    position: fixed;
    top: 16px;
    left: 16px;
    right: 16px;
    background: #fee;
    border: 1px solid #fcc;
    border-radius: 8px;
    padding: 12px;
    z-index: 1000;
    animation: slideIn 0.3s ease;
}

.error-content {
    display: flex;
    align-items: center;
    gap: 8px;
}

.error-message {
    font-size: 12px;
    color: #c33;
}

.about-modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.3s ease;
}

.about-content {
    background: white;
    border-radius: 12px;
    padding: 24px;
    margin: 16px;
    max-width: 300px;
    text-align: center;
}

.about-content h3 {
    margin-bottom: 12px;
    color: var(--text-primary);
}

.about-content p {
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 20px;
}

.about-features {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
}

.about-feature {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    text-align: left;
}

.about-actions {
    display: flex;
    justify-content: center;
}

.btn-disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

@keyframes slideIn {
    from {
        transform: translateY(-100%);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);