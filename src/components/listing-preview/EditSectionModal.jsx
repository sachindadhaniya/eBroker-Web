"use client";
import { AiOutlineClose } from "react-icons/ai";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useTranslation } from "@/components/context/TranslationContext";

// Google Places and SweetAlert render outside the Radix layer, so a click on them must not count as an outside click
const OUTSIDE_LAYER_SELECTOR = ".pac-container, .swal2-container";

const handleInteractOutside = (event) => {
    if (event.target?.closest?.(OUTSIDE_LAYER_SELECTOR)) event.preventDefault();
};

const SectionShell = ({ Title, Description, title, onClose, onDone, doneLabel, children }) => {
    const t = useTranslation();
    return (
        <>
            <div className="shrink-0 flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 border-b newBorderColor">
                <Title className="flex-1 min-w-0 truncate text-start brandColor text-base sm:text-lg md:text-xl font-bold leading-tight">
                    {title}
                </Title>
                <Description className="sr-only">{title}</Description>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t("close")}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl primaryBackgroundBg leadColor transition hover:opacity-90 cursor-pointer"
                >
                    <AiOutlineClose className="h-5 w-5" />
                </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 md:p-5">{children}</div>
            <div className="shrink-0 flex md:justify-end border-t newBorderColor p-3 md:px-5 md:py-4 bg-white">
                <button
                    type="button"
                    onClick={onDone}
                    className="w-full md:w-auto md:min-w-36 px-4 py-3 md:py-2.5 primaryBg rounded-lg text-white text-sm sm:text-base font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                    {doneLabel}
                </button>
            </div>
        </>
    );
};

const EditSectionModal = ({ open, title, onClose, onDone, doneLabel, children }) => {
    const t = useTranslation();
    const isDesktop = useMediaQuery("(min-width: 720px)");
    const isRtl = useSSRSafeIsRTL();

    const handleOpenChange = (nextOpen) => {
        if (!nextOpen) onClose();
    };

    const shellProps = { title, onClose, onDone, doneLabel: doneLabel || t("done"), children };

    if (isDesktop) {
        return (
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogContent
                    onInteractOutside={handleInteractOutside}
                    className="max-w-3xl w-[90%] max-h-[85vh] p-0 gap-0 flex flex-col overflow-hidden bg-white [&>button]:hidden"
                >
                    <SectionShell Title={DialogTitle} Description={DialogDescription} {...shellProps} />
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Drawer open={open} onOpenChange={handleOpenChange}>
            <DrawerContent
                dir={isRtl ? "rtl" : "ltr"}
                onInteractOutside={handleInteractOutside}
                className="max-h-[88vh] rounded-t-2xl border-0 bg-white"
            >
                <SectionShell Title={DrawerTitle} Description={DrawerDescription} {...shellProps} />
            </DrawerContent>
        </Drawer>
    );
};

export default EditSectionModal;
