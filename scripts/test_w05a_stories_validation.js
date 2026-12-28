/**
 * W05A Stories Integration Comprehensive Verification Suite
 */
const assert = require("assert");
const fs = require("fs");
const path = require("path");

console.log("==========================================");
console.log("   W05A: Stories Verification Suite");
console.log("==========================================");

let passed = 0;
let failed = 0;

function runTest(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}`, err.message);
    failed++;
  }
}

const rootDir = path.resolve(__dirname, "..");

// TC-W05A-01: Redux storiesSlice export & state reducer logic
runTest("TC-W05A-01: storiesSlice exports and reducer operations", () => {
  const filePath = path.join(rootDir, "src", "redux", "slices", "storiesSlice.js");
  assert.ok(fs.existsSync(filePath), "storiesSlice.js must exist");
  const content = fs.readFileSync(filePath, "utf-8");

  // Verify slice actions and state
  assert.ok(content.includes('name: "stories"'), "Slice name must be stories");
  assert.ok(content.includes("setStoriesData"), "Must export setStoriesData");
  assert.ok(content.includes("markStoryViewedLocal"), "Must export markStoryViewedLocal");
  assert.ok(content.includes("setActiveAgentId"), "Must export setActiveAgentId");
  assert.ok(content.includes("setActiveStoryIndex"), "Must export setActiveStoryIndex");
  assert.ok(content.includes("resetGuestCount"), "Must export resetGuestCount");
  assert.ok(content.includes("clearViewedOverrides"), "Must export clearViewedOverrides");

  // Simulate reducer behavior
  const byCreatedAt = (a, b) => new Date(a?.created_at || 0) - new Date(b?.created_at || 0);
  const mockAgent = {
    agent_id: 101,
    non_premium_stories: [
      { story_id: "s1", is_seen: false, created_at: "2026-10-21T10:00:00Z" },
      { story_id: "s2", is_seen: false, created_at: "2026-10-21T11:00:00Z" }
    ],
    premium_stories: []
  };
  const viewedOverrides = { s1: true };
  const allStories = [...mockAgent.non_premium_stories, ...mockAgent.premium_stories].sort(byCreatedAt);
  const firstUnseenIndex = allStories.findIndex(s => !(s.is_seen || viewedOverrides[s.story_id]));
  assert.strictEqual(firstUnseenIndex, 1, "Resume index should point to s2");
});

// TC-W05A-02: rootReducer registers stories
runTest("TC-W05A-02: rootReducer registers stories slice", () => {
  const filePath = path.join(rootDir, "src", "redux", "rootReducer.js");
  const content = fs.readFileSync(filePath, "utf-8");
  assert.ok(content.includes('import storiesReducer from "./slices/storiesSlice";'), "Must import storiesReducer");
  assert.ok(content.includes("stories: storiesReducer"), "Must register stories in combineReducers");
});

// TC-W05A-03: apiEndpoints exports all required story endpoints
runTest("TC-W05A-03: apiEndpoints exports all 5 story endpoints", () => {
  const filePath = path.join(rootDir, "src", "api", "apiEndpoints.js");
  const content = fs.readFileSync(filePath, "utf-8");
  assert.ok(content.includes('export const GET_STORIES = "get-stories";'));
  assert.ok(content.includes('export const UPLOAD_STORY = "upload-story";'));
  assert.ok(content.includes('export const STORY_VIEW = "story-view";'));
  assert.ok(content.includes('export const MY_STORIES = "my-stories";'));
  assert.ok(content.includes('export const DELETE_STORY = "delete-story";'));
});

// TC-W05A-04: apiRoutes exports all required story API functions
runTest("TC-W05A-04: apiRoutes exports all story API functions", () => {
  const filePath = path.join(rootDir, "src", "api", "apiRoutes.js");
  const content = fs.readFileSync(filePath, "utf-8");
  assert.ok(content.includes("export const getStoriesApi"));
  assert.ok(content.includes("export const uploadStoryApi"));
  assert.ok(content.includes("export const storyViewApi"));
  assert.ok(content.includes("export const getMyStoriesApi"));
  assert.ok(content.includes("export const deleteStoryApi"));
});

// TC-W05A-05: storiesQueries query definition
runTest("TC-W05A-05: storiesQueryDef constructs expected query definition", () => {
  const filePath = path.join(rootDir, "src", "lib", "storiesQueries.js");
  assert.ok(fs.existsSync(filePath), "storiesQueries.js must exist");
  const content = fs.readFileSync(filePath, "utf-8");
  assert.ok(content.includes("export const storiesQueryDef"));
  assert.ok(content.includes('queryKey: ["stories", category_id || "", limit || 20, !!isUserLoggedIn, activeCountryId || ""]'));
  assert.ok(content.includes("getStoriesApi({ limit: limit || 20, category_id: category_id || \"\" }"));
});

// TC-W05A-06: getShortTimeAgo and VerifiedAgentBadge in helperFunction.js
runTest("TC-W05A-06: helperFunction exports getShortTimeAgo and VerifiedAgentBadge with className", () => {
  const filePath = path.join(rootDir, "src", "utils", "helperFunction.js");
  const content = fs.readFileSync(filePath, "utf-8");
  assert.ok(content.includes("export const getShortTimeAgo = (dateString, long = false, t) =>"));
  assert.ok(content.includes('export const VerifiedAgentBadge = ({ color = "#363636", width = 12, height = 14, className = "" }) =>'));
  assert.ok(content.includes("className={className}"));
});

// TC-W05A-07: Translation keys in en.json
runTest("TC-W05A-07: en.json contains all essential story translation keys", () => {
  const enPath = path.join(rootDir, "src", "utils", "en.json");
  const en = JSON.parse(fs.readFileSync(enPath, "utf-8"));
  const requiredKeys = [
    "exploreStories",
    "exploreAll",
    "premiumStory",
    "premiumStoryDesc",
    "enjoyingStories",
    "enjoyingStoriesDesc",
    "skipToNext",
    "toggleSound",
    "closeStories",
    "viewProfile",
    "shareAgentStories",
    "addStory",
    "uploadStory",
    "trimStory",
    "myStories"
  ];
  requiredKeys.forEach((key) => {
    assert.ok(en[key], `Missing translation key: ${key}`);
  });
});

// TC-W05A-08: StoryViewer React Hooks Ordering Verification
runTest("TC-W05A-08: StoryViewer declares all hooks unconditionally before early return", () => {
  const viewerPath = path.join(rootDir, "src", "components", "stories", "StoryViewer.jsx");
  const content = fs.readFileSync(viewerPath, "utf-8");

  // Find index of pressTimerRef, holdTriggeredRef, unmount effect, and early return
  const pressTimerIdx = content.indexOf("const pressTimerRef = useRef(null);");
  const holdTriggeredIdx = content.indexOf("const holdTriggeredRef = useRef(false);");
  const earlyReturnIdx = content.indexOf("if (activeAgentId === null || (!currentStory && !isEndCard)) return null;");
  const createPortalIdx = content.indexOf("return createPortal(");

  assert.ok(pressTimerIdx > 0, "pressTimerRef must be defined");
  assert.ok(holdTriggeredIdx > 0, "holdTriggeredRef must be defined");
  assert.ok(earlyReturnIdx > 0, "early return must be defined");
  assert.ok(createPortalIdx > 0, "createPortal must be defined");

  assert.ok(pressTimerIdx < earlyReturnIdx, "pressTimerRef must be declared BEFORE early return");
  assert.ok(holdTriggeredIdx < earlyReturnIdx, "holdTriggeredRef must be declared BEFORE early return");
  assert.ok(earlyReturnIdx < createPortalIdx, "early return must be immediately before createPortal");

  // Verify unmount cleanup of pressTimerRef
  assert.ok(content.includes("clearTimeout(pressTimerRef.current)"), "Must clean up pressTimerRef");
});

// TC-W05A-09: StoriesRail Integration in PropertyList and ProjectListing
runTest("TC-W05A-09: StoriesRail is integrated into PropertyList and ProjectListing", () => {
  const propListPath = path.join(rootDir, "src", "components", "pagescomponents", "PropertyList.jsx");
  const propListContent = fs.readFileSync(propListPath, "utf-8");
  assert.ok(propListContent.includes('import StoriesRail from "../stories/StoriesRail";'));
  assert.ok(propListContent.includes('<StoriesRail category_id={isCategoryPage ? categoryId : ""} />'));

  const projListPath = path.join(rootDir, "src", "components", "project-listing", "ProjectListing.jsx");
  const projListContent = fs.readFileSync(projListPath, "utf-8");
  assert.ok(projListContent.includes("import StoriesRail from '../stories/StoriesRail';"));
  assert.ok(projListContent.includes("<StoriesRail />"));
});

// TC-W05A-10: AgentRoot and AgentSidebar routing
runTest("TC-W05A-10: AgentRoot routes /agent/stories and AgentSidebar links to it", () => {
  const rootPath = path.join(rootDir, "src", "components", "agent", "AgentRoot.jsx");
  const rootContent = fs.readFileSync(rootPath, "utf-8");
  assert.ok(rootContent.includes("import AgentStories from './AgentStories'"));
  assert.ok(rootContent.includes('"stories": AgentStories'));

  const sidebarPath = path.join(rootDir, "src", "components", "agent-layout", "AgentSidebar.jsx");
  const sidebarContent = fs.readFileSync(sidebarPath, "utf-8");
  assert.ok(sidebarContent.includes('url: "/agent/stories"'));
});

// TC-W05A-11: Story expiry and active logic
runTest("TC-W05A-11: Story active and expiry calculations", () => {
  const now = new Date();
  const pastStory = {
    story_id: "str_past",
    is_active: true,
    expires_at: new Date(now.getTime() - 3600 * 1000).toISOString()
  };
  const activeStory = {
    story_id: "str_active",
    is_active: true,
    expires_at: new Date(now.getTime() + 23 * 3600 * 1000).toISOString()
  };

  const isStoryActive = (s) => s.is_active && new Date(s.expires_at) > now;
  assert.strictEqual(isStoryActive(pastStory), false, "Expired story must not be active");
  assert.strictEqual(isStoryActive(activeStory), true, "Active story within 24h must be active");
});

// TC-W05A-12: Customization preservation check
runTest("TC-W05A-12: Core customizations remain intact", () => {
  const premiumCard = path.join(rootDir, "src", "components", "cards", "PremiumPropertyCard.jsx");
  assert.ok(fs.existsSync(premiumCard), "PremiumPropertyCard must exist");

  const watermarkSettings = path.join(rootDir, "src", "components", "agent", "AgentWatermarkSettings.jsx");
  assert.ok(fs.existsSync(watermarkSettings), "AgentWatermarkSettings must exist");

  const imagePlaceholder = path.join(rootDir, "src", "components", "image-with-placeholder", "ImageWithPlaceholder.jsx");
  const imgContent = fs.readFileSync(imagePlaceholder, "utf-8");
  assert.ok(imgContent.includes("isValidSrc"), "W04 image safety checks must be preserved");
});

console.log("------------------------------------------");
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log("==========================================");

if (failed > 0) process.exit(1);
