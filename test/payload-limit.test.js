const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');
const { jsonParser } = require('../utils/json-body');

const post = (port, body) => new Promise((resolve, reject) => {
    const req = http.request({
        host: '127.0.0.1',
        port,
        method: 'POST',
        path: '/',
        headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) }
    }, res => {
        let data = '';
        res.on('data', chunk => { data += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    req.on('error', reject);
    req.end(body);
});

describe('webhook payload size', () => {
    it('accepts a push payload larger than express.json 100kb default', async () => {
        const app = express();
        let received;
        app.use(jsonParser);
        app.post('/', (req, res) => {
            received = req.body;
            res.sendStatus(200);
        });

        const server = app.listen(0);
        await new Promise(resolve => server.once('listening', resolve));
        try {
            const message = 'x'.repeat(120 * 1024);
            const payload = JSON.stringify({ commits: [{ message }] });
            const { status } = await post(server.address().port, payload);
            assert.equal(status, 200);
            assert.equal(received.commits[0].message.length, message.length);
        } finally {
            await new Promise(resolve => server.close(resolve));
        }
    });
});
