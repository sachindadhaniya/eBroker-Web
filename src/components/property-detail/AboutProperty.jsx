// AboutProperty.js
// import { t } from '@/utils/translation';
import React, { useState } from "react";
import { MdOutlineArrowDropDown, MdOutlineArrowDropUp } from "react-icons/md";
import { useTranslation } from "../context/TranslationContext";
import { sanitizeHtml } from "@/utils/sanitizeHtml";

const AboutProperty = ({ description, isProject = false }) => {
  const t = useTranslation();

  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const hasHtml = typeof description === "string" && /<[a-z][\s\S]*>/i.test(description);
  const plainText = typeof description === "string" ? description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
  const isLong = Boolean(
    description && (description.split("\n").length > 3 || (description.match(/<\/p>/gi) || []).length > 1 || plainText.length > 260)
  );

  return (
    <div className="cardBg newBorder mb-7 flex flex-col rounded-2xl">
      <div className="brandColor border-b text-base font-bold p-5 md:text-xl">
        {isProject ? t("aboutProject") : t("aboutProperty")}
      </div>
      <div className="p-5">
        {hasHtml ? (
          <div
            className={`mb-0 w-full overflow-hidden break-words text-sm md:text-base leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline [&_a]:primaryColor ${isExpanded || !isLong ? "h-max" : "max-h-28"}`}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }}
          />
        ) : (
          <p
            className={`mb-0 w-full overflow-hidden whitespace-pre-wrap break-words text-sm md:text-base leading-relaxed ${isExpanded || !isLong ? "h-max" : "max-h-24"}`}
          >
            {description}
          </p>
        )}
        {isLong && (
          <div
            className="primaryColor mt-2 flex items-center justify-start font-medium hover:cursor-pointer"
            onClick={toggleExpand}
          >
            {isExpanded ? t("readLess") : t("readMore")}
            {isExpanded ? (
              <MdOutlineArrowDropUp size={30} />
            ) : (
              <MdOutlineArrowDropDown size={30} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AboutProperty;
