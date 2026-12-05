import React from 'react';
import { BiCheckShield } from "react-icons/bi";
import { FiX } from 'react-icons/fi';
import { useRouter } from 'next/router';
import { useTranslation } from '../context/TranslationContext';

const BecomeBuilderHeader = () => {
    const router = useRouter();
    const t = useTranslation();

    return (
        <div className='bg-background border-b border-border'>
            <div className="w-full py-8 px-4 md:px-0 flex flex-col gap-6 container">
                <div className="flex justify-between items-start w-full gap-2">
                    <div className="flex flex-col sm:flex-row items-start gap-4">
                        <div className="w-[56px] h-[56px] md:w-[72px] md:h-[72px] shrink-0 rounded-2xl primaryBg flex items-center justify-center text-white shadow-card">
                            <BiCheckShield className="w-8 h-8 md:w-10 md:h-10" />
                        </div>
                        <div className="flex-1">
                            <h1 className="text-[20px] md:text-[24px] leading-[26px] md:leading-[29px] font-bold text-foreground mb-1">{t("becomeBuilder")}</h1>
                            <p className="text-[14px] leading-[18px] font-medium text-muted-foreground">
                                {t("becomeBuilderDescription")}<br className="hidden md:block" />
                                {t("becomeBuilderDescription2")}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.back()}
                        aria-label="Close"
                        className="w-[40px] h-[40px] md:w-[48px] md:h-[48px] shrink-0 border bg-card border-border rounded-xl flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <FiX className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BecomeBuilderHeader;
