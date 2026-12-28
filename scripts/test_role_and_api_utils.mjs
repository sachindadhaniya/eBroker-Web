import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getApiBaseUrl, getApiHost } from '../src/utils/apiBase.js';
import { sanitizeHtml } from '../src/utils/sanitizeHtml.js';
import {
  canAccessRoleProgram,
  getLockedExclusiveRole,
  getRoleDisplayName,
  normalizeExclusiveRole,
} from '../src/utils/roleExclusivity.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}:`, err.message);
    failed++;
  }
}

console.log('🧪 Starting Web Utils & Single-Role Policy Test Suite...');

test('apiBase normalizes trailing slashes and avoids double /api', () => {
  const prev = process.env.NEXT_PUBLIC_API_URL;
  try {
    delete process.env.NEXT_PUBLIC_API_URL;
    assert.equal(getApiHost(), '');
    assert.equal(getApiBaseUrl(), '/api');

    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com/';
    assert.equal(getApiHost(), 'https://api.example.com');
    assert.equal(getApiBaseUrl(), 'https://api.example.com/api');

    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com/api/';
    assert.equal(getApiHost(), 'https://api.example.com');
    assert.equal(getApiBaseUrl(), 'https://api.example.com/api');
  } finally {
    if (prev === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = prev;
    }
  }
});

test('fresh buyer can access every exclusive partner onboarding program', () => {
  const freshBuyer = { id: 10, name: 'Buyer', is_agent: false, is_builder: false, is_agency: false };
  assert.equal(getLockedExclusiveRole(freshBuyer), null);
  for (const role of ['owner', 'agent', 'agency', 'builder', 'builder_team']) {
    assert.equal(canAccessRoleProgram(freshBuyer, role), true, `${role} should be accessible to fresh buyer`);
  }
});

test('single-role policy enforces strict exclusivity for active, pending, and locked_role accounts', () => {
  const agent = { is_agent: 1 };
  assert.equal(getLockedExclusiveRole(agent), 'agent');
  assert.equal(canAccessRoleProgram(agent, 'agent'), true);
  for (const other of ['owner', 'agency', 'builder', 'builder_team']) {
    assert.equal(canAccessRoleProgram(agent, other), false);
  }

  const pendingAgency = { become_agency_status: 'pending' };
  assert.equal(getLockedExclusiveRole(pendingAgency), 'agency');
  assert.equal(canAccessRoleProgram(pendingAgency, 'agency'), true);
  assert.equal(canAccessRoleProgram(pendingAgency, 'agent'), false);

  const builder = { is_builder: true };
  assert.equal(getLockedExclusiveRole(builder), 'builder');
  assert.equal(canAccessRoleProgram(builder, 'builder'), true);
  assert.equal(canAccessRoleProgram(builder, 'owner'), false);

  const teamMember = { is_builder_team: 1 };
  assert.equal(getLockedExclusiveRole(teamMember), 'builder_team');
  assert.equal(canAccessRoleProgram(teamMember, 'builder_team'), true);
  assert.equal(canAccessRoleProgram(teamMember, 'builder'), false);

  const owner = { is_owner_locked: true };
  assert.equal(getLockedExclusiveRole(owner), 'owner');
  assert.equal(canAccessRoleProgram(owner, 'owner'), true);
  assert.equal(canAccessRoleProgram(owner, 'agent'), false);

  const explicitOverride = { locked_role: 'builder', is_agent: 1 };
  assert.equal(getLockedExclusiveRole(explicitOverride), 'builder');
});

test('normalizeExclusiveRole and getRoleDisplayName handle role aliases cleanly', () => {
  assert.equal(normalizeExclusiveRole('builder_admin'), 'builder');
  assert.equal(normalizeExclusiveRole('builder_staff'), 'builder_team');
  assert.equal(normalizeExclusiveRole('agency_principal'), 'agency');
  assert.equal(getRoleDisplayName('builder_admin'), 'Builder');
  assert.equal(getRoleDisplayName('builder_team'), 'Builder Team');
  assert.equal(getRoleDisplayName('agency_principal'), 'Agency');
  assert.equal(getRoleDisplayName('unknown_role'), 'Buyer');
});

test('no hardcoded 127.0.0.1:8000 or localhost:8000 API host fallbacks remain in pages or src/components', () => {
  const dirsToScan = [path.join(webRoot, 'pages'), path.join(webRoot, 'src', 'components')];
  const fallbackPattern = /\|\|\s*['"]https?:\/\/(?:127\.0\.0\.1|localhost):8000['"]/;
  const offendingFiles = [];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        if (fallbackPattern.test(content)) {
          offendingFiles.push(path.relative(webRoot, full));
        }
      }
    }
  }

  dirsToScan.forEach(walk);
  assert.deepEqual(offendingFiles, []);
});

test('Phase 1 live engines components use configured API clients and expected v1 endpoints', () => {
  const checks = [
    {
      rel: path.join('src', 'components', 'agreements', 'RentAgreementWizardModal.jsx'),
      tokens: ['@/api/axiosMiddleware', 'download-pdf', "responseType: 'blob'", "payment_status !== 'PAID'", 'v1/rent-agreements/verify/'],
    },
    {
      rel: path.join('src', 'components', 'privacy', 'BuyerPrivacyShieldModal.jsx'),
      tokens: ['getApiBaseUrl', 'privacy-shield/call-logs', 'virtual_number'],
    },
    {
      rel: path.join('src', 'components', 'builder', 'TowerStackInventoryMatrix.tsx'),
      tokens: ['getApiBaseUrl', 'inventory-delta'],
    },
    {
      rel: path.join('src', 'components', 'video', 'EmbeddedVideoTourModal.jsx'),
      tokens: ['getApiBaseUrl', 'room-token', 'recording-consent'],
    },
    {
      rel: path.join('pages', 'nri-corner.jsx'),
      tokens: ['getApiBaseUrl', 'EmbeddedVideoTourModal'],
    },
  ];

  for (const item of checks) {
    const fullPath = path.join(webRoot, item.rel);
    assert.equal(fs.existsSync(fullPath), true, `Missing Phase 1 file: ${item.rel}`);
    const source = fs.readFileSync(fullPath, 'utf8');
    for (const token of item.tokens) {
      assert.equal(source.includes(token), true, `${item.rel} must include ${token}`);
    }
  }
});

test('Phase 2 AI & Fintech components use configured API clients and expected v1 endpoints', () => {
  const checks = [
    {
      rel: path.join('src', 'components', 'valuation', 'PropertyValuationCard.jsx'),
      tokens: ['getApiBaseUrl', 'valuation_drivers', 'registered_deed_comps'],
    },
    {
      rel: path.join('src', 'components', 'ai', 'AiSmartMatchModal.jsx'),
      tokens: ['getApiBaseUrl', '/v1/ai/copilot/search'],
    },
    {
      rel: path.join('src', 'components', 'legal', 'AiLegalAuditorModal.jsx'),
      tokens: ['getApiBaseUrl', '/v1/legal/audit-document'],
    },
    {
      rel: path.join('src', 'components', 'negotiation', 'NegotiationOfferRoomModal.jsx'),
      tokens: ['getApiBaseUrl', '/v1/negotiations/rooms'],
    },
    {
      rel: path.join('src', 'components', 'fintech', 'InstantPreApprovalAndEscrowPanel.jsx'),
      tokens: ['@/api/axiosMiddleware', 'v1/mortgage/pre-approve', 'v1/mortgage/aa-consent', 'v1/escrow/splits/preview', 'v1/escrow/splits/execute'],
    },
    {
      rel: path.join('pages', 'ai-fintech-hub.jsx'),
      tokens: ['AiLegalAuditorModal', 'NegotiationOfferRoomModal', 'InstantPreApprovalAndEscrowPanel'],
    },
  ];

  for (const item of checks) {
    const fullPath = path.join(webRoot, item.rel);
    assert.equal(fs.existsSync(fullPath), true, `Missing Phase 2 file: ${item.rel}`);
    const source = fs.readFileSync(fullPath, 'utf8');
    for (const token of item.tokens) {
      assert.equal(source.includes(token), true, `${item.rel} must include ${token}`);
    }
  }
});

test('Phase 3 Global Scale components use configured API clients and expected v1 endpoints', () => {
  const checks = [
    {
      rel: path.join('src', 'components', 'phase3', 'GeoMediaAndArScannerPanel.jsx'),
      tokens: ['getApiBaseUrl', '/v1/trust/geo-media/verify', '/v1/spatial/ar-floorplans'],
    },
    {
      rel: path.join('src', 'components', 'phase3', 'SunlightVastuAndSmartTourPanel.jsx'),
      tokens: ['getApiBaseUrl', '/v1/spatial/sunlight-vastu-simulate', '/v1/smart-tours/passes'],
    },
    {
      rel: path.join('src', 'components', 'phase3', 'GlobalComplianceAndWhiteLabelPanel.jsx'),
      tokens: ['getApiBaseUrl', '/v1/global/compliance/calculate-closing-costs', '/v1/whitelabel/tenants'],
    },
    {
      rel: path.join('pages', 'global-proptech-lab.jsx'),
      tokens: ['GeoMediaAndArScannerPanel', 'SunlightVastuAndSmartTourPanel', 'GlobalComplianceAndWhiteLabelPanel'],
    },
  ];

  for (const item of checks) {
    const fullPath = path.join(webRoot, item.rel);
    assert.equal(fs.existsSync(fullPath), true, `Missing Phase 3 file: ${item.rel}`);
    const source = fs.readFileSync(fullPath, 'utf8');
    for (const token of item.tokens) {
      assert.equal(source.includes(token), true, `${item.rel} must include ${token}`);
    }
  }
});

test('Phase 4 deep integration wires Header nav, WhiteLabelTenantSync in _app, and PropertyProptechActionBar in PropertyDetails', () => {
  const checks = [
    {
      rel: path.join('src', 'components', 'layout', 'Header.jsx'),
      tokens: ['/ai-fintech-hub', '/global-proptech-lab'],
    },
    {
      rel: path.join('pages', '_app.js'),
      tokens: ['WhiteLabelTenantSync'],
    },
    {
      rel: path.join('src', 'components', 'whitelabel', 'WhiteLabelTenantSync.jsx'),
      tokens: ['getApiBaseUrl', '/v1/whitelabel/resolve'],
    },
    {
      rel: path.join('src', 'components', 'property-detail', 'PropertyProptechActionBar.jsx'),
      tokens: ['getApiBaseUrl', '/v1/trust/geo-media/properties/', 'AiLegalAuditorModal', 'NegotiationOfferRoomModal'],
    },
    {
      rel: path.join('src', 'components', 'property-detail', 'PropertyDetails.jsx'),
      tokens: ['PropertyProptechActionBar'],
    },
  ];

  for (const item of checks) {
    const fullPath = path.join(webRoot, item.rel);
    assert.equal(fs.existsSync(fullPath), true, `Missing Phase 4 file: ${item.rel}`);
    const source = fs.readFileSync(fullPath, 'utf8');
    for (const token of item.tokens) {
      assert.equal(source.includes(token), true, `${item.rel} must include ${token}`);
    }
  }
});

test('sanitizeHtml strips slash-prefixed event handlers, svg/style payloads, and server.js confines .well-known', () => {
  const dirty = '<p>Safe</p><img/src=x/onerror=alert(1)><svg onload=alert(2)></svg><style>body{display:none}</style><a href="javascript:alert(3)">x</a>';
  const clean = sanitizeHtml(dirty);
  // DOMPurify parses HTML5 properly: slash-joined `x/onerror=alert(1)` becomes a harmless src value, never an executable onerror attribute.
  assert.equal(/\s+onerror\s*=/i.test(clean), false);
  assert.equal(clean.includes('<svg'), false);
  assert.equal(clean.includes('<style'), false);
  assert.equal(clean.includes('javascript:'), false);
  assert.equal(clean.includes('<p>Safe</p>'), true);

  const serverSrc = fs.readFileSync(path.join(webRoot, 'server.js'), 'utf8');
  assert.equal(serverSrc.includes('wellKnownRoot + path.sep'), true);
});

console.log(`\n========================================`);
console.log(`Web Utils Test Results: ${passed} Passed, ${failed} Failed`);
console.log(`========================================`);

if (failed > 0) {
  process.exit(1);
}
