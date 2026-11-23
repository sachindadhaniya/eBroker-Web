"use client";
import React from "react";
import sanitizeHtml from "@/utils/sanitizeHtml";

const RichTextContent = ({ content }) => {
  return (
    <div className="rich-text-content break-all">
      <div
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(content || ""),
        }}
      />
    </div>
  );
};

export default RichTextContent;
