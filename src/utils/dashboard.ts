import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import path from 'path';
import fs from 'fs';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

let botLogs: Array<{
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}> = [];

let botStatus = {
  supabase: false,
  slack: false,
  notion: false,
  isRunning: false
};

// HTML 대시보드
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>API Automation Bot Dashboard</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 20px;
        }
        .container {
          max-width: 1200px;
          margin: 0 auto;
        }
        .header {
          text-align: center;
          color: white;
          margin-bottom: 30px;
        }
        .header h1 {
          font-size: 2.5em;
          margin-bottom: 10px;
        }
        .status-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        .status-card {
          background: white;
          padding: 25px;
          border-radius: 10px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
          transition: transform 0.3s;
        }
        .status-card:hover {
          transform: translateY(-5px);
        }
        .status-card h3 {
          color: #333;
          margin-bottom: 15px;
          font-size: 1.1em;
        }
        .status-indicator {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: bold;
        }
        .dot {
          width: 15px;
          height: 15px;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        .dot.connected {
          background-color: #10b981;
        }
        .dot.disconnected {
          background-color: #ef4444;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .logs-container {
          background: white;
          border-radius: 10px;
          padding: 25px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        .logs-container h2 {
          color: #333;
          margin-bottom: 20px;
          font-size: 1.5em;
        }
        .log-box {
          background: #1e1e1e;
          color: #d4d4d4;
          padding: 20px;
          border-radius: 8px;
          height: 400px;
          overflow-y: auto;
          font-family: 'Courier New', monospace;
          font-size: 13px;
          line-height: 1.6;
        }
        .log-item {
          margin-bottom: 8px;
          padding: 5px;
          border-left: 3px solid #666;
          padding-left: 10px;
        }
        .log-item.info { border-left-color: #3b82f6; }
        .log-item.success {
          border-left-color: #10b981;
          color: #86efac;
        }
        .log-item.warning {
          border-left-color: #f59e0b;
          color: #fcd34d;
        }
        .log-item.error {
          border-left-color: #ef4444;
          color: #fca5a5;
        }
        .timestamp {
          color: #888;
          font-size: 0.9em;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🤖 API Automation Bot</h1>
          <p>Real-time Dashboard</p>
        </div>

        <div class="status-grid">
          <div class="status-card">
            <h3>Supabase</h3>
            <div class="status-indicator">
              <div class="dot disconnected" id="supabase-dot"></div>
              <span id="supabase-text">Disconnected</span>
            </div>
          </div>
          <div class="status-card">
            <h3>Slack</h3>
            <div class="status-indicator">
              <div class="dot disconnected" id="slack-dot"></div>
              <span id="slack-text">Disconnected</span>
            </div>
          </div>
          <div class="status-card">
            <h3>Notion</h3>
            <div class="status-indicator">
              <div class="dot disconnected" id="notion-dot"></div>
              <span id="notion-text">Disconnected</span>
            </div>
          </div>
        </div>

        <div class="logs-container">
          <h2>📋 Live Logs</h2>
          <div class="log-box" id="logBox">
            <div class="log-item info">
              <span class="timestamp">[System]</span> Waiting for bot logs...
            </div>
          </div>
        </div>
      </div>

      <script>
        const ws = new WebSocket('ws://' + window.location.host);
        const logBox = document.getElementById('logBox');

        ws.onmessage = (event) => {
          const data = JSON.parse(event.data);

          if (data.type === 'log') {
            addLog(data.message, data.logType);
          } else if (data.type === 'status') {
            updateStatus(data.status);
          }
        };

        function addLog(message, logType = 'info') {
          const now = new Date().toLocaleTimeString();
          const logItem = document.createElement('div');
          logItem.className = 'log-item ' + logType;
          logItem.innerHTML = \`<span class="timestamp">[\${now}]</span> \${message}\`;
          logBox.appendChild(logItem);
          logBox.scrollTop = logBox.scrollHeight;

          // Keep only last 100 logs
          while (logBox.children.length > 100) {
            logBox.removeChild(logBox.firstChild);
          }
        }

        function updateStatus(status) {
          ['supabase', 'slack', 'notion'].forEach(service => {
            const dot = document.getElementById(service + '-dot');
            const text = document.getElementById(service + '-text');
            if (status[service]) {
              dot.classList.remove('disconnected');
              dot.classList.add('connected');
              text.textContent = 'Connected';
            } else {
              dot.classList.remove('connected');
              dot.classList.add('disconnected');
              text.textContent = 'Disconnected';
            }
          });
        }

        // Initial message
        addLog('Dashboard connected! Waiting for bot updates...', 'info');
      </script>
    </body>
    </html>
  `);
});

// API endpoints
app.get('/api/status', (req, res) => {
  res.json(botStatus);
});

app.get('/api/logs', (req, res) => {
  res.json(botLogs);
});

// WebSocket handlers
wss.on('connection', (ws) => {
  console.log('Client connected to dashboard');
  
  // Send current status
  ws.send(JSON.stringify({
    type: 'status',
    status: botStatus
  }));

  // Send recent logs
  botLogs.slice(-20).forEach(log => {
    ws.send(JSON.stringify({
      type: 'log',
      message: log.message,
      logType: log.type
    }));
  });
});

// Export functions to be used by bot
export function broadcastLog(message: string, logType: 'info' | 'success' | 'warning' | 'error' = 'info') {
  const timestamp = new Date().toISOString();
  const logEntry = { timestamp, message, type: logType };
  botLogs.push(logEntry);

  // Send to all connected clients
  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(JSON.stringify({
        type: 'log',
        message,
        logType
      }));
    }
  });
}

export function updateBotStatus(status: typeof botStatus) {
  botStatus = { ...botStatus, ...status };
  
  // Broadcast status update
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify({
        type: 'status',
        status: botStatus
      }));
    }
  });
}

export function startServer(port: number = 3000) {
  server.listen(port, () => {
    console.log(`\n📊 Dashboard available at http://localhost:${port}\n`);
  });
}
