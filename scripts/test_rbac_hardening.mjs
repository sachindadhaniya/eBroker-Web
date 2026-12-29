import assert from 'node:assert/strict';
import {
  canAccessRole,
  hasCapability,
  hasPermission,
  isSuperAdmin,
  resolveUserRoles,
} from '../src/utils/rbac.js';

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

console.log('🧪 Starting Web RBAC Hardening Regression Test Suite...');

test('isSuperAdmin rejects admin role/type and only trusts explicit super-admin markers', () => {
  // Must reject ambiguous/non-super-admin values
  assert.equal(isSuperAdmin(null), false);
  assert.equal(isSuperAdmin(undefined), false);
  assert.equal(isSuperAdmin({}), false);
  assert.equal(isSuperAdmin({ role: 'admin' }), false);
  assert.equal(isSuperAdmin({ role: 'ADMIN' }), false);
  assert.equal(isSuperAdmin({ type: 'admin' }), false);
  assert.equal(isSuperAdmin({ type: 'ADMIN' }), false);
  assert.equal(isSuperAdmin({ is_super_admin: 'false' }), false);
  assert.equal(isSuperAdmin({ is_super_admin: 0 }), false);
  assert.equal(isSuperAdmin({ is_super_admin: false }), false);

  // Must accept authoritative super-admin markers
  assert.equal(isSuperAdmin({ is_super_admin: true }), true);
  assert.equal(isSuperAdmin({ is_super_admin: 1 }), true);
  assert.equal(isSuperAdmin({ type: 0 }), true);
  assert.equal(isSuperAdmin({ type: '0' }), true);
  assert.equal(isSuperAdmin({ type: 'superadmin' }), true);
  assert.equal(isSuperAdmin({ type: 'super_admin' }), true);
  assert.equal(isSuperAdmin({ role: 'super_admin' }), true);
  assert.equal(isSuperAdmin({ role: 'SUPER_ADMIN' }), true);
  assert.equal(isSuperAdmin({ role: 'superadmin' }), true);
  assert.equal(isSuperAdmin({ role: 'Super Admin' }), true);
});

test('hasPermission accepts true/1/"1" and denies false/0/"0"/missing (nested map & dot-key)', () => {
  const staff = { is_super_admin: false };

  // Nested map
  assert.equal(hasPermission(staff, 'properties', 'read', { properties: { read: true } }), true);
  assert.equal(hasPermission(staff, 'properties', 'read', { properties: { read: 1 } }), true);
  assert.equal(hasPermission(staff, 'properties', 'read', { properties: { read: '1' } }), true);
  assert.equal(hasPermission(staff, 'properties', 'read', { properties: { read: false } }), false);
  assert.equal(hasPermission(staff, 'properties', 'read', { properties: { read: 0 } }), false);
  assert.equal(hasPermission(staff, 'properties', 'read', { properties: { read: '0' } }), false);
  assert.equal(hasPermission(staff, 'properties', 'delete', { properties: { read: 1 } }), false);
  assert.equal(hasPermission(staff, 'properties', 'read', {}), false);

  // Dot-key map
  assert.equal(hasPermission(staff, 'properties', 'read', { 'properties.read': true }), true);
  assert.equal(hasPermission(staff, 'properties', 'read', { 'properties.read': 1 }), true);
  assert.equal(hasPermission(staff, 'properties', 'read', { 'properties.read': '1' }), true);
  assert.equal(hasPermission(staff, 'properties', 'read', { 'properties.read': false }), false);
  assert.equal(hasPermission(staff, 'properties', 'read', { 'properties.read': 0 }), false);
  assert.equal(hasPermission(staff, 'properties', 'read', { 'properties.read': '0' }), false);

  // Array form
  assert.equal(hasPermission(staff, 'leads', 'read', { leads: ['read'] }), true);
  assert.equal(hasPermission(staff, 'leads', 'delete', { leads: ['read'] }), false);

  // Fail-closed when permissions are absent
  assert.equal(hasPermission(staff, 'properties', 'read', null), false);
  assert.equal(hasPermission(staff, 'properties', 'read', undefined), false);

  // Super Admin bypass
  assert.equal(hasPermission({ is_super_admin: true }, 'properties', 'delete', {}), true);
});

test('hasCapability is strictly fail-closed', () => {
  assert.equal(hasCapability({ hold_units: true }, 'hold_units'), true);
  assert.equal(hasCapability({ verify_checkin: true }, 'verify_checkin'), true);

  assert.equal(hasCapability({ hold_units: false }, 'hold_units'), false);
  assert.equal(hasCapability({ hold_units: 0 }, 'hold_units'), false);
  assert.equal(hasCapability({ hold_units: 1 }, 'hold_units'), false);
  assert.equal(hasCapability({}, 'hold_units'), false);
  assert.equal(hasCapability(null, 'hold_units'), false);
  assert.equal(hasCapability(undefined, 'hold_units'), false);
  assert.equal(hasCapability({ hold_units: true }, ''), false);
});

test('resolveUserRoles does not escalate agency_id or properties_count/has_properties alone', () => {
  const memberWithAgencyId = { id: 1, agency_id: 5 };
  assert.equal(resolveUserRoles(memberWithAgencyId).has('agency'), false);
  assert.equal(canAccessRole(memberWithAgencyId, ['agency']), false);

  const agencyAgentTenant = resolveUserRoles(
    { id: 2, agency_id: 5 },
    'agent',
    { type: 'agency', role: 'AGENT' }
  );
  assert.equal(agencyAgentTenant.has('agency'), false);
  assert.equal(agencyAgentTenant.has('agent'), true);

  const agencyPrincipal = { id: 3, is_agency: true };
  assert.equal(resolveUserRoles(agencyPrincipal).has('agency'), true);
  assert.equal(canAccessRole(agencyPrincipal, ['agency']), true);

  const buyerWithProperties = { id: 4, has_properties: true, properties_count: 3 };
  assert.equal(resolveUserRoles(buyerWithProperties).has('owner'), false);
  assert.equal(canAccessRole(buyerWithProperties, ['owner']), false);

  const explicitOwner = { id: 5, is_owner: true };
  assert.equal(resolveUserRoles(explicitOwner).has('owner'), true);
  assert.equal(canAccessRole(explicitOwner, ['owner']), true);
});

console.log(`\n========================================`);
console.log(`RBAC Hardening Test Results: ${passed} Passed, ${failed} Failed`);
console.log(`========================================`);

if (failed > 0) {
  process.exit(1);
}
