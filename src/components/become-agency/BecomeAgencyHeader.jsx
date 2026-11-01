import React from 'react';
import { BsBuilding } from "react-icons/bs";
import { FiX } from 'react-icons/fi';
import { useRouter } from 'next/router';
import { useTranslation } from '../context/TranslationContext';

const BecomeAgencyHeader = () => {
    const router = useRouter();
    const t = useTranslation();

    return (
        <div className='primaryBackgroundBg'>
            <div className="w-full py-8 px-4 md:px-0 flex flex-col gap-6 container">
                <div className="flex justify-between items-start w-full gap-2">
                    <div className="flex flex-col sm:flex-row items-start gap-4">
                        <div className="w-[56px] h-[56px] md:w-[72px] md:h-[72px] shrink-0 rounded-[12px] primaryBg flex items-center justify-center text-white">
                            <BsBuilding className="w-8 h-8 md:w-10 md:h-10" />
                        </div>
                        <div className="flex-1">
                            <h1 className="text-[20px] md:text-[24px] leading-[26px] md:leading-[29px] font-bold brandColor mb-1">
                                {t("becomeAgency") || "Become an Agency"}
                            </h1>
                            <p className="text-[14px] leading-[18px] font-medium leadColor">
                                {t("becomeAgencyFormDesc") || "Fill in your corporate brokerage details and upload licensing documents."}<br className="hidden md:block" />
                                {t("becomeAgencyFormDesc2") || "Register your real estate agency to manage agents, pooled listings & corporate leads."}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="w-[40px] h-[40px] md:w-[48px] md:h-[48px] shrink-0 border-2 bg-white border-gray-200 rounded-lg flex items-center justify-center leadColor hover:bg-gray-50 transition-colors"
                        aria-label="Back"
                    >
                        <FiX className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BecomeAgencyHeader;

