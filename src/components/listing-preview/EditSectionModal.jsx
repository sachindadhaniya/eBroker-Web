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
            <div className="shrink-0 flex items-center gap-3 px-4 py-3 md:px-5 md:py-4 border-b border-border">
                <Title className="flex-1 min-w-0 truncate text-start text-foreground text-base sm:text-lg md:text-xl font-bold leading-tight">
                    {title}
                </Title>
                <Description className="sr-only">{title}</Description>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t("close")}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <AiOutlineClose className="h-5 w-5" />
                </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 md:p-5">{children}</div>
            <div className="shrink-0 flex md:justify-end border-t border-border p-3 md:px-5 md:py-4 bg-card">
                <button
                    type="button"
                    onClick={onDone}
                    className="w-full md:w-auto md:min-w-36 px-4 py-3 md:py-2.5 bg-primary text-primary-foreground rounded-xl text-sm sm:text-base font-semibold hover:bg-primary/90 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                    className="max-w-3xl w-[90%] max-h-[85vh] p-0 gap-0 flex flex-col overflow-hidden bg-card text-card-foreground border-border rounded-2xl [&>button]:hidden"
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
                className="max-h-[88vh] rounded-t-2xl border-0 bg-card text-card-foreground"
            >
                <SectionShell Title={DrawerTitle} Description={DrawerDescription} {...shellProps} />
            </DrawerContent>
        </Drawer>
    );
};

export default EditSectionModal;
