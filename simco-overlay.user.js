// ==UserScript==
// @name         SimCo Bot Overlay
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Control panel overlay for SimCo automation bot
// @author       dr1vr
// @match        https://www.simcompanies.com/*
// @match        https://simcompanies.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @connect      localhost
// @connect      127.0.0.1
// ==/UserScript==

(function() {
    'use strict';

    const API_URL = 'http://localhost:5002';
    let isExpanded = true;
    let lastStatus = null;

    // Add CSS styles
    GM_addStyle(`
        #simco-overlay {
            position: fixed;
            top: 10px;
            right: 10px;
            width: 320px;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            border: 2px solid #0f3460;
            border-radius: 12px;
            font-family: 'Segoe UI', Tahoma, sans-serif;
            font-size: 13px;
            color: #e0e0e0;
            z-index: 999999;
            box-shadow: 0 8px 32px rgba(0,0,0,0.4);
            overflow: hidden;
            transition: all 0.3s ease;
        }

        #simco-overlay.collapsed {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            cursor: pointer;
        }

        #simco-overlay.collapsed .overlay-content {
            display: none;
        }

        #simco-overlay.collapsed .overlay-header {
            padding: 12px;
            border-radius: 50%;
        }

        .overlay-header {
            background: linear-gradient(90deg, #0f3460 0%, #1a1a2e 100%);
            padding: 12px 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #0f3460;
        }

        .overlay-title {
            font-weight: bold;
            font-size: 14px;
            color: #00d4ff;
            text-shadow: 0 0 10px rgba(0,212,255,0.5);
        }

        .overlay-toggle {
            cursor: pointer;
            font-size: 18px;
            color: #888;
            transition: color 0.2s;
        }

        .overlay-toggle:hover {
            color: #00d4ff;
        }

        .overlay-content {
            padding: 15px;
        }

        .status-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #0f346033;
        }

        .status-label {
            color: #888;
        }

        .status-value {
            font-weight: bold;
            color: #00d4ff;
        }

        .status-value.money {
            color: #4ade80;
        }

        .status-value.warning {
            color: #fbbf24;
        }

        .status-value.error {
            color: #f87171;
        }

        .status-indicator {
            display: inline-block;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            margin-right: 8px;
            animation: pulse 2s infinite;
        }

        .status-indicator.online {
            background: #4ade80;
            box-shadow: 0 0 10px #4ade80;
        }

        .status-indicator.offline {
            background: #f87171;
            animation: none;
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }

        .action-buttons {
            display: flex;
            gap: 8px;
            margin-top: 15px;
            flex-wrap: wrap;
        }

        .action-btn {
            flex: 1;
            min-width: 80px;
            padding: 8px 12px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            font-weight: bold;
            transition: all 0.2s;
        }

        .action-btn:hover {
            transform: translateY(-2px);
        }

        .action-btn.primary {
            background: linear-gradient(135deg, #0f3460 0%, #00d4ff 100%);
            color: white;
        }

        .action-btn.success {
            background: linear-gradient(135deg, #065f46 0%, #10b981 100%);
            color: white;
        }

        .action-btn.warning {
            background: linear-gradient(135deg, #78350f 0%, #f59e0b 100%);
            color: white;
        }

        .action-btn.danger {
            background: linear-gradient(135deg, #7f1d1d 0%, #ef4444 100%);
            color: white;
        }

        .action-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }

        .activity-log {
            margin-top: 15px;
            padding: 10px;
            background: #0a0a15;
            border-radius: 6px;
            max-height: 100px;
            overflow-y: auto;
            font-size: 11px;
            font-family: monospace;
        }

        .activity-log .log-entry {
            padding: 2px 0;
            color: #888;
        }

        .activity-log .log-entry.success {
            color: #4ade80;
        }

        .activity-log .log-entry.error {
            color: #f87171;
        }

        .progress-bar {
            height: 4px;
            background: #0f3460;
            border-radius: 2px;
            margin-top: 5px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #00d4ff 0%, #4ade80 100%);
            transition: width 0.5s ease;
        }

        .mini-icon {
            font-size: 24px;
        }
    `);

    // Create overlay HTML
    const overlay = document.createElement('div');
    overlay.id = 'simco-overlay';
    overlay.innerHTML = `
        <div class="overlay-header">
            <span class="overlay-title">
                <span class="status-indicator offline" id="status-dot"></span>
                <span id="header-text">SimCo Bot</span>
            </span>
            <span class="overlay-toggle" id="toggle-btn">−</span>
        </div>
        <div class="overlay-content">
            <div class="status-row">
                <span class="status-label">Status</span>
                <span class="status-value" id="bot-status">Connecting...</span>
            </div>
            <div class="status-row">
                <span class="status-label">Cash</span>
                <span class="status-value money" id="bot-cash">$0</span>
            </div>
            <div class="status-row">
                <span class="status-label">Power Stock</span>
                <span class="status-value" id="bot-power">0</span>
            </div>
            <div class="status-row">
                <span class="status-label">Sell Progress</span>
                <span class="status-value" id="bot-progress">0%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
            </div>
            <div class="status-row">
                <span class="status-label">Cycle</span>
                <span class="status-value" id="bot-cycle">#0</span>
            </div>
            <div class="status-row">
                <span class="status-label">Uptime</span>
                <span class="status-value" id="bot-uptime">0h</span>
            </div>

            <div class="action-buttons">
                <button class="action-btn primary" id="btn-refresh" title="Force refresh status">↻ Refresh</button>
                <button class="action-btn success" id="btn-sell" title="Sell power now">💰 Sell Now</button>
                <button class="action-btn warning" id="btn-pause" title="Pause/Resume bot">⏸ Pause</button>
            </div>

            <div class="activity-log" id="activity-log">
                <div class="log-entry">Waiting for bot connection...</div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    // Elements
    const statusDot = document.getElementById('status-dot');
    const headerText = document.getElementById('header-text');
    const botStatus = document.getElementById('bot-status');
    const botCash = document.getElementById('bot-cash');
    const botPower = document.getElementById('bot-power');
    const botProgress = document.getElementById('bot-progress');
    const progressFill = document.getElementById('progress-fill');
    const botCycle = document.getElementById('bot-cycle');
    const botUptime = document.getElementById('bot-uptime');
    const activityLog = document.getElementById('activity-log');
    const toggleBtn = document.getElementById('toggle-btn');

    // Toggle collapse
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isExpanded = !isExpanded;
        overlay.classList.toggle('collapsed', !isExpanded);
        toggleBtn.textContent = isExpanded ? '−' : '+';
        headerText.innerHTML = isExpanded ? '<span class="status-indicator ' + (lastStatus ? 'online' : 'offline') + '" id="status-dot"></span>SimCo Bot' : '🤖';
    });

    overlay.addEventListener('click', () => {
        if (!isExpanded) {
            isExpanded = true;
            overlay.classList.remove('collapsed');
            toggleBtn.textContent = '−';
        }
    });

    // Log helper
    function addLog(message, type = '') {
        const entry = document.createElement('div');
        entry.className = 'log-entry ' + type;
        entry.textContent = new Date().toLocaleTimeString() + ' ' + message;
        activityLog.insertBefore(entry, activityLog.firstChild);
        if (activityLog.children.length > 50) {
            activityLog.removeChild(activityLog.lastChild);
        }
    }

    // Fetch status from bot
    function fetchStatus() {
        GM_xmlhttpRequest({
            method: 'GET',
            url: API_URL + '/status',
            timeout: 5000,
            onload: function(response) {
                try {
                    const data = JSON.parse(response.responseText);
                    lastStatus = data;
                    updateUI(data);
                    statusDot.className = 'status-indicator online';
                } catch(e) {
                    console.error('Parse error:', e);
                    setOffline();
                }
            },
            onerror: function() {
                setOffline();
            },
            ontimeout: function() {
                setOffline();
            }
        });
    }

    function setOffline() {
        statusDot.className = 'status-indicator offline';
        botStatus.textContent = 'Offline';
        botStatus.className = 'status-value error';
        lastStatus = null;
    }

    function updateUI(data) {
        // Status
        botStatus.textContent = data.status || 'Running';
        botStatus.className = 'status-value' + (data.status === 'Running' ? '' : ' warning');

        // Cash
        const cash = data.cash || 0;
        botCash.textContent = '$' + cash.toLocaleString();

        // Power stock
        const power = data.power_stock || 0;
        const powerM = (power / 1000000).toFixed(2);
        botPower.textContent = powerM + 'M units';

        // Progress to 10M sell threshold
        const threshold = 10000000;
        const progress = Math.min(100, (power / threshold) * 100);
        botProgress.textContent = progress.toFixed(1) + '%';
        progressFill.style.width = progress + '%';

        if (progress >= 100) {
            botProgress.className = 'status-value success';
            addLog('Ready to sell!', 'success');
        }

        // Cycle
        botCycle.textContent = '#' + (data.cycle || 0);

        // Uptime
        const uptime = data.uptime_hours || 0;
        botUptime.textContent = uptime.toFixed(1) + 'h';

        // Activity
        if (data.last_activity) {
            addLog(data.last_activity);
        }
    }

    // Send command to bot
    function sendCommand(cmd, params = {}) {
        addLog('Sending: ' + cmd + '...');
        GM_xmlhttpRequest({
            method: 'POST',
            url: API_URL + '/command',
            data: JSON.stringify({ command: cmd, ...params }),
            headers: { 'Content-Type': 'application/json' },
            timeout: 10000,
            onload: function(response) {
                try {
                    const data = JSON.parse(response.responseText);
                    addLog(data.message || 'Command sent', data.success ? 'success' : 'error');
                    fetchStatus();
                } catch(e) {
                    addLog('Command failed', 'error');
                }
            },
            onerror: function() {
                addLog('Connection error', 'error');
            }
        });
    }

    // Button handlers
    document.getElementById('btn-refresh').addEventListener('click', () => {
        fetchStatus();
        addLog('Refreshing...');
    });

    document.getElementById('btn-sell').addEventListener('click', () => {
        if (confirm('Force sell power now?')) {
            sendCommand('sell_now');
        }
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
        sendCommand('toggle_pause');
    });

    // Initial fetch and polling
    fetchStatus();
    setInterval(fetchStatus, 5000);

    addLog('Overlay loaded');
})();
