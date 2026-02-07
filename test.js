#!/usr/bin/env node

/**
 * OpenClaw Control Center Test Suite
 * Validates all features and API endpoints
 */

const http = require('http');
const assert = require('assert');
const AI = require('./ai-subagent.js');

// Test counters
let passed = 0;
let failed = 0;

// Helper: Make HTTP request
function makeRequest(options, data = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    resolve({
                        status: res.statusCode,
                        body: body ? JSON.parse(body) : null,
                        headers: res.headers
                    });
                } catch (e) {
                    resolve({
                        status: res.statusCode,
                        body: body,
                        headers: res.headers
                    });
                }
            });
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

// Test function
async function test(name, fn) {
    try {
        await fn();
        console.log(`✅ ${name}`);
        passed++;
    } catch (error) {
        console.log(`❌ ${name}: ${error.message}`);
        failed++;
    }
}

// Run all tests
async function runTests() {
    console.log('\n🧪 OpenClaw Control Center Test Suite\n');

    // ===== AI Subagent Tests =====
    console.log('🤖 AI Subagent Tests');
    
    await test('AI module loads', () => {
        assert(typeof AI === 'function', 'AI is not a constructor');
    });

    await test('AI instance creates', () => {
        const ai = new AI();
        assert(ai instanceof AI, 'Failed to create AI instance');
    });

    await test('AI has initialize method', () => {
        const ai = new AI();
        assert(typeof ai.initialize === 'function', 'No initialize method');
    });

    await test('AI has searchMemory method', () => {
        const ai = new AI();
        assert(typeof ai.searchMemory === 'function', 'No searchMemory method');
    });

    await test('AI has getCapabilities', () => {
        const ai = new AI();
        const caps = ai.getCapabilities();
        assert(caps.memory, 'No memory capability');
        assert(caps.tasks, 'No tasks capability');
        assert(caps.integration, 'No integration capability');
    });

    await test('AI initializes successfully', async () => {
        const ai = new AI();
        const result = await ai.initialize();
        assert(result.status, 'No status in result');
    });

    // ===== API Endpoint Tests =====
    console.log('\n🌐 API Endpoint Tests');

    await test('GET / returns HTML', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/',
            method: 'GET'
        });
        assert(result.status === 200, `Expected 200, got ${result.status}`);
    });

    await test('GET /api/cron-jobs returns array', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/api/cron-jobs',
            method: 'GET'
        });
        assert(result.status === 200, `Expected 200, got ${result.status}`);
        assert(Array.isArray(result.body), 'Response is not an array');
    });

    await test('GET /api/sessions returns array', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/api/sessions',
            method: 'GET'
        });
        assert(result.status === 200, `Expected 200, got ${result.status}`);
        assert(Array.isArray(result.body), 'Response is not an array');
    });

    await test('GET /api/recent-actions returns array', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/api/recent-actions',
            method: 'GET'
        });
        assert(result.status === 200, `Expected 200, got ${result.status}`);
        assert(Array.isArray(result.body), 'Response is not an array');
    });

    await test('GET /api/memory-index returns array', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/api/memory-index',
            method: 'GET'
        });
        assert(result.status === 200, `Expected 200, got ${result.status}`);
        assert(Array.isArray(result.body), 'Response is not an array');
    });

    await test('POST /api/memory-search accepts query', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/api/memory-search',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { query: 'test' });
        assert(result.status === 200, `Expected 200, got ${result.status}`);
        assert(result.body.results !== undefined, 'No results in response');
    });

    await test('GET /api/system-status returns status', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/api/system-status',
            method: 'GET'
        });
        assert(result.status === 200, `Expected 200, got ${result.status}`);
        assert(result.body.status, 'No status field');
    });

    // ===== Features Tests =====
    console.log('\n✨ Features Tests');

    await test('Memory search feature exists', () => {
        const ai = new AI();
        assert(typeof ai.searchMemory === 'function');
    });

    await test('Task management feature exists', () => {
        const ai = new AI();
        assert(typeof ai.getSystemStatus === 'function');
    });

    await test('GitHub remote configured', async () => {
        const { exec } = require('child_process');
        const result = await new Promise(resolve => {
            exec('git remote -v', { cwd: '/Users/chasesomero/clawd-control-center' }, (e, stdout) => {
                resolve(stdout.includes('github.com'));
            });
        });
        assert(result, 'GitHub remote not configured');
    });

    await test('Git commits present', async () => {
        const { exec } = require('child_process');
        const result = await new Promise(resolve => {
            exec('git log --oneline | head -1', { cwd: '/Users/chasesomero/clawd-control-center' }, (e, stdout) => {
                resolve(stdout.trim().length > 0);
            });
        });
        assert(result, 'No git commits found');
    });

    // ===== Integration Tests =====
    console.log('\n🔗 Integration Tests');

    await test('OpenClaw integration ready', async () => {
        const ai = new AI();
        const status = await ai.getSystemStatus();
        assert(status.status === 'running', 'System not running');
    });

    await test('Server is accessible', async () => {
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8889,
            path: '/api/cron-jobs',
            method: 'GET'
        });
        assert(result.status === 200, 'Server not accessible');
    });

    // ===== Summary =====
    console.log('\n' + '='.repeat(50));
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📊 Total: ${passed + failed}`);
    console.log('='.repeat(50) + '\n');

    if (failed === 0) {
        console.log('🎉 All tests passed!');
        process.exit(0);
    } else {
        console.log(`⚠️  ${failed} test(s) failed`);
        process.exit(1);
    }
}

// Run tests
runTests().catch(error => {
    console.error('Test execution error:', error);
    process.exit(1);
});