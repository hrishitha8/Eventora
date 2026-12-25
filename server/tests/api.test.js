const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { toCsv, escapeCsvCell } = require('../src/utils/csv');
const { escapeRegex } = require('../src/middleware/validate');
const { resolveSafeUploadPath } = require('../src/middleware/upload');
const {
  extractSrvHostname,
  isSrvDnsError,
  formatConnectionError,
} = require('../src/config/db');

describe('Eventora Backend Security & Utility Unit Tests', () => {
  test('escapeCsvCell neutralizes formula injection and escapes quotes', () => {
    assert.equal(escapeCsvCell('=SUM(A1:A2)'), '"\'=SUM(A1:A2)"');
    assert.equal(escapeCsvCell('+cmd|calc'), '"\'+cmd|calc"');
    assert.equal(escapeCsvCell('He said "hi"'), '"He said ""hi"""');
    assert.equal(escapeCsvCell(null), '""');
  });

  test('toCsv generates RFC-4180 compliant output with header row', () => {
    const csv = toCsv(
      [
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
      ],
      [{ name: 'Alice', role: 'Coordinator' }]
    );
    assert.equal(csv, '"Name","Role"\r\n"Alice","Coordinator"');
  });

  test('escapeRegex neutralizes regex metacharacters', () => {
    const escaped = escapeRegex('AI (2026)+.*$');
    assert.equal(escaped, 'AI \\(2026\\)\\+\\.\\*\\$');
  });

  test('resolveSafeUploadPath strips directory traversal segments', () => {
    const resolved = resolveSafeUploadPath('documents', '../../etc/passwd');
    assert.ok(resolved.endsWith('passwd'));
    assert.ok(!resolved.includes('..'));
  });
});

describe('MongoDB DNS SRV Resolution Helpers', () => {
  test('extractSrvHostname returns only host and never leaks credentials', () => {
    const uri = 'mongodb+srv://demoUser:secretPass123@cluster0.example.mongodb.net/eventora?retryWrites=true';
    assert.equal(extractSrvHostname(uri), 'cluster0.example.mongodb.net');
    assert.equal(extractSrvHostname('mongodb://127.0.0.1:27017/eventora'), null);
    assert.equal(extractSrvHostname('invalid-uri'), null);
  });

  test('isSrvDnsError detects querySrv ECONNREFUSED and DNS failures', () => {
    const srvErr = Object.assign(new Error('querySrv ECONNREFUSED _mongodb._tcp.cluster0.example.mongodb.net'), {
      code: 'ECONNREFUSED',
    });
    assert.equal(isSrvDnsError(srvErr), true);
    assert.equal(isSrvDnsError(new Error('bad auth: authentication failed')), false);
  });

  test('formatConnectionError returns clear actionable message without exposing credentials', () => {
    const uri = 'mongodb+srv://adminUser:SuperSecret!@cluster0.example.mongodb.net/eventora';
    const srvErr = Object.assign(new Error(`querySrv ECONNREFUSED _mongodb._tcp.cluster0.example.mongodb.net`), {
      code: 'ECONNREFUSED',
    });
    const formatted = formatConnectionError(srvErr, uri);
    assert.match(formatted, /DNS SRV lookup failed/);
    assert.match(formatted, /DNS_SERVERS/);
    assert.ok(!formatted.includes('SuperSecret!'));
    assert.ok(!formatted.includes('adminUser'));

    const authErr = new Error('bad auth mongodb+srv://adminUser:SuperSecret!@cluster0.example.mongodb.net');
    const authFormatted = formatConnectionError(authErr, uri);
    assert.match(authFormatted, /authentication failed/i);
    assert.ok(!authFormatted.includes('SuperSecret!'));
  });
});

describe('Eventora Express App Load Test', () => {
  test('app initializes with all routes and models without errors', () => {
    const app = require('../src/app');
    assert.equal(typeof app, 'function');
  });
});
