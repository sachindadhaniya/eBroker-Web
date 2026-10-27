/**
 * test_w06b_cache_and_playback_validation.js
 *
 * Automated verification suite for TASK W06B:
 * Multi-Country Cache Invalidation & Story Player Enhancements
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT_DIR = path.resolve(__dirname, '..');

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
console.log('   Running W06B Cache & Playback Verification Suite   ');
console.log('======================================================\n');

// 1. Home.jsx imports useActiveCountryId
runTest('Home.jsx imports and binds useActiveCountryId', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'src/components/home/Home.jsx'), 'utf8');
  assert.ok(content.includes('import { useActiveCountryId } from \'@/hooks/useActiveCountryId\';'), 'Home.jsx must import useActiveCountryId');
  assert.ok(content.includes('const activeCountryId = useActiveCountryId();'), 'Home.jsx must instantiate activeCountryId');
});

// 2. Home.jsx queryKeys include activeCountryId
runTest('Home.jsx queryKeys include activeCountryId for country-scoped cache separation', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'src/components/home/Home.jsx'), 'utf8');
  assert.ok(content.includes("['homepageSections', activeLanguage, activeCountryId || \"\"]"), 'homepageSections queryKey must include activeCountryId');
  assert.ok(content.includes("['homepagePropertySections', homepageLocationParams.latitude || \"\", homepageLocationParams.longitude || \"\", homepageLocationParams.radius || \"\", isUserLoggedIn, activeLanguage, activeCountryId || \"\"]"), 'homepagePropertySections queryKey must include activeCountryId');
  assert.ok(content.includes("['homepageProjectSections', homepageLocationParams.latitude || \"\", homepageLocationParams.longitude || \"\", homepageLocationParams.radius || \"\", activeLanguage, activeCountryId || \"\"]"), 'homepageProjectSections queryKey must include activeCountryId');
  assert.ok(content.includes("['homepageOtherSections', homepageLocationParams.latitude || \"\", homepageLocationParams.longitude || \"\", homepageLocationParams.radius || \"\", isUserLoggedIn, activeLanguage, activeCountryId || \"\"]"), 'homepageOtherSections queryKey must include activeCountryId');
  assert.ok(content.includes("['homePageMap', homepageLocationParams.latitude || \"\", homepageLocationParams.longitude || \"\", homepageLocationParams.radius || \"\", activeLanguage, activeCountryId || \"\"]"), 'homePageMap queryKey must include activeCountryId');
  assert.ok(content.includes("['homePageCities', activeLanguage, activeCountryId || \"\"]"), 'homePageCities queryKey must include activeCountryId');
  assert.ok(content.includes("['homeAdBanners', activeCountryId || \"\"]"), 'homeAdBanners queryKey must include activeCountryId');
});

// 3. Header.jsx invalidates cached queries on country change
runTest('Header.jsx invalidates homepage and story queries on country change', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'src/components/layout/Header.jsx'), 'utf8');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['homepageSections'] });"), 'Header.jsx must invalidate homepageSections');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['homepagePropertySections'] });"), 'Header.jsx must invalidate homepagePropertySections');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['homepageProjectSections'] });"), 'Header.jsx must invalidate homepageProjectSections');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['homepageOtherSections'] });"), 'Header.jsx must invalidate homepageOtherSections');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['homePageMap'] });"), 'Header.jsx must invalidate homePageMap');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['homePageCities'] });"), 'Header.jsx must invalidate homePageCities');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['homeAdBanners'] });"), 'Header.jsx must invalidate homeAdBanners');
  assert.ok(content.includes("queryClient.invalidateQueries({ queryKey: ['stories'] });"), 'Header.jsx must invalidate stories');
});

// 4. PropertyList.jsx reacts to activeCountryId
runTest('PropertyList.jsx binds useActiveCountryId and includes it in fetch effects', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'src/components/pagescomponents/PropertyList.jsx'), 'utf8');
  assert.ok(content.includes('import { useActiveCountryId } from "@/hooks/useActiveCountryId";'), 'PropertyList.jsx must import useActiveCountryId');
  assert.ok(content.includes('const activeCountryId = useActiveCountryId();'), 'PropertyList.jsx must read activeCountryId');
  assert.ok(content.includes('[filters, offset, categorySlug, citySlug, sortBy, limit, prevFilters, activeCountryId]'), 'fetchData must depend on activeCountryId');
  assert.ok(content.includes('[filters, router?.isReady, sortBy, activeCountryId]'), 'useEffect must depend on activeCountryId');
});

// 5. ProjectListing.jsx reacts to activeCountryId
runTest('ProjectListing.jsx binds useActiveCountryId and includes it in fetch effect', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'src/components/project-listing/ProjectListing.jsx'), 'utf8');
  assert.ok(content.includes('import { useActiveCountryId } from \'@/hooks/useActiveCountryId\';'), 'ProjectListing.jsx must import useActiveCountryId');
  assert.ok(content.includes('const activeCountryId = useActiveCountryId();'), 'ProjectListing.jsx must read activeCountryId');
  assert.ok(content.includes('[language, latitude, longitude, radius, filters, userData?.id, activeCountryId]'), 'ProjectListing useEffect must depend on activeCountryId');
});

// 6. StoryViewer.jsx error handling and fallback UI
runTest('StoryViewer.jsx implements video onError handling and fallback UI', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'src/components/stories/StoryViewer.jsx'), 'utf8');
  assert.ok(content.includes('const [hasVideoError, setHasVideoError] = useState(false);'), 'StoryViewer.jsx must declare hasVideoError state');
  assert.ok(content.includes('onError={handleVideoError}'), 'video element must attach onError={handleVideoError}');
  assert.ok(content.includes('hasVideoError ? ('), 'StoryViewer must render fallback UI when hasVideoError is true');
  assert.ok(content.includes('handleNext();'), 'Fallback UI must provide a skip/next story button');
});

// 7. en.json contains new story playback error keys
runTest('en.json contains video error translation keys and remains valid JSON', () => {
  const raw = fs.readFileSync(path.join(ROOT_DIR, 'src/utils/en.json'), 'utf8');
  const en = JSON.parse(raw);
  assert.ok(en.videoPlaybackError, 'en.json must define videoPlaybackError');
  assert.ok(en.videoPlaybackErrorDesc, 'en.json must define videoPlaybackErrorDesc');
  assert.ok(en.skipToNext, 'en.json must define skipToNext');
});

// 8. Regression: W05A Stories, W05B Country/Currency, W05C Agent Follow, W05D Drafts
runTest('Regression checks across previous milestones (W05A, W05B, W05C, W05D)', () => {
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/hooks/useActiveCountryId.js')), 'useActiveCountryId must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/hooks/useFormatPrice.js')), 'useFormatPrice must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/hooks/useFollowAgent.js')), 'useFollowAgent must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/redux/slices/countrySlice.js')), 'countrySlice must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/redux/slices/storiesSlice.js')), 'storiesSlice must exist');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/utils/draftStepHelper.js')), 'draftStepHelper must exist');
});

console.log('------------------------------------------------------');
console.log(`  Tests Passed: ${passedTests} / ${totalTests}`);
console.log('------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
} else {
  console.log('ALL W06B VALIDATION CHECKS PASSED!\n');
}
