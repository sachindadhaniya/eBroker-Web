"use client";
import { useState } from "react";
import { LuDownload } from "react-icons/lu";
import { useTranslation } from "../context/TranslationContext";
import { IoDocumentOutline } from "react-icons/io5";
const FileAttachments = ({ files, projectCategory, isProperty = false }) => {
  const t = useTranslation();
  const [isDownloading, setIsDownloading] = useState(false);
  const getFileBg = (fileType) => {
    switch (fileType) {
      case "pdf":
        return "blueTextColor blueBgLight";
      case "doc":
        return "primaryRentBg primaryRentText";
      case "docx":
        return "primaryRentBg primaryRentText";
      default:
        return "primaryBgLight primaryTextColor";
    }
  };
  const getFileIcon = (fileType, fileName) => {
    // Map file extensions to their appropriate icon/display
    return (
      <div
        className={`primaryBackgroundBg relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-surface-border ${getFileBg(fileType)}`}
      >
        <IoDocumentOutline size={40} className="primaryColor" />
        <span className="primaryColor absolute left-1/2 top-8 -translate-x-1/2 -translate-y-1/2 text-[11px] font-bold">
          {(fileType || "FILE").toUpperCase()}
        </span>
      </div>
    );
  };

  const handleDownload = async (file) => {
    try {
      setIsDownloading(true);

      // Construct the file URL based on your backend or API
      const fileUrl = isProperty ? `${file?.file}` : `${file?.name}`;
      // Fetch the file data
      const response = await fetch(fileUrl);

      // Get the file data as a Blob
      const blob = await response.blob();

      // Create a URL for the Blob object
      const blobUrl = URL.createObjectURL(blob);

      // Create an anchor element
      const link = document.createElement("a");

      // Set the anchor's href attribute to the Blob URL
      link.href = blobUrl;

      // Specify the file name for the download
      link.setAttribute("download", isProperty ? file?.file_name : file?.name);

      // Append the anchor element to the body
      document.body.appendChild(link);

      // Trigger the download
      link.click();

      // Remove the anchor element from the body
      document.body.removeChild(link);

      // Revoke the Blob URL to release memory
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Error downloading file:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  if (!files || files.length === 0) {
    return null;
  }

  return (
    <>
      {files?.length > 0 && (
        <div className="cardBg newBorder mb-7 w-full rounded-2xl border shadow-card">
          <div className="border-b border-surface-border px-5 py-4">
            <h2 className="blackTextColor text-base font-bold md:text-xl">
              {t("fileAttachments")}
            </h2>
          </div>

          <div className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {files &&
                files.map((file, index) => {
                  const fileExtension = isProperty
                    ? file?.type
                    : file?.name?.split(".").pop();
                  const fileName = file?.file_name || file?.name?.split("/").pop();
                  return (
                    <button
                      type="button"
                      key={index}
                      disabled={isDownloading}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-surface-border bg-surface-canvas/60 p-3.5 text-start transition-all duration-200 hover:border-s29-primary/50 hover:bg-surface-elevated hover:shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 dark:bg-surface-elevated/50"
                      onClick={() => handleDownload(file)}
                      aria-label={`Download ${fileName}`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {getFileIcon(fileExtension, fileName)}
                        <p className="min-w-0 truncate text-sm font-medium text-s29-heading">
                          {fileName}
                        </p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-s29-primary/10 text-s29-primary transition-colors group-hover:bg-s29-primary group-hover:text-white">
                        <LuDownload className="h-4 w-4" />
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FileAttachments;
