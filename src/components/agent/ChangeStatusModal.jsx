"use client";
import { useEffect, useState } from 'react';
import { RiCloseCircleLine } from "react-icons/ri";
import { FaAngleDoubleRight } from "react-icons/fa";
import { useTranslation } from '@/components/context/TranslationContext';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose,
    DialogDescription
} from "@/components/ui/dialog";
import toast from 'react-hot-toast';
import { updatePropertyStatusApi } from '@/api/apiRoutes';

const ChangeStatusModal = ({ open, onOpenChange, propertyId, propertyType, onStatusChanged }) => {
    const t = useTranslation();
    const [changeStatusType, setChangeStatusType] = useState();

    useEffect(() => {
        if (propertyType === "sell") {
            setChangeStatusType(2);
        } else if (propertyType === "rent") {
            setChangeStatusType(3);
        } else if (propertyType === "rented") {
            setChangeStatusType(1);
        }
    }, [propertyType]);

    const handleChangeStatus = async () => {
        try {
            const res = await updatePropertyStatusApi({
                property_id: propertyId,
                status: changeStatusType,
            });

            if (!res?.error) {
                if (onStatusChanged) onStatusChanged();
                onOpenChange(false);
                if (res?.slot_released || res?.data?.slot_released) {
                    toast.success(t("slotReleasedFeedback") || "Listing marked sold/rented & 1 reusable slot returned to your plan!");
                } else {
                    toast.success(t(res.message) || t("statusUpdatedSuccessfully"));
                }
            } else {
                toast.error(t(res?.message) || t("failedToUpdateStatus"));
            }
        } catch (error) {
            console.error(error);
            toast.error(t(error?.message) || t("failedToUpdateStatus"));
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md [&>button]:hidden p-0 rounded-2xl bg-card border border-border shadow-card">
                <DialogHeader className="flex flex-row justify-between items-center border-b border-border p-4">
                    <DialogTitle className="text-2xl text-foreground">{t("changeStatus")}</DialogTitle>
                    <button className="h-9 w-9 flex items-center justify-center rounded-xl text-foreground bg-muted hover:bg-muted/80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <RiCloseCircleLine
                            className="h-7 w-7"
                            onClick={() => onOpenChange(false)}
                        />
                        <span className="sr-only">Close</span>
                    </button>
                    <DialogDescription className="sr-only">
                        Change Status
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-center justify-between gap-8 p-5 mx-auto">
                    {propertyType === "sell" ? (
                        <>
                            <div className="bg-primary text-primary-foreground px-7 py-2.5 rounded-xl text-base">
                                {t("sell")}
                            </div>
                            <FaAngleDoubleRight size={25} className="text-foreground rtl:rotate-180" />
                            <div className="bg-primary text-primary-foreground px-7 py-2.5 rounded-xl text-base">
                                {t("sold")}
                            </div>
                        </>
                    ) : propertyType === "rent" ? (
                        <>
                            <div className="bg-primary text-primary-foreground px-7 py-2.5 rounded-xl text-base">
                                {t("rent")}
                            </div>
                            <FaAngleDoubleRight size={25} className="text-foreground rtl:rotate-180" />
                            <div className="bg-primary text-primary-foreground px-7 py-2.5 rounded-xl text-base">
                                {t("rented")}
                            </div>
                        </>
                    ) : propertyType === "rented" ? (
                        <>
                            <div className="bg-primary text-primary-foreground px-7 py-2.5 rounded-xl text-base">
                                {t("rented")}
                            </div>
                            <FaAngleDoubleRight size={25} className="text-foreground rtl:rotate-180" />
                            <div className="bg-primary text-primary-foreground px-7 py-2.5 rounded-xl text-base">
                                {t("rent")}
                            </div>
                        </>
                    ) : null}
                </div>

                <div className="p-4 flex justify-between sm:justify-between gap-2">
                    <DialogClose asChild>
                        <button className="border border-border bg-muted text-foreground hover:bg-muted/80 p-2.5 w-1/2 rounded-xl text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            {t("cancel")}
                        </button>
                    </DialogClose>
                    <button
                        className="bg-primary text-primary-foreground hover:bg-primary/90 p-2.5 w-1/2 rounded-xl text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={handleChangeStatus}
                    >
                        {t("change")}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ChangeStatusModal; 