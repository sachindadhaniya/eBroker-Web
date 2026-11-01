import { useCallback, useEffect, useState } from "react";

const STEP_BODY_ID = "listing-step-body";
const MAX_FRAMES = 20;
const GIVE_UP_MS = 3000;
const HIGHLIGHT_MS = 1500;
// Full class names so Tailwind's scanner keeps them; inputs swap to their own focus border once focused
const HIGHLIGHT_CLASSES = ["ring-2", "ring-offset-2", "ring-[color:var(--primary-color)]"];

// Switches to the owning step, then scrolls to and focuses the target field once that step has mounted
export const useFieldJump = ({ activeTab, handleTabChange }) => {
  const [pendingJump, setPendingJump] = useState(null);

  const jumpTo = useCallback(
    (target) => {
      handleTabChange(target.step);
      setPendingJump(target);
    },
    [handleTabChange]
  );

  useEffect(() => {
    if (!pendingJump) return;
    // A tab guard can refuse the switch, so a stale jump is dropped after a short wait
    const giveUpTimer = setTimeout(() => setPendingJump(null), GIVE_UP_MS);
    return () => clearTimeout(giveUpTimer);
  }, [pendingJump]);

  useEffect(() => {
    if (!pendingJump || activeTab !== pendingJump.step) return;

    let frame = 0;
    let frameId;

    const scrollAndFocus = (element) => {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      // Slight delay so the on-screen keyboard opening on phones doesn't hide the field
      setTimeout(() => {
        if (typeof element.focus === "function") element.focus({ preventScroll: true });
      }, 250);
      element.classList.add(...HIGHLIGHT_CLASSES);
      // Not cancelled in cleanup: clearing pendingJump re-runs the effect and would leave the ring stuck on
      setTimeout(() => element.classList.remove(...HIGHLIGHT_CLASSES), HIGHLIGHT_MS);
      setPendingJump(null);
    };

    const findTarget = () => {
      // Step content mounts lazily, so keep looking for the exact field before settling for the step top
      let target = pendingJump.fieldId ? document.getElementById(pendingJump.fieldId) : null;
      if (!target && (!pendingJump.fieldId || frame >= MAX_FRAMES)) {
        target = document.getElementById(STEP_BODY_ID);
      }
      if (target) {
        scrollAndFocus(target);
        return;
      }
      if (frame < MAX_FRAMES) {
        frame += 1;
        frameId = requestAnimationFrame(findTarget);
      }
    };

    frameId = requestAnimationFrame(findTarget);
    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [activeTab, pendingJump]);

  return { jumpTo };
};
