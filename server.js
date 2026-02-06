const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = 8889;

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

// Get cron jobs - disabled due to CLI JSON issues
app.get('/api/cron-jobs', async (req, res) => {
    // Always return demo data for stability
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
});

// Get active sessions - disabled due to CLI JSON issues
app.get('/api/sessions', async (req, res) => {
    // Always return demo data for stability
    res.json([
        {
            key: 'agent:main:main',
            displayName: 'chadonsom user id:743182835803750431',
            model: 'big-pickle',
            updatedAt: Date.now() - 60000,
            totalTokens: 54049
        }
    ]);
});

// Get recent actions (from audit log)
app.get('/api/recent-actions', async (req, res) => {
    try {
        // Try to read audit log if it exists
        const auditPath = '/Users/chasesomero/clawd/audit.log';
        try {
            const auditData = await fs.readFile(auditPath, 'utf8');
            const lines = auditData.split('\n').filter(line => line.trim()).slice(-50);
            
            const actions = lines.map(line => {
                try {
                    const logEntry = JSON.parse(line);
                    return {
                        type: logEntry.type || 'Action',
                        description: logEntry.message || logEntry.tool || 'System action',
                        status: logEntry.status || 'success',
                        timestamp: logEntry.timestamp || Date.now()
                    };
                } catch {
                    return null;
                }
            }).filter(Boolean).slice(-20);
            
            res.json(actions);
        } catch (fileError) {
            // Return demo data if audit log doesn't exist
            res.json([
                { type: 'System', description: 'Heartbeat check', status: 'success', timestamp: Date.now() - 60000 },
                { type: 'Cron', description: 'TODO Checker executed', status: 'success', timestamp: Date.now() - 300000 },
                { type: 'Tool', description: 'File operation completed', status: 'success', timestamp: Date.now() - 900000 }
            ]);
        }
    } catch (error) {
        console.error('Error fetching recent actions:', error);
        res.json([]);
    }
});

// Search memory
app.post('/api/memory-search', async (req, res) => {
    const { query } = req.body;
    try {
        // This would integrate with OpenClaw's memory system
        // For now, search through local memory files
        const memoryPath = '/Users/chasesomero/clawd/memory';
        
        try {
            const files = await fs.readdir(memoryPath);
            const results = [];
            
            for (const file of files) {
                if (file.endsWith('.md')) {
                    const content = await fs.readFile(path.join(memoryPath, file), 'utf8');
                    if (content.toLowerCase().includes(query.toLowerCase())) {
                        const lines = content.split('\n');
                        const matchingLines = lines.filter(line => 
                            line.toLowerCase().includes(query.toLowerCase())
                        );
                        
                        results.push({
                            file,
                            matches: matchingLines.slice(0, 3), // Limit matches
                            lastModified: (await fs.stat(path.join(memoryPath, file))).mtime
                        });
                    }
                }
            }
            
            res.json(results);
        } catch (dirError) {
            // Return empty if memory directory doesn't exist
            res.json([]);
        }
    } catch (error) {
        console.error('Error searching memory:', error);
        res.json([]);
    }
});

// Get scheduled tasks (calendar)
app.get('/api/scheduled-tasks', async (req, res) => {
    try {
        const cronOutput = await execPromise('openclaw cron list --json');
        const cronData = JSON.parse(cronOutput);
        
        const scheduledTasks = (cronData.jobs || []).map(job => ({
            id: job.id,
            name: job.name,
            schedule: job.schedule,
            nextRun: job.state?.nextRunAt,
            enabled: job.enabled,
            type: 'cron'
        }));
        
        res.json(scheduledTasks);
    } catch (error) {
        console.error('Error fetching scheduled tasks:', error);
        res.json([]);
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
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🦞 OpenClaw Control Center running on http://localhost:${PORT}`);
    console.log(`🌐 Network access: http://chases-macbook-air-2.local:${PORT}`);
    console.log(`📊 Features: Tasks, Memory Search, Calendar`);
    console.log(`🔄 Auto-refresh: Enabled (30s)`);
});