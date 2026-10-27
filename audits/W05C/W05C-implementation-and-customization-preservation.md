# TASK W05C — Implementation & Customization Preservation Plan

**Audit Date:** 2026-10-22  
**Task:** W05C — Official eBroker 1.8.0 Agent Follow Integration  
**Repository:** `D:\Project\real estate\code\mymodified\eBroker-Web`  

---

## 1. Customization Preservation Strategy

1. **W03 Milestone Customizations:**
   - Custom layout in `AgentDetails.jsx`, `AgentHorizontalCard.jsx`, `AllListings.jsx`, `OwnerDetailsCard.jsx`.
   - Appointment booking modal integration and WhatsApp/call action fallbacks.
   - *Preservation:* We keep `AgentHorizontalCard.jsx` as the primary card for `AgentDetails.jsx` and augment it with the `FollowAgentButton` and follower count pill. In `AgentProfileCard.jsx`, we keep existing router navigation, verified badge logic, and property/project stats while adding the follow pill and action button. In `OwnerDetailsCard.jsx`, we add the follower count block and `FollowAgentButton` without disrupting owner contact options.

2. **W04 Milestone Customizations:**
   - Builder verification forms (`GET_BUILDER_VERIFICATION_FORM*`).
   - Watermark settings (`AgentWatermarkSettings.jsx`, watermark API routes).
   - Remote image domains in `next.config.js`.
   - *Preservation:* No changes to `next.config.js`, watermark settings, or builder verification components.

3. **W05A Stories Milestone:**
   - `storiesSlice`, `storiesQueries.js`, `StoriesRail`, `StoryViewer`, `AgentStories.jsx`.
   - *Preservation:* No changes to story slices or story components. Follow toggles will not disturb story rings or active story flags.

4. **W05B Country & Currency Milestone:**
   - `countrySlice`, `useFormatPrice`, `useActiveCountryId`, `useResolvedCountryId`, `X-Country-Id` axios header.
   - *Preservation:* No changes to country/currency hooks, slices, or header logic.

---

## 2. Implementation Checklist

- [x] Step 1: Create `src/hooks/useFollowAgent.js`.
- [x] Step 2: Create `src/components/agent/FollowAgentButton.jsx`.
- [x] Step 3: Create `src/components/user/UserFollowings.jsx`.
- [x] Step 4: Create `src/components/agent/AgentFollowers.jsx`.
- [x] Step 5: Create `src/components/dashboard/AgentFollowersCard.jsx`.
- [x] Step 6: Update `src/api/apiEndpoints.js` (add constants).
- [x] Step 7: Update `src/api/apiRoutes.js` (add API caller functions).
- [x] Step 8: Update `src/utils/en.json` (add translations).
- [x] Step 9: Update `src/components/user/UserSideBar.jsx` & `UserRoot.jsx`.
- [x] Step 10: Update `src/components/agent-layout/AgentSidebar.jsx` & `AgentRoot.jsx`.
- [x] Step 11: Update `src/components/agent/NewAgentDashboard.jsx`.
- [x] Step 12: Update `src/components/cards/AgentProfileCard.jsx`.
- [x] Step 13: Update `src/components/cards/AgentHorizontalCard.jsx`.
- [x] Step 14: Update `src/components/owner-details-card/OwnerDetailsCard.jsx`.
- [x] Step 15: Create validation test script `scripts/test_w05c_agent_follow_validation.js` and execute tests and build.
