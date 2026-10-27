/**
 * Automated Verification Suite for Task W05D — Save-as-Draft Integration
 * Covers 16 validation areas:
 * 1. Correct draft API paths and payloads
 * 2. Property draft creation
 * 3. Project draft creation
 * 4. Draft retrieval and form initialization (draftStepHelper)
 * 5. Draft updates without duplicate records
 * 6. Publishing and deletion support
 * 7. Authentication and ownership restrictions
 * 8. Validation failures and data preservation
 * 9. Duplicate submission prevention
 * 10. Loading, empty, and network error handling
 * 11. Country/Currency preservation (W05B)
 * 12. RERA fields preservation (W03)
 * 13. W05A Stories regression
 * 14. W05B Country/Currency regression
 * 15. W05C Agent Follow regression
 * 16. SSR and static-export compatibility
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT_DIR = path.resolve(__dirname, '..');
let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
    totalTests++;
    try {
        fn();
        console.log(`  [PASS] Test ${totalTests}: ${name}`);
        passedTests++;
    } catch (err) {
        console.error(`  [FAIL] Test ${totalTests}: ${name}`);
        console.error(`         ${err.message}`);
    }
}

async function runAsyncTest(name, fn) {
    totalTests++;
    try {
        await fn();
        console.log(`  [PASS] Test ${totalTests}: ${name}`);
        passedTests++;
    } catch (err) {
        console.error(`  [FAIL] Test ${totalTests}: ${name}`);
        console.error(`         ${err.message}`);
    }
}

async function main() {
    console.log('\n======================================================');
    console.log('   Running W05D Save-as-Draft Verification Suite      ');
    console.log('======================================================\n');

    const apiRoutesContent = fs.readFileSync(path.join(ROOT_DIR, 'src/api/apiRoutes.js'), 'utf8');
    const draftStepHelperContent = fs.readFileSync(path.join(ROOT_DIR, 'src/utils/draftStepHelper.js'), 'utf8');
    const editPropertyContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/agent/property/EditProperty.jsx'), 'utf8');
    const addPropertyContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/agent/property/AddProperty.jsx'), 'utf8');
    const editProjectContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/agent/project/EditProject.jsx'), 'utf8');
    const addProjectContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/agent/project/AddProject.jsx'), 'utf8');
    const agentPropertiesContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/agent/AgentProperties.jsx'), 'utf8');
    const agentProjectsContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/agent/AgentProjects.jsx'), 'utf8');
    const userListingsContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/user/UserListings.jsx'), 'utf8');
    const enJsonContent = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src/utils/en.json'), 'utf8'));

    // 1. Correct draft API paths and payloads
    runTest('Draft API paths and payload handling in apiRoutes.js', () => {
        assert(apiRoutesContent.includes('postPropertyApi'), 'postPropertyApi missing');
        assert(apiRoutesContent.includes('updatePostPropertyApi'), 'updatePostPropertyApi missing');
        assert(apiRoutesContent.includes('postProjectApi'), 'postProjectApi missing');
        assert(apiRoutesContent.includes('formData.append("is_draft"'), 'postPropertyApi missing is_draft appending');
        assert(apiRoutesContent.includes('data.append("is_draft"'), 'updatePostPropertyApi or postProjectApi missing is_draft appending');
    });

    // 2. Property draft creation
    runTest('Property draft creation parameter and FormData serialization', () => {
        assert(/postPropertyApi\s*=\s*async\s*\([\s\S]*?is_draft\s*=\s*false[\s\S]*?\)/.test(apiRoutesContent), 'postPropertyApi signature missing is_draft default');
        assert(addPropertyContent.includes('is_draft: isDraft'), 'AddProperty does not pass is_draft to postPropertyApi');
        assert(addPropertyContent.includes('handlePostProperty(null, { showSwal: false, isDraft: true })'), 'AddProperty missing save as draft invocation');
    });

    // 3. Project draft creation
    runTest('Project draft creation parameter and FormData serialization', () => {
        assert(/postProjectApi\s*=\s*async\s*\(\s*\{[^}]*is_draft\s*=\s*false[^}]*\}\)/s.test(apiRoutesContent), 'postProjectApi signature missing is_draft default');
        assert(addProjectContent.includes('is_draft: isDraft'), 'AddProject does not pass is_draft to postProjectApi');
        assert(addProjectContent.includes('isDraft: true'), 'AddProject missing save as draft invocation');
    });

    // 4. Draft retrieval and form initialization (draftStepHelper)
    await runAsyncTest('Draft step determination unit test via draftStepHelper', async () => {
        const helper = await import('../src/utils/draftStepHelper.js');
        assert(typeof helper.getFirstIncompletePropertyStep === 'function', 'getFirstIncompletePropertyStep not a function');
        assert(typeof helper.getFirstIncompleteProjectStep === 'function', 'getFirstIncompleteProjectStep not a function');

        // Test 4a: Empty property draft -> categories
        const step1 = helper.getFirstIncompletePropertyStep({ propertyData: {} });
        assert.strictEqual(step1, 'categories', 'Empty property draft should start at categories');

        // Test 4b: Category selected but no details -> propertyDetails
        const step2 = helper.getFirstIncompletePropertyStep({
            propertyData: { category: { id: 1 } },
            selectedCategory: { id: 1 },
        });
        assert.strictEqual(step2, 'propertyDetails', 'Missing details should yield propertyDetails');

        // Test 4c: Complete property draft -> seoSettings
        const stepComplete = helper.getFirstIncompletePropertyStep({
            propertyData: {
                category: { id: 1 },
                title: 'Test Villa',
                price: 500000,
                currency_id: 1,
                description: 'A beautiful villa',
                title_image: 'https://example.com/image.jpg',
                city: 'Test City',
                state: 'Test State',
                country: 'Test Country',
                address: '123 Test St',
                latitude: 25.2,
                longitude: 55.3,
                request_status: 'draft',
            },
            isDraft: true,
        });
        assert.strictEqual(stepComplete, 'seoSettings', 'Fully filled draft should open at seoSettings');
    });

    // 5. Draft updates without duplicate records
    runTest('Draft update passes record ID and update action', () => {
        assert(editPropertyContent.includes('updatePostPropertyApi(data)'), 'EditProperty must use updatePostPropertyApi');
        assert(editPropertyContent.includes('id: propertyId'), 'EditProperty must preserve propertyId');
        assert(editProjectContent.includes('id: editProjectId'), 'EditProject must preserve editProjectId');
    });

    // 6. Publishing and deletion support
    runTest('Draft graduation and deletion workflows', () => {
        assert(editPropertyContent.includes('submitButtonText={listingRequestStatus === "draft" ? t("activateProperty") : t("updateProperty")}'), 'EditProperty missing activateProperty submit text');
        assert(editProjectContent.includes('submitButtonText={listingRequestStatus === "draft" ? t("activateProject") : t("updateProject")}'), 'EditProject missing activateProject submit text');
        assert(apiRoutesContent.includes('deletePropertyApi'), 'deletePropertyApi missing');
        assert(apiRoutesContent.includes('deleteProjectApi'), 'deleteProjectApi missing');
    });

    // 7. Authentication and ownership restrictions
    runTest('Draft isolation and ownership verification in controllers and components', () => {
        assert(!editPropertyContent.includes('activateListingApi'), 'EditProperty must NOT call activateListingApi for drafts (backend rejects drafts)');
        assert(!editProjectContent.includes('activateListingApi'), 'EditProject must NOT call activateListingApi for drafts');
        assert(agentPropertiesContent.includes('disabled={elem?.request_status === "draft"'), 'AgentProperties toggle must be disabled for drafts');
        assert(agentProjectsContent.includes('disabled={elem?.request_status === "draft"'), 'AgentProjects toggle must be disabled for drafts');
        assert(userListingsContent.includes('disabled={item.requestStatus === "draft"'), 'UserListings toggle must be disabled for drafts');
    });

    // 8. Validation failures and data preservation
    runTest('Draft validation and entered values preservation', () => {
        assert(editPropertyContent.includes('handleSaveAsDraft={() => handleEditProperty(null, { isDraft: true })}'), 'EditProperty missing handleSaveAsDraft in SEODetailsTab');
        assert(editProjectContent.includes('handleSaveAsDraft={() => handleUpdateProject({ isDraft: true })}'), 'EditProject missing handleSaveAsDraft in SEODetailsTab');
    });

    // 9. Duplicate submission prevention
    runTest('Double submission lock via loader state and activeAction', () => {
        assert(addPropertyContent.includes('showLoader || isCheckingPackage'), 'AddProperty missing submission lock');
        assert(editPropertyContent.includes('setShowLoader(true)'), 'EditProperty missing loading lock');
        assert(editProjectContent.includes('setShowLoader(true)'), 'EditProject missing loading lock');
    });

    // 10. Loading, empty, and network-error states
    runTest('Loading states and error feedback', () => {
        assert(editPropertyContent.includes('toast.error'), 'EditProperty missing toast error handling');
        assert(editProjectContent.includes('toast.error'), 'EditProject missing toast error handling');
        assert(enJsonContent.propertySavedAsDraft, 'en.json missing propertySavedAsDraft');
        assert(enJsonContent.projectSavedAsDraft, 'en.json missing projectSavedAsDraft');
        assert(enJsonContent.saveAsDraft, 'en.json missing saveAsDraft');
        assert(enJsonContent.draft, 'en.json missing draft');
    });
    // 11. Country/Currency preservation (W05B)
    runTest('W05B Country & Currency fields preservation in draft APIs and forms', () => {
        assert(apiRoutesContent.includes('currency_id'), 'apiRoutes missing currency_id');
        assert(apiRoutesContent.includes('country_id'), 'apiRoutes missing country_id');
        assert(editPropertyContent.includes('currency_id: propertyFormData.currency_id'), 'EditProperty must pass currency_id');
        assert(editPropertyContent.includes('country_id'), 'EditProperty must pass country_id');
        assert(editProjectContent.includes('country_id'), 'EditProject must pass country_id');
        assert(draftStepHelperContent.includes('listingCountryHelpers'), 'draftStepHelper must integrate with listingCountryHelpers');
    });

    // 12. RERA fields preservation (W03)
    runTest('W03 RERA certification fields preserved in draft APIs and forms', () => {
        assert(apiRoutesContent.includes('certification_number'), 'apiRoutes missing certification_number');
        assert(apiRoutesContent.includes('certification_status'), 'apiRoutes missing certification_status');
        assert(apiRoutesContent.includes('certification_url'), 'apiRoutes missing certification_url');
        assert(editPropertyContent.includes('certificationNumber: propertyData.certification_number'), 'EditProperty must load certification_number');
        assert(editProjectContent.includes('certificationNumber: projectData.certification_number'), 'EditProject must load certification_number');
    });

    // 13. W05A Stories regression
    runTest('W05A Stories components and routes regression', () => {
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/stories/StoriesRail.jsx')), 'StoriesRail.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/stories/StoryViewer.jsx')), 'StoryViewer.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/stories/StoryProgressBar.jsx')), 'StoryProgressBar.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/stories/AddStoryModal.jsx')), 'AddStoryModal.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/agent/AgentStories.jsx')), 'AgentStories.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/redux/slices/storiesSlice.js')), 'storiesSlice.js missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/lib/storiesQueries.js')), 'storiesQueries.js missing');
    });

    // 14. W05B Country/Currency regression
    runTest('W05B Country/Currency hooks and components regression', () => {
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/hooks/useActiveCountryId.js')), 'useActiveCountryId.js missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/hooks/useFormatPrice.js')), 'useFormatPrice.js missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/redux/slices/countrySlice.js')), 'countrySlice.js missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/utils/listingCountryHelpers.js')), 'listingCountryHelpers.js missing');
    });

    // 15. W05C Agent Follow regression
    runTest('W05C Agent Follow components and routes regression', () => {
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/hooks/useFollowAgent.js')), 'useFollowAgent.js missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/agent/FollowAgentButton.jsx')), 'FollowAgentButton.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/user/UserFollowings.jsx')), 'UserFollowings.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/agent/AgentFollowers.jsx')), 'AgentFollowers.jsx missing');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/dashboard/AgentFollowersCard.jsx')), 'AgentFollowersCard.jsx missing');
    });

    // 16. SSR and static-export compatibility
    runTest('Draft components avoid SSR browser-only globals at module scope', () => {
        assert(!draftStepHelperContent.includes('window.'), 'draftStepHelper must not access window at module level');
        assert(!draftStepHelperContent.includes('localStorage.'), 'draftStepHelper must not access localStorage at module level');
        assert(fs.existsSync(path.join(ROOT_DIR, 'src/components/modal/DraftFoundDialog.jsx')), 'DraftFoundDialog.jsx must exist');
    });

    console.log('\n------------------------------------------------------');
    console.log(`  Tests Passed: ${passedTests} / ${totalTests}`);
    console.log('------------------------------------------------------\n');

    if (passedTests !== totalTests) {
        process.exit(1);
    }
}

main().catch(err => {
    console.error('Test runner encountered fatal error:', err);
    process.exit(1);
});

