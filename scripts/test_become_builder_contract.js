/**
 * test_become_builder_contract.js
 *
 * Automated regression test suite for Task MB-01 / W07-R:
 * Become Builder Onboarding API Contract & Workflow Verification
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT_DIR = path.resolve(__dirname, '..');
const ADMIN_DIR = path.resolve(ROOT_DIR, '..', 'Ebroker-Admin');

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
console.log('   Running MB-01 Become Builder Contract Test Suite   ');
console.log('======================================================\n');

// 1. Frontend Endpoint Constants
runTest('apiEndpoints.js defines builder verification endpoints matching backend contract', () => {
  const endpointsPath = path.join(ROOT_DIR, 'src/api/apiEndpoints.js');
  assert.ok(fs.existsSync(endpointsPath), 'apiEndpoints.js must exist');
  const content = fs.readFileSync(endpointsPath, 'utf8');

  assert.ok(content.includes('GET_BUILDER_VERIFICATION_FORM') && content.includes('"get-builder-verification-form"'), 'Must define GET_BUILDER_VERIFICATION_FORM');
  assert.ok(content.includes('GET_BUILDER_VERIFICATION_FORM_VALUES') && content.includes('"get-builder-verification-form-values"'), 'Must define GET_BUILDER_VERIFICATION_FORM_VALUES');
  assert.ok(content.includes('APPLY_BUILDER_VERIFICATION') && content.includes('"apply-builder-verification"'), 'Must define APPLY_BUILDER_VERIFICATION');
});

// 2. Frontend API Helpers
runTest('apiRoutes.js implements builder verification API functions with expected contracts', () => {
  const routesPath = path.join(ROOT_DIR, 'src/api/apiRoutes.js');
  assert.ok(fs.existsSync(routesPath), 'apiRoutes.js must exist');
  const content = fs.readFileSync(routesPath, 'utf8');

  assert.ok(content.includes('export const getBuilderVerificationFormApi'), 'Must export getBuilderVerificationFormApi');
  assert.ok(content.includes('export const getBuilderVerificationFormValuesApi'), 'Must export getBuilderVerificationFormValuesApi');
  assert.ok(content.includes('export const applyBuilderVerificationApi'), 'Must export applyBuilderVerificationApi');
  assert.ok(content.includes('data.append("form_type", form_type)'), 'applyBuilderVerificationApi must append form_type');
  assert.ok(content.includes('data.append(`form_fields[${index}][id]`, field.id)'), 'applyBuilderVerificationApi must append field id');
  assert.ok(content.includes('data.append(`form_fields[${index}][value]`, field.value)'), 'applyBuilderVerificationApi must append field value');
});

// 3. Frontend BecomeBuilderForm Component Contract
runTest('BecomeBuilderForm.jsx consumes sectioned builder form structure and submits expected payload', () => {
  const formPath = path.join(ROOT_DIR, 'src/components/become-builder/BecomeBuilderForm.jsx');
  assert.ok(fs.existsSync(formPath), 'BecomeBuilderForm.jsx must exist');
  const content = fs.readFileSync(formPath, 'utf8');

  // Verify Query bindings
  assert.ok(content.includes("getBuilderVerificationFormApi({ form_type: 'become_builder' })"), 'Must fetch form with become_builder form_type');
  assert.ok(content.includes("getBuilderVerificationFormValuesApi({ form_type: 'become_builder' })"), 'Must fetch values with become_builder form_type');

  // Verify section and fields transformation
  assert.ok(content.includes('section.builder_verification_forms'), 'Must map builder_verification_forms array from sections');
  assert.ok(content.includes('initialData[field.formKey] = valuesById[field.id]'), 'Must pre-fill form data from initial values');

  // Verify validation and submission
  assert.ok(content.includes('applyBuilderVerificationApi({'), 'Must call applyBuilderVerificationApi');
  assert.ok(content.includes("form_type: 'become_builder'"), 'Must submit with form_type become_builder');
  assert.ok(content.includes('form_fields: formFields'), 'Must submit formFields array');

  // Verify user status checks
  assert.ok(content.includes('become_builder_status === "approved"'), 'Must handle approved status');
  assert.ok(content.includes('become_builder_status === "pending"'), 'Must handle pending status');
});

// 4. Backend Route Registration
runTest('routes/api.php registers builder verification endpoints under auth:sanctum', () => {
  const routesFile = path.join(ADMIN_DIR, 'routes/api.php');
  assert.ok(fs.existsSync(routesFile), 'routes/api.php must exist');
  const content = fs.readFileSync(routesFile, 'utf8');

  assert.ok(content.includes("Route::get('get-builder-verification-form'"), 'Must register get-builder-verification-form');
  assert.ok(content.includes("Route::get('get-builder-verification-form-values'"), 'Must register get-builder-verification-form-values');
  assert.ok(content.includes("Route::post('apply-builder-verification'"), 'Must register apply-builder-verification');

  // Verify alias support
  assert.ok(content.includes("Route::get('get_builder_verification_form'"), 'Must support snake_case get alias');
  assert.ok(content.includes("Route::post('apply_builder_verification'"), 'Must support snake_case apply alias');
});

// 5. Backend Controller Implementation
runTest('VerificationApiController.php implements all required builder verification actions', () => {
  const controllerPath = path.join(ADMIN_DIR, 'app/Http/Controllers/Api/VerificationApiController.php');
  assert.ok(fs.existsSync(controllerPath), 'VerificationApiController.php must exist');
  const content = fs.readFileSync(controllerPath, 'utf8');

  assert.ok(content.includes('public function getBuilderVerificationForm('), 'Must define getBuilderVerificationForm');
  assert.ok(content.includes('public function getBuilderVerificationFormFields('), 'Must define getBuilderVerificationFormFields');
  assert.ok(content.includes('public function getBuilderVerificationFormValues('), 'Must define getBuilderVerificationFormValues');
  assert.ok(content.includes('public function applyBuilderVerification('), 'Must define applyBuilderVerification');

  // Verify validation rules in controller
  assert.ok(content.includes("'form_type' => 'required|in:become_builder,verify_builder'"), 'Must validate form_type');
  assert.ok(content.includes("'form_fields.*.id'      => 'required|exists:builder_verification_forms,id'"), 'Must validate field id exists');
  assert.ok(content.includes('BuilderVerification::updateOrCreate('), 'Must create/update BuilderVerification record');
  assert.ok(content.includes('BuilderVerificationValue::updateOrCreate('), 'Must create/update BuilderVerificationValue record');
});

// 6. Backend Customer Model & Profile Integration
runTest('Customer model and Profile API expose builder verification status and relationships', () => {
  const customerModel = path.join(ADMIN_DIR, 'app/Models/Customer.php');
  const profileController = path.join(ADMIN_DIR, 'app/Http/Controllers/Api/ProfileApiController.php');
  assert.ok(fs.existsSync(customerModel), 'Customer.php must exist');
  assert.ok(fs.existsSync(profileController), 'ProfileApiController.php must exist');

  const customerContent = fs.readFileSync(customerModel, 'utf8');
  assert.ok(customerContent.includes('public function becomeBuilder()'), 'Customer must define becomeBuilder relationship');
  assert.ok(customerContent.includes('public function verifyBuilder()'), 'Customer must define verifyBuilder relationship');

  const profileContent = fs.readFileSync(profileController, 'utf8');
  assert.ok(profileContent.includes("'become_builder_status'"), 'Profile API must request become_builder_status');
  assert.ok(profileContent.includes("'builder_verification_status'"), 'Profile API must request builder_verification_status');
  assert.ok(profileContent.includes("'become_builder_reject_reason'"), 'Profile API must expose become_builder_reject_reason');
});

// 7. Global Configuration
runTest('config/global.php configures builder verification document storage path', () => {
  const configPath = path.join(ADMIN_DIR, 'config/global.php');
  assert.ok(fs.existsSync(configPath), 'config/global.php must exist');
  const content = fs.readFileSync(configPath, 'utf8');

  assert.ok(content.includes("'BUILDER_VERIFICATION_DOC_PATH' => 'builder-verification/'"), 'Must define BUILDER_VERIFICATION_DOC_PATH');
});

// 8. Backend Feature Test Suite Exists
runTest('Backend feature test suite BuilderVerificationContractTest.php is available', () => {
  const testPath = path.join(ADMIN_DIR, 'tests/Feature/BuilderVerificationContractTest.php');
  assert.ok(fs.existsSync(testPath), 'BuilderVerificationContractTest.php must exist');
  const content = fs.readFileSync(testPath, 'utf8');

  assert.ok(content.includes('test_public_builder_form_schema_is_accessible_without_authentication'), 'Form schema is public');
  const routes = fs.readFileSync(path.join(ADMIN_DIR, 'routes/api.php'), 'utf8');
  const authGroup = routes.match(/Route::group\(\['middleware' => \['auth:sanctum'\]\], function \(\) \{([\s\S]*?)^\}\);/m)?.[1] || '';
  assert.ok(authGroup.includes("Route::post('apply-builder-verification'") &&
    authGroup.includes("Route::get('get-builder-verification-form-values'"), 'Submission and private form values require authentication');
  assert.ok(content.includes('test_get_builder_verification_form_success'), 'Must test dynamic form fetching');
  assert.ok(content.includes('test_apply_builder_verification_workflow'), 'Must test submission workflow and persistence');
  assert.ok(content.includes('test_already_approved_builder_cannot_reapply'), 'Must test duplicate prevention for approved builders');
});

console.log('\n------------------------------------------------------');
console.log(`  Tests completed: ${passedTests}/${totalTests} passed`);
console.log('------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
} else {
  process.exit(0);
}
