import assert from "node:assert/strict";
import {
  getBadgeColorClasses,
  getHighlightStyleClasses,
  isMenuItemActive,
  isMenuItemVisible,
  normalizeHeaderMenuItems,
  normalizeTopBarItems,
  resolveCustomPageRoute,
  sanitizeSvgIcon,
} from "../src/utils/headerMenuUtils.js";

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

console.log("🧪 Starting Header Menu Utils Test Suite...");

test("isMenuItemActive handles boolean, numeric, and string flags", () => {
  assert.equal(isMenuItemActive({ is_active: true }), true);
  assert.equal(isMenuItemActive({ is_active: false }), false);
  assert.equal(isMenuItemActive({ is_active: 0 }), false);
  assert.equal(isMenuItemActive({ is_active: "0" }), false);
  assert.equal(isMenuItemActive({ enabled: false }), false);
  assert.equal(isMenuItemActive({ enabled: "0" }), false);
  assert.equal(isMenuItemActive({}), true);
});

test("isMenuItemVisible enforces role_visibility and platform_visibility", () => {
  assert.equal(
    isMenuItemVisible({ role_visibility: "guest", platform_visibility: "web" }, { isUserLoggedIn: false, platform: "web" }),
    true
  );
  assert.equal(
    isMenuItemVisible({ role_visibility: "guest", platform_visibility: "web" }, { isUserLoggedIn: true, platform: "web" }),
    false
  );
  assert.equal(
    isMenuItemVisible({ role_visibility: "authenticated", platform_visibility: "both" }, { isUserLoggedIn: true, platform: "web" }),
    true
  );
  assert.equal(
    isMenuItemVisible({ role_visibility: "authenticated", platform_visibility: "both" }, { isUserLoggedIn: false, platform: "web" }),
    false
  );
  assert.equal(
    isMenuItemVisible({ role_visibility: "all", platform_visibility: "mobile" }, { isUserLoggedIn: true, platform: "web" }),
    false
  );
});

test("normalizeHeaderMenuItems parses JSON string, normalizes defaults, sorts, and filters children", () => {
  const payload = JSON.stringify([
    {
      id: "second",
      title: "Second",
      route: "/second",
      type: "link",
      sort_order: 2,
      badge: "NEW",
      badge_color: "sky",
      highlight_style: "cta_primary",
      open_new_tab: true,
    },
    {
      id: "hidden_mobile",
      title: "Mobile Only",
      route: "/mobile",
      type: "link",
      platform_visibility: "mobile",
      sort_order: 1,
    },
    {
      id: "first_dropdown",
      title: "Explore",
      type: "dropdown",
      sort_order: 1,
      columns: 3,
      children: [
        { id: "c2", title: "Child B", route: "/b", sort_order: 2, column_index: 2, row_group: "Tools", description: "Desc B" },
        { id: "c1", title: "Child A", route: "/a", sort_order: 1, column_index: 1, row_group: "Core", badge: "HOT", badge_color: "rose" },
        { id: "c_off", title: "Disabled", route: "/off", is_active: false, sort_order: 0 },
        { id: "c_guest", title: "Guest Only", route: "/guest", role_visibility: "guest", sort_order: 3 },
      ],
    },
  ]);

  const result = normalizeHeaderMenuItems(payload, { isUserLoggedIn: true, platform: "web" });
  assert.equal(result.length, 2);
  assert.equal(result[0].id, "first_dropdown");
  assert.equal(result[0].columns, 3);
  assert.equal(result[0].links.length, 2);
  assert.equal(result[0].links[0].id, "c1");
  assert.equal(result[0].links[0].badge, "HOT");
  assert.equal(result[0].links[1].id, "c2");
  assert.equal(result[0].links[1].description, "Desc B");
  assert.equal(result[1].id, "second");
  assert.equal(result[1].highlight_style, "cta_primary");
  assert.equal(result[1].open_new_tab, true);
});

test("normalizeTopBarItems filters by active, auth, and platform", () => {
  const items = normalizeTopBarItems(
    [
      { id: "tb1", title: "Guest", route: "/g", role_visibility: "guest", sort_order: 2 },
      { id: "tb2", title: "Auth", route: "/a", role_visibility: "authenticated", sort_order: 1, icon: "ti-home" },
      { id: "tb3", title: "Mobile", route: "/m", platform_visibility: "mobile", sort_order: 3 },
    ],
    { isUserLoggedIn: true, platform: "web" }
  );
  assert.equal(items.length, 1);
  assert.equal(items[0].id, "tb2");
  assert.equal(items[0].icon, "ti-home");
});

test("getBadgeColorClasses and getHighlightStyleClasses support all contract variants", () => {
  for (const color of ["emerald", "indigo", "amber", "rose", "purple", "sky", "slate"]) {
    assert.ok(getBadgeColorClasses(color).includes(color));
  }
  assert.ok(getHighlightStyleClasses("cta_primary").includes("primaryBg"));
  assert.ok(getHighlightStyleClasses("cta_outline").includes("border"));
  assert.ok(getHighlightStyleClasses("pill").includes("rounded-full"));
  assert.equal(getHighlightStyleClasses("default"), "");
});

test("sanitizeSvgIcon strips dangerous tags, event handlers, and javascript URIs", () => {
  const dirty = '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(2)</script><foreignObject>bad</foreignObject><use href="javascript:alert(3)"/><path d="M0 0h10v10H0z" onclick="evil()"/></svg>';
  const clean = sanitizeSvgIcon(dirty);
  assert.ok(clean.startsWith("<svg"));
  assert.ok(clean.endsWith("</svg>"));
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("onload"));
  assert.ok(!clean.includes("onclick"));
  assert.ok(!clean.includes("foreignObject"));
  assert.ok(!clean.includes("<use"));
  assert.equal(sanitizeSvgIcon("<div>not svg</div>"), "");
});

test("resolveCustomPageRoute uses direct routes for predefined pages and /more-pages/ only for custom pages", () => {
  assert.equal(resolveCustomPageRoute({ slug_id: "jantri-rates" }), "/jantri-rates");
  assert.equal(resolveCustomPageRoute({ slug_id: "about-us" }), "/about-us");
  assert.equal(resolveCustomPageRoute({ slug_id: "privacy-policy" }), "/privacy-policy");
  assert.equal(resolveCustomPageRoute({ slug_id: "terms-and-conditions" }), "/terms-and-conditions");
  assert.equal(resolveCustomPageRoute({ slug_id: "my-custom-landing" }), "/more-pages/my-custom-landing");

  const normalized = normalizeHeaderMenuItems(
    [
      {
        id: "more",
        title: "More",
        type: "dropdown",
        children: [{ id: "jantri", title: "Jantri", route: "/jantri-rates" }],
      },
    ],
    {
      customPages: [
        { slug_id: "jantri-rates", title: "Jantri Rates" },
        { slug_id: "about-us", title: "About Us" },
        { slug_id: "custom-promo", title: "Custom Promo" },
      ],
    }
  );
  const routes = normalized[0].links.map((l) => l.route);
  assert.deepEqual(routes, ["/jantri-rates", "/about-us", "/more-pages/custom-promo"]);
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
