// Pomodoro Timer Functionality
class PomodoroTimer {
    constructor() {
        this.workTime = 25 * 60; // 25 minutes in seconds
        this.shortBreakTime = 5 * 60; // 5 minutes in seconds
        this.longBreakTime = 15 * 60; // 15 minutes in seconds
        this.currentTime = this.workTime;
        this.isRunning = false;
        this.isPaused = false;
        this.interval = null;
        this.currentMode = 'work';
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateDisplay();
    }

    initializeElements() {
        this.minutesEl = document.getElementById('timer-minutes');
        this.secondsEl = document.getElementById('timer-seconds');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.workModeBtn = document.getElementById('work-mode');
        this.shortBreakModeBtn = document.getElementById('short-break-mode');
        this.longBreakModeBtn = document.getElementById('long-break-mode');
        this.statusText = document.getElementById('status-text');
        this.intentionInput = document.getElementById('intention-input');
        this.intentionText = document.getElementById('intention-text');
        this.intentionDisplay = document.getElementById('intention-display');
        this.intentionInputContainer = document.getElementById('intention-input-container');
        this.currentIntention = '';
    }

    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.workModeBtn.addEventListener('click', () => this.setMode('work'));
        this.shortBreakModeBtn.addEventListener('click', () => this.setMode('short-break'));
        this.longBreakModeBtn.addEventListener('click', () => this.setMode('long-break'));
        this.intentionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !this.isRunning && !this.isPaused) {
                this.start();
            }
        });
    }

    setMode(mode) {
        if (this.isRunning) return;
        
        this.currentMode = mode;
        this.updateModeButtons();
        
        switch(mode) {
            case 'work':
                this.currentTime = this.workTime;
                this.statusText.textContent = 'Ready to focus!';
                break;
            case 'short-break':
                this.currentTime = this.shortBreakTime;
                this.statusText.textContent = 'Time for a short break!';
                break;
            case 'long-break':
                this.currentTime = this.longBreakTime;
                this.statusText.textContent = 'Time for a long break!';
                break;
        }
        
        this.updateDisplay();
    }

    updateModeButtons() {
        this.workModeBtn.classList.remove('active');
        this.shortBreakModeBtn.classList.remove('active');
        this.longBreakModeBtn.classList.remove('active');
        
        switch(this.currentMode) {
            case 'work':
                this.workModeBtn.classList.add('active');
                break;
            case 'short-break':
                this.shortBreakModeBtn.classList.add('active');
                break;
            case 'long-break':
                this.longBreakModeBtn.classList.add('active');
                break;
        }
    }

    start() {
        if (this.isPaused) {
            this.isPaused = false;
        } else {
            this.isRunning = true;
            // Capture intention when starting (not resuming)
            this.currentIntention = this.intentionInput.value.trim();
            if (this.currentIntention) {
                this.intentionText.textContent = this.currentIntention;
                this.intentionDisplay.classList.remove('hidden');
                this.intentionInputContainer.classList.add('hidden');
            }
        }
        
        this.startBtn.disabled = true;
        this.startBtn.textContent = 'Start';
        this.pauseBtn.disabled = false;
        this.statusText.textContent = this.currentMode === 'work' ? 'Focus time!' : 'Break time!';
        
        this.interval = setInterval(() => {
            if (this.currentTime > 0) {
                this.currentTime--;
                this.updateDisplay();
            } else {
                this.complete();
            }
        }, 1000);
    }

    pause() {
        this.isPaused = true;
        this.isRunning = false;
        clearInterval(this.interval);
        this.startBtn.disabled = false;
        this.startBtn.textContent = 'Resume';
        this.pauseBtn.disabled = true;
        this.statusText.textContent = 'Paused';
    }

    reset() {
        this.isRunning = false;
        this.isPaused = false;
        clearInterval(this.interval);
        this.startBtn.disabled = false;
        this.startBtn.textContent = 'Start';
        this.pauseBtn.disabled = true;
        
        // Reset intention display
        this.intentionDisplay.classList.add('hidden');
        this.intentionInputContainer.classList.remove('hidden');
        this.currentIntention = '';
        this.intentionInput.value = '';
        
        switch(this.currentMode) {
            case 'work':
                this.currentTime = this.workTime;
                this.statusText.textContent = 'Ready to focus!';
                break;
            case 'short-break':
                this.currentTime = this.shortBreakTime;
                this.statusText.textContent = 'Time for a short break!';
                break;
            case 'long-break':
                this.currentTime = this.longBreakTime;
                this.statusText.textContent = 'Time for a long break!';
                break;
        }
        
        this.updateDisplay();
    }

    complete() {
        clearInterval(this.interval);
        this.isRunning = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        
        // Play notification sound (using Web Audio API)
        this.playNotification();
        
        // Auto-switch to break after work, or back to work after break
        if (this.currentMode === 'work') {
            this.statusText.textContent = 'Work session complete! Take a break.';
            setTimeout(() => {
                this.setMode('short-break');
            }, 2000);
        } else {
            this.statusText.textContent = 'Break complete! Ready to work.';
            setTimeout(() => {
                this.setMode('work');
            }, 2000);
        }
    }

    playNotification() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    updateDisplay() {
        const minutes = Math.floor(this.currentTime / 60);
        const seconds = this.currentTime % 60;
        
        this.minutesEl.textContent = minutes.toString().padStart(2, '0');
        this.secondsEl.textContent = seconds.toString().padStart(2, '0');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const timer = new PomodoroTimer();
});

