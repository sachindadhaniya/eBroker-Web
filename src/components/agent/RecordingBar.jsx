"use client";

import { IoIosCloseCircleOutline } from "react-icons/io";
import { useTranslation } from "../context/TranslationContext";

const formatElapsed = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

const RecordingBar = ({ elapsedSeconds = 0, onCancel, className = "" }) => {
  const t = useTranslation();

  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 py-1.5 sm:gap-3 sm:px-3 ${className}`}
      role="status"
      aria-live="polite"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
      </span>

      {/* Truncates rather than pushing the stop/send buttons out of the row on narrow phones. */}
      <span className="redColor truncate text-sm font-medium sm:text-base">
        {t("recording")}
      </span>

      {/* Digits stay LTR so the timer reads m:ss in RTL locales too. */}
      <span dir="ltr" className="secondryTextColor shrink-0 text-sm tabular-nums sm:text-base">
        {formatElapsed(elapsedSeconds)}
      </span>

      <button
        type="button"
        onClick={onCancel}
        aria-label={t("cancelRecording")}
        className="secondryTextColor hover:redColor ms-auto flex shrink-0 items-center justify-center rounded-md p-1"
      >
        <IoIosCloseCircleOutline className="h-5 w-5" />
      </button>
    </div>
  );
};

export default RecordingBar;
