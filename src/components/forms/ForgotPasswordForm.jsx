import React, { useState } from 'react'
import { useTranslation } from '@/components/context/TranslationContext';
import ButtonLoader from '@/components/ui/loaders/ButtonLoader';

// Forgot Password Form/Modal
const ForgotPasswordForm = ({ onSubmit, onBackToLogin, showLoader }) => {
    const t = useTranslation();
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(email);
    };
    const [email, setEmail] = useState("");
    return (
        <form onSubmit={handleSubmit}>
            <div className="flex w-full flex-col justify-center gap-3 p-3 sm:gap-4 sm:p-3 md:p-4">
                <div className="mt-5 flex flex-col gap-2 text-base sm:text-lg">
                    <h4 className="text-base font-bold text-foreground md:text-2xl">
                        {t("forgotPassword")}
                    </h4>
                    <div className="text-muted-foreground font-normal text-sm md:text-base">
                        {t("enterEmailForReset")}
                    </div>
                </div>
                <div className="flex flex-col gap-1 sm:gap-2">
                    <label
                        htmlFor="forgot-email"
                        className="text-base font-medium text-foreground sm:text-lg"
                    >
                        {t("email")}
                        <span className="ms-1 text-destructive">*</span>
                    </label>
                    <input
                        type="email"
                        id="forgot-email"
                        name="forgot-email"
                        className="bg-background text-foreground placeholder:text-muted-foreground border border-input w-full rounded-xl p-2.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3"
                        placeholder={t("enterYourEmail")}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <button
                    type="submit"
                    className="brandBg primaryTextColor w-full rounded-xl p-2.5 text-base font-semibold transition-all hover:opacity-90 sm:p-3 sm:text-lg md:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={showLoader}
                >
                    {showLoader ? (
                        <ButtonLoader />
                    ) : (
                        t("submit")
                    )}
                </button>
                <button
                    type="button"
                    className="primaryColor inline-flex items-center justify-center text-sm transition-opacity hover:underline hover:opacity-80 md:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                    onClick={onBackToLogin}
                >
                    {t("backtoLogin")}
                </button>
            </div>
        </form>
    );
};

export default ForgotPasswordForm