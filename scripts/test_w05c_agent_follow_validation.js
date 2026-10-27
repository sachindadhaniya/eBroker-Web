/**
 * test_w05c_agent_follow_validation.js
 *
 * Validation suite for TASK W05C:
 * Official eBroker 1.8.0 Agent Follow Integration.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

let testsPassed = 0;
let testsFailed = 0;

function runTest(name, fn) {
  try {
    fn();
    console.log(`  [PASS] ${name}`);
    testsPassed++;
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    testsFailed++;
  }
}

console.log('=====================================================');
console.log('  TASK W05C Agent Follow Validation Suite');
console.log('=====================================================\n');

const webRoot = path.join(__dirname, '..');

// Suite 1: API Endpoint & Route Contracts
console.log('Suite 1: API Endpoint & Route Contracts');

runTest('apiEndpoints declares follow endpoints', () => {
  const content = fs.readFileSync(path.join(webRoot, 'src/api/apiEndpoints.js'), 'utf8');
  assert(content.includes('TOGGLE_FOLLOW_AGENT = "toggle-follow-agent"'), 'TOGGLE_FOLLOW_AGENT missing');
  assert(content.includes('GET_FOLLOWING_AGENTS = "get-following-agents"'), 'GET_FOLLOWING_AGENTS missing');
  assert(content.includes('AGENT_FOLLOWERS = "agent-dashboard/followers"'), 'AGENT_FOLLOWERS missing');
});

runTest('apiRoutes exports follow API clients', () => {
  const content = fs.readFileSync(path.join(webRoot, 'src/api/apiRoutes.js'), 'utf8');
  assert(content.includes('export const toggleFollowAgentApi ='), 'toggleFollowAgentApi missing');
  assert(content.includes('api.post(apiEndpoints.TOGGLE_FOLLOW_AGENT'), 'toggleFollowAgentApi must POST to TOGGLE_FOLLOW_AGENT');
  assert(content.includes('export const getFollowingAgentsApi ='), 'getFollowingAgentsApi missing');
  assert(content.includes('api.get(apiEndpoints.GET_FOLLOWING_AGENTS'), 'getFollowingAgentsApi must GET GET_FOLLOWING_AGENTS');
  assert(content.includes('export const getAgentFollowersApi ='), 'getAgentFollowersApi missing');
  assert(content.includes('api.get(apiEndpoints.AGENT_FOLLOWERS'), 'getAgentFollowersApi must GET AGENT_FOLLOWERS');
});

// Suite 2: Component & Hook Files Existence
console.log('\nSuite 2: Component & Hook Files Existence');

runTest('useFollowAgent hook file exists', () => {
  const filePath = path.join(webRoot, 'src/hooks/useFollowAgent.js');
  assert(fs.existsSync(filePath), 'src/hooks/useFollowAgent.js must exist');
  const content = fs.readFileSync(filePath, 'utf8');
  assert(content.includes('export const useFollowAgent ='), 'export const useFollowAgent must be present');
  assert(content.includes('toggleFollowAgentApi'), 'useFollowAgent must call toggleFollowAgentApi');
  assert(content.includes('useAuthStatus'), 'useFollowAgent must check useAuthStatus');
});

runTest('FollowAgentButton component exists', () => {
  const filePath = path.join(webRoot, 'src/components/agent/FollowAgentButton.jsx');
  assert(fs.existsSync(filePath), 'FollowAgentButton.jsx must exist');
  const content = fs.readFileSync(filePath, 'utf8');
  assert(content.includes('useFollowAgent'), 'FollowAgentButton must invoke useFollowAgent');
  assert(content.includes('currentUserId'), 'FollowAgentButton must handle currentUserId suppression');
});

runTest('UserFollowings component exists', () => {
  const filePath = path.join(webRoot, 'src/components/user/UserFollowings.jsx');
  assert(fs.existsSync(filePath), 'UserFollowings.jsx must exist');
  const content = fs.readFileSync(filePath, 'utf8');
  assert(content.includes('getFollowingAgentsApi'), 'UserFollowings must call getFollowingAgentsApi');
  assert(content.includes('toggleFollowAgentApi'), 'UserFollowings must call toggleFollowAgentApi to unfollow');
});

runTest('AgentFollowers component exists', () => {
  const filePath = path.join(webRoot, 'src/components/agent/AgentFollowers.jsx');
  assert(fs.existsSync(filePath), 'AgentFollowers.jsx must exist');
  const content = fs.readFileSync(filePath, 'utf8');
  assert(content.includes('getAgentFollowersApi'), 'AgentFollowers must call getAgentFollowersApi');
});

runTest('AgentFollowersCard component exists', () => {
  const filePath = path.join(webRoot, 'src/components/dashboard/AgentFollowersCard.jsx');
  assert(fs.existsSync(filePath), 'AgentFollowersCard.jsx must exist');
  const content = fs.readFileSync(filePath, 'utf8');
  assert(content.includes('/agent/followers'), 'AgentFollowersCard must link to /agent/followers');
});
// Suite 3: Sidebar & Routing Wire-ups
console.log('\nSuite 3: Sidebar & Routing Wire-ups');

runTest('UserSideBar and UserRoot register followings view', () => {
  const sidebar = fs.readFileSync(path.join(webRoot, 'src/components/user/UserSideBar.jsx'), 'utf8');
  assert(sidebar.includes('/user/followings'), 'UserSideBar must contain route /user/followings');

  const root = fs.readFileSync(path.join(webRoot, 'src/components/user/UserRoot.jsx'), 'utf8');
  assert(root.includes('UserFollowings'), 'UserRoot must import UserFollowings');
  assert(root.includes('"followings": UserFollowings'), 'UserRoot must map "followings" tab to UserFollowings');
});

runTest('AgentSidebar and AgentRoot register followers view', () => {
  const sidebar = fs.readFileSync(path.join(webRoot, 'src/components/agent-layout/AgentSidebar.jsx'), 'utf8');
  assert(sidebar.includes('/agent/followers'), 'AgentSidebar must contain route /agent/followers');

  const root = fs.readFileSync(path.join(webRoot, 'src/components/agent/AgentRoot.jsx'), 'utf8');
  assert(root.includes('AgentFollowers'), 'AgentRoot must import AgentFollowers');
  assert(root.includes('"followers": AgentFollowers'), 'AgentRoot must map "followers" tab to AgentFollowers');
});

runTest('NewAgentDashboard integrates AgentFollowersCard and followers count', () => {
  const dashboard = fs.readFileSync(path.join(webRoot, 'src/components/agent/NewAgentDashboard.jsx'), 'utf8');
  assert(dashboard.includes('AgentFollowersCard'), 'NewAgentDashboard must import AgentFollowersCard');
  assert(dashboard.includes('<AgentFollowersCard'), 'NewAgentDashboard must render <AgentFollowersCard');
  assert(dashboard.includes('getAgentFollowersApi'), 'NewAgentDashboard must call getAgentFollowersApi');
});

// Suite 4: Card Integrations
console.log('\nSuite 4: Card Integrations');

runTest('AgentProfileCard integrates follower pill and follow button', () => {
  const content = fs.readFileSync(path.join(webRoot, 'src/components/cards/AgentProfileCard.jsx'), 'utf8');
  assert(content.includes('useFollowAgent'), 'AgentProfileCard must use useFollowAgent');
  assert(content.includes('followersCount'), 'AgentProfileCard must display followersCount');
  assert(content.includes('toggleFollow'), 'AgentProfileCard must invoke toggleFollow');
});

runTest('AgentHorizontalCard integrates follower pill and FollowAgentButton', () => {
  const content = fs.readFileSync(path.join(webRoot, 'src/components/cards/AgentHorizontalCard.jsx'), 'utf8');
  assert(content.includes('FollowAgentButton'), 'AgentHorizontalCard must use FollowAgentButton');
  assert(content.includes('followersCount'), 'AgentHorizontalCard must display followersCount');
});

runTest('OwnerDetailsCard integrates follower count and FollowAgentButton', () => {
  const content = fs.readFileSync(path.join(webRoot, 'src/components/owner-details-card/OwnerDetailsCard.jsx'), 'utf8');
  assert(content.includes('FollowAgentButton'), 'OwnerDetailsCard must use FollowAgentButton');
  assert(content.includes('displayFollowersCount'), 'OwnerDetailsCard must display displayFollowersCount');
});

// Suite 5: Translations
console.log('\nSuite 5: Translations');

runTest('en.json contains follow-related translation keys', () => {
  const content = JSON.parse(fs.readFileSync(path.join(webRoot, 'src/utils/en.json'), 'utf8'));
  const requiredKeys = [
    'follow',
    'unfollow',
    'followers',
    'follower',
    'followings',
    'myFollowers',
    'viewFollowers',
    'totalFollowers',
    'followersCtaDesc',
    'noFollowingsFoundTitle',
    'noFollowingsFoundDescription',
  ];
  for (const key of requiredKeys) {
    assert(content[key] !== undefined, `Missing translation key: ${key}`);
  }
});

// Suite 6: Customization & Milestone Preservation
console.log('\nSuite 6: Customization & Milestone Preservation');

runTest('W05A Stories integration preserved', () => {
  const rootReducer = fs.readFileSync(path.join(webRoot, 'src/redux/rootReducer.js'), 'utf8');
  assert(rootReducer.includes('stories: storiesReducer'), 'rootReducer must still register storiesReducer');
  assert(fs.existsSync(path.join(webRoot, 'src/components/stories/StoriesRail.jsx')), 'StoriesRail must exist');
});


runTest('W05B Country & Currency integration preserved', () => {
  const rootReducer = fs.readFileSync(path.join(webRoot, 'src/redux/rootReducer.js'), 'utf8');
  assert(rootReducer.includes('CountrySettings: countrySlice'), 'rootReducer must still register countrySlice');
  assert(fs.existsSync(path.join(webRoot, 'src/hooks/useFormatPrice.js')), 'useFormatPrice must exist');
  assert(fs.existsSync(path.join(webRoot, 'src/hooks/useActiveCountryId.js')), 'useActiveCountryId must exist');
});

console.log('\n=====================================================');
console.log(`  Tests Passed: ${testsPassed} / ${testsPassed + testsFailed}`);
if (testsFailed > 0) {
  console.log(`  Tests Failed: ${testsFailed}`);
  process.exit(1);
} else {
  console.log('  ALL VALIDATION CHECKS PASSED SUCCESSFULLY!');
  process.exit(0);
}

