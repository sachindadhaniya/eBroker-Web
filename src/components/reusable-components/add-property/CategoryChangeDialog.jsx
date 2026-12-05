import { AiOutlineClose } from 'react-icons/ai';
import { useTranslation } from '@/components/context/TranslationContext';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

const CategoryChangeDialog = ({ open, onConfirm, onCancel, title, description, confirmLabel }) => {
    const t = useTranslation();
    const titleText = title || t("changeCategoryWarningTitle");
    const descriptionText = description || t("changeCategoryWarningDescription");

    return (
        <Dialog open={open} onOpenChange={(next) => { if (!next) onCancel(); }}>
            <DialogContent className="w-11/12 max-w-md rounded-2xl p-0 gap-0 border border-border shadow-card overflow-hidden [&>button]:hidden">
                <DialogDescription className="sr-only">
                    {descriptionText}
                </DialogDescription>

                <div className="bg-card text-card-foreground p-4 md:p-6">
                    <DialogHeader className="flex flex-row items-center justify-between gap-4 text-start">
                        <DialogTitle className="text-base sm:text-lg md:text-xl font-semibold text-foreground">
                            {titleText}
                        </DialogTitle>
                        <DialogClose asChild>
                            <button
                                type="button"
                                aria-label={t("close")}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl primaryBackgroundBg leadColor transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <AiOutlineClose className="h-5 w-5" />
                            </button>
                        </DialogClose>
                    </DialogHeader>

                    <p className="mt-3 sm:mt-4 text-sm md:text-base text-muted-foreground">
                        {descriptionText}
                    </p>

                    <DialogFooter className="mt-6 sm:mt-8 flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:space-x-0 sm:justify-end">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="w-full sm:w-auto rounded-xl border border-border px-3 py-2 md:px-5 md:py-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("cancel")}
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            className="w-full sm:w-auto rounded-xl primaryBg px-3 py-2 md:px-5 md:py-3 text-sm font-semibold text-primary-foreground transition hover:brandBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {confirmLabel || t("changeCategory")}
                        </button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default CategoryChangeDialog;
