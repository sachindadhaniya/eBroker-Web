/**
 * test_w06d_followers_privacy_validation.js
 *
 * Automated verification suite for TASK W06D:
 * Agent Followers Privacy & PII Minimization
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT_DIR = path.resolve(__dirname, '..');
const ADMIN_DIR = path.resolve(ROOT_DIR, '..', 'Ebroker-Admin');
const APP_DIR = path.resolve(ROOT_DIR, '..', 'ebroker-app-code');

let totalTests = 0;
let passedTests = 0;

function runTest(testName, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  [PASS] Test ${totalTests}: ${testName}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] Test ${totalTests}: ${testName}`);
    console.error(`         ${err.message}`);
  }
}

console.log('\n======================================================');
console.log('   Running W06D Followers Privacy Verification Suite  ');
console.log('======================================================\n');

// 1. AgentApiController in backend minimizes PII via maskEmail
runTest('AgentApiController masks follower email addresses', () => {
  const controllerPath = path.join(ADMIN_DIR, 'app/Http/Controllers/Api/AgentApiController.php');
  assert.ok(fs.existsSync(controllerPath), 'AgentApiController.php must exist');
  const content = fs.readFileSync(controllerPath, 'utf8');
  assert.ok(content.includes('HelperService::maskEmail($follower->email)'), 'getAgentDashboardFollowersData must mask email addresses');
});

// 2. HelperService defines maskEmail
runTest('HelperService defines maskEmail method for privacy protection', () => {
  const servicePath = path.join(ADMIN_DIR, 'app/Services/HelperService.php');
  assert.ok(fs.existsSync(servicePath), 'HelperService.php must exist');
  const content = fs.readFileSync(servicePath, 'utf8');
  assert.ok(content.includes('public static function maskEmail(?string $email): string'), 'HelperService must declare maskEmail');
});

// 3. AgentFollowers.jsx handles masked email gracefully
runTest('AgentFollowers.jsx renders privacy badge for masked emails', () => {
  const componentPath = path.join(ROOT_DIR, 'src/components/agent/AgentFollowers.jsx');
  assert.ok(fs.existsSync(componentPath), 'AgentFollowers.jsx must exist');
  const content = fs.readFileSync(componentPath, 'utf8');
  assert.ok(content.includes('email.includes("*")'), 'AgentFollowers must detect masked email');
  assert.ok(content.includes('font-mono'), 'AgentFollowers must render masked email with protected styling');
});

// 4. Flutter model compatibility (ebroker-app-code)
runTest('Flutter AgentFollowerModel preserves email parsing compatibility', () => {
  const modelPath = path.join(APP_DIR, 'lib/ui/screens/agent_dashboard/models/agent_follower_model.dart');
  assert.ok(fs.existsSync(modelPath), 'agent_follower_model.dart must exist');
  const content = fs.readFileSync(modelPath, 'utf8');
  assert.ok(content.includes("email: json['email']?.toString() ?? ''"), 'AgentFollowerModel must safely parse email string');
});

// 5. W05C Agent Follow regression validation
runTest('W05C Agent Follow components and hooks remain intact', () => {
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/hooks/useFollowAgent.js')), 'useFollowAgent must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/components/agent/FollowAgentButton.jsx')), 'FollowAgentButton must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/components/dashboard/AgentFollowersCard.jsx')), 'AgentFollowersCard must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/components/user/UserFollowings.jsx')), 'UserFollowings must exist');
});

console.log('------------------------------------------------------');
console.log(`  Tests Passed: ${passedTests} / ${totalTests}`);
console.log('------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
} else {
  console.log('ALL W06D VALIDATION CHECKS PASSED!\n');
}
