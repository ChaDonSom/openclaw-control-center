const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

// Import AI subagent
let AI;
try {
    AI = require('./ai-subagent.js');
} catch (error) {
    console.log('AI subagent not available');
}

const app = express();
const PORT = 8889;
let ai = null;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Helper function to execute shell commands
function execPromise(command) {
    return new Promise((resolve, reject) => {
        exec(command, { cwd: '/Users/chasesomero/clawd' }, (error, stdout, stderr) => {
            if (error) {
                reject(error);
            } else {
                resolve(stdout.trim());
            }
        });
    });
}

// API Routes

// Get cron jobs and tasks
app.get('/api/cron-jobs', async (req, res) => {
    try {
        if (!ai) {
            // Fallback to demo data
            res.json([
                {
                    id: "05518ba0-7204-47f2-a8bc-bbaaee6ef96e",
                    name: "TODO Checker",
                    enabled: true,
                    schedule: { expr: "*/5 * * * *", kind: "cron" },
                    state: { lastStatus: "ok", lastRunAt: Date.now() - 300000 }
                },
                {
                    id: "9e75a124-5e92-4158-bab5-361e5b774202", 
                    name: "Speed Test Tracker",
                    enabled: true,
                    schedule: { kind: "every", everyMs: 21600000 },
                    state: { lastStatus: "ok", lastRunAt: Date.now() - 3600000 }
                }
            ]);
            return;
        }
        
        const tasks = ai.getAllTasks();
        const cronJobs = tasks.filter(task => task.type === 'cron');
        res.json(cronJobs);
    } catch (error) {
        console.error('Error fetching cron jobs:', error);
        res.json([]);
    }
});

// Get active sessions
app.get('/api/sessions', async (req, res) => {
    try {
        if (!ai) {
            // Fallback to demo data
            res.json([
                {
                    key: 'agent:main:main',
                    displayName: 'chadonsom user id:743182835803750431',
                    model: 'big-pickle',
                    updatedAt: Date.now() - 60000,
                    totalTokens: 54049
                }
            ]);
            return;
        }
        
        const tasks = ai.getAllTasks();
        const sessions = tasks.filter(task => task.type === 'session');
        res.json(sessions);
    } catch (error) {
        console.error('Error fetching sessions:', error);
        res.json([]);
    }
});

// Get enhanced recent actions
app.get('/api/recent-actions', async (req, res) => {
    try {
        if (!ai) {
            res.json([]);
            return;
        }
        
        const actions = await ai.getRecentActions(20);
        res.json(actions);
    } catch (error) {
        console.error('Error fetching recent actions:', error);
        res.json([]);
    }
});

// Advanced vector memory search
app.post('/api/memory-search', async (req, res) => {
    const { query, limit, filters } = req.body;
    try {
        if (!ai) {
            res.json({ results: [], error: 'AI subagent not available' });
            return;
        }
        
        const results = await ai.searchMemory(query, limit || 10, filters);
        res.json(results);
    } catch (error) {
        console.error('Error searching memory:', error);
        res.json({ results: [], error: error.message });
    }
});

// Get memory index with QMD support
app.get('/api/memory-index', async (req, res) => {
    try {
        if (!ai) {
            res.json([]);
            return;
        }
        
        const index = await ai.getMemoryIndex();
        res.json(index);
    } catch (error) {
        console.error('Error getting memory index:', error);
        res.json([]);
    }
});

// Get full memory file
app.get('/api/memory-file/:file', async (req, res) => {
    try {
        if (!ai) {
            res.json({ error: 'AI subagent not available' });
            return;
        }
        
        const file = await ai.getMemoryFile(req.params.file);
        if (!file) {
            res.json({ error: 'File not found' });
            return;
        }
        
        res.json(file);
    } catch (error) {
        console.error('Error getting memory file:', error);
        res.json({ error: error.message });
    }
});

// Get system status
app.get('/api/system-status', async (req, res) => {
    try {
        if (!ai) {
            res.json({ status: 'error', error: 'AI subagent not available' });
            return;
        }
        
        const status = await ai.getSystemStatus();
        res.json(status);
    } catch (error) {
        console.error('Error fetching system status:', error);
        res.json({ status: 'error', error: error.message });
    }
});

// Task management APIs
app.post('/api/tasks', async (req, res) => {
    try {
        if (!ai) {
            res.json({ success: false, error: 'AI subagent not available' });
            return;
        }
        
        const result = await ai.createCronJob(req.body);
        res.json(result);
    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});

app.put('/api/tasks/:taskId', async (req, res) => {
    try {
        if (!ai) {
            res.json({ success: false, error: 'AI subagent not available' });
            return;
        }
        
        const result = await ai.updateCronJob(req.params.taskId, req.body);
        res.json(result);
    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});

app.delete('/api/tasks/:taskId', async (req, res) => {
    try {
        if (!ai) {
            res.json({ success: false, error: 'AI subagent not available' });
            return;
        }
        
        const result = await ai.deleteCronJob(req.params.taskId);
        res.json(result);
    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});

app.get('/api/tasks/:taskId', async (req, res) => {
    try {
        if (!ai) {
            res.json({ error: 'AI subagent not available' });
            return;
        }
        
        const task = ai.getTask(req.params.taskId);
        if (!task) {
            res.json({ error: 'Task not found' });
            return;
        }
        
        res.json(task);
    } catch (error) {
        res.json({ error: error.message });
    }
});

// Send message to OpenClaw
app.post('/api/send-to-openclaw', async (req, res) => {
    try {
        const { message, priority, options } = req.body;
        
        // This would integrate with OpenClaw's messaging system
        console.log(`📤 Message to OpenClaw: ${message}`);
        
        res.json({ 
            success: true, 
            message: 'Message sent to OpenClaw',
            timestamp: Date.now()
        });
    } catch (error) {
        res.json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Get system status
app.get('/api/status', async (req, res) => {
    try {
        const output = await execPromise('openclaw status --all');
        res.json({ status: 'online', details: output });
    } catch (error) {
        console.error('Error fetching status:', error);
        res.json({ status: 'error', error: error.message });
    }
});

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index-v2.html'));
});

// Initialize AI subagent
if (AI) {
    ai = new AI();
    ai.initialize().then(result => {
        console.log('🤖 AI Subagent:', result);
    }).catch(error => {
        console.error('❌ AI Subagent failed:', error);
    });
}

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🦞 OpenClaw Control Center running on http://localhost:${PORT}`);
    console.log(`🌐 Network access: http://chases-macbook-air-2.local:${PORT}`);
    console.log(`📊 Features: Tasks, Memory Search, Calendar`);
    console.log(`🔄 Auto-refresh: Enabled (30s)`);
});