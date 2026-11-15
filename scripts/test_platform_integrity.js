/**
 * Platform Integrity & Parity Automated Test Suite
 * Validates web configuration, critical API contracts, and component integrity.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('🧪 Starting Platform Integrity Test Suite...');

let passed = 0;
let failed = 0;

function it(name, fn) {
    try {
        fn();
        console.log(`  ✓ ${name}`);
        passed++;
    } catch (err) {
        console.error(`  ✗ ${name}:`, err.message);
        failed++;
    }
}

// 1. Verify .env settings
it('Validates production environment configuration in .env', () => {
    const envPath = path.join(__dirname, '../.env');
    assert(fs.existsSync(envPath), '.env file must exist');
    const content = fs.readFileSync(envPath, 'utf8');
    assert(content.includes('NEXT_PUBLIC_SEO="true"'), 'NEXT_PUBLIC_SEO must be enabled in production');
    assert(content.includes('NEXT_PUBLIC_PWA_ENABLED="true"'), 'NEXT_PUBLIC_PWA_ENABLED must be enabled in production');
});

// 2. Verify NextGen Component Files
it('Validates existence of NextGen component modules', () => {
    const files = [
        '../src/components/valuation/PropertyValuationCard.jsx',
        '../src/components/livability/PropertyLivabilityCard.jsx',
        '../src/components/calculator/PropertyStampDutyCalculator.jsx',
        '../src/components/brochure/PropertyBrochureButton.jsx',
        '../src/components/ai/AiSmartMatchModal.jsx',
        '../src/components/reels/VerticalReelsFeedModal.jsx',
    ];

    files.forEach(f => {
        const fullPath = path.join(__dirname, f);
        assert(fs.existsSync(fullPath), `Module ${f} must exist`);
    });
});

// 3. Verify PropertyDetails embeds NextGen Cards
it('Validates PropertyDetails.jsx renders NextGen cards', () => {
    const filePath = path.join(__dirname, '../src/components/property-detail/PropertyDetails.jsx');
    const content = fs.readFileSync(filePath, 'utf8');
    assert(content.includes('<PropertyValuationCard'), 'PropertyDetails must render PropertyValuationCard');
    assert(content.includes('<PropertyLivabilityCard'), 'PropertyDetails must render PropertyLivabilityCard');
    assert(content.includes('<PropertyStampDutyCalculator'), 'PropertyDetails must render PropertyStampDutyCalculator');
    assert(content.includes('<PropertyBrochureButton'), 'PropertyDetails must render PropertyBrochureButton');
});

// 4. Verify Header embeds Reels Modal
it('Validates Header.jsx embeds VerticalReelsFeedModal', () => {
    const filePath = path.join(__dirname, '../src/components/layout/Header.jsx');
    const content = fs.readFileSync(filePath, 'utf8');
    assert(content.includes('VerticalReelsFeedModal'), 'Header must reference VerticalReelsFeedModal');
    assert(content.includes('setIsReelsOpen(true)'), 'Header must have Reels click trigger');
});

console.log(`\n========================================`);
console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
console.log(`========================================`);

if (failed > 0) {
    process.exit(1);
}
