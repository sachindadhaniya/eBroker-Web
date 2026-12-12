import { useState } from 'react';
import ButtonLoader from '../ui/loaders/ButtonLoader';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { getPhoneInputConfig } from '@/utils/phoneUtils';
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useTranslation } from '../context/TranslationContext';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';


// Register Form
const RegisterForm = ({
    registerFormData,
    handleRegisterInputChange,
    handleRegisterPhoneChange,
    handleRegisterUser,
    handleSignIn,
    showLoader,
    isMobileReq
}) => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [phoneCountry, setPhoneCountry] = useState(process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase());

    const phoneConfig = getPhoneInputConfig(phoneCountry);

    const handlePhoneChange = (value, data) => {
        handleRegisterPhoneChange(value, data);
        if (data?.countryCode) setPhoneCountry(data.countryCode);
    };
    return (
        <form onSubmit={handleRegisterUser}>
            <div className="flex w-full flex-col justify-center gap-3 p-3 sm:gap-4 sm:p-3 md:p-4">
                {/* Account Benefits Banner */}
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">
                    <div className="flex items-center gap-1.5 mb-1.5 text-xs font-bold text-foreground">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground text-[9px]">✓</span>
                        <span>{t("thingsYouCanDo") || "Things you Can Do with Your Account"}</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-muted-foreground">
                        <li className="flex items-center gap-1.5">
                            <span className="text-primary font-bold text-xs">✓</span>
                            <span className="truncate">{t("postOneSinglePropertyFree") || "Post Property for FREE"}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="text-primary font-bold text-xs">✓</span>
                            <span className="truncate">{t("accessOverLakhBuyers") || "Access 1 Lakh+ buyers"}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="text-primary font-bold text-xs">✓</span>
                            <span className="truncate">{t("instantQueriesPhoneEmail") || "Instant buyer inquiries"}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="text-primary font-bold text-xs">✓</span>
                            <span className="truncate">{t("trackPerformanceSearch") || "Search performance tracking"}</span>
                        </li>
                    </ul>
                </div>

                {/* Persona Selector */}
                <div className="flex flex-col gap-1.5 sm:gap-2">
                    <label className="text-xs font-semibold sm:text-sm text-muted-foreground uppercase tracking-wider">
                        {t("iAm") || "I am"}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <label className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border cursor-pointer text-xs sm:text-sm font-medium transition-all select-none focus-within:ring-2 focus-within:ring-ring ${registerFormData?.userType === 'buyer' || !registerFormData?.userType ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm' : 'border-border bg-card text-muted-foreground hover:bg-muted'}`}>
                            <input
                                type="radio"
                                name="userType"
                                value="buyer"
                                checked={registerFormData?.userType === 'buyer' || !registerFormData?.userType}
                                onChange={handleRegisterInputChange}
                                className="accent-primary w-3.5 h-3.5 cursor-pointer"
                            />
                            <span className="truncate">{t("buyerOwnerTenant") || "Buyer/Owner/Tenant"}</span>
                        </label>
                        <label className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border cursor-pointer text-xs sm:text-sm font-medium transition-all select-none focus-within:ring-2 focus-within:ring-ring ${registerFormData?.userType === 'agent' ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm' : 'border-border bg-card text-muted-foreground hover:bg-muted'}`}>
                            <input
                                type="radio"
                                name="userType"
                                value="agent"
                                checked={registerFormData?.userType === 'agent'}
                                onChange={handleRegisterInputChange}
                                className="accent-primary w-3.5 h-3.5 cursor-pointer"
                            />
                            <span className="truncate">Agent</span>
                        </label>
                        <label className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border cursor-pointer text-xs sm:text-sm font-medium transition-all select-none focus-within:ring-2 focus-within:ring-ring ${registerFormData?.userType === 'builder' ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm' : 'border-border bg-card text-muted-foreground hover:bg-muted'}`}>
                            <input
                                type="radio"
                                name="userType"
                                value="builder"
                                checked={registerFormData?.userType === 'builder'}
                                onChange={handleRegisterInputChange}
                                className="accent-primary w-3.5 h-3.5 cursor-pointer"
                            />
                            <span className="truncate">{t("builder") || "Builder"}</span>
                        </label>
                        <label className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border cursor-pointer text-xs sm:text-sm font-medium transition-all select-none focus-within:ring-2 focus-within:ring-ring ${registerFormData?.userType === 'agency' ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm' : 'border-border bg-card text-muted-foreground hover:bg-muted'}`}>
                            <input
                                type="radio"
                                name="userType"
                                value="agency"
                                checked={registerFormData?.userType === 'agency'}
                                onChange={handleRegisterInputChange}
                                className="accent-primary w-3.5 h-3.5 cursor-pointer"
                            />
                            <span className="truncate">{t("agency") || "Agency"}</span>
                        </label>
                    </div>
                </div>

                <div className="flex flex-col gap-1 sm:gap-2">
                    <label htmlFor="name" className="text-sm font-medium text-foreground sm:text-base">
                        {t("name")}
                        <span className="ms-1 text-destructive">*</span>
                    </label>
                    <input
                        type="text"
                        name="name"
                        id="name"
                        placeholder={t("enterYourName")}
                        className="bg-background text-foreground w-full rounded-xl border border-input p-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                        value={registerFormData?.name}
                        onChange={handleRegisterInputChange}
                        required
                    />
                </div>
                <div className="flex flex-col gap-1 sm:gap-2">
                    <label htmlFor="email" className="text-sm font-medium text-foreground sm:text-base">
                        {t("email")}
                        {!isMobileReq && <span className="ms-1 text-destructive">*</span>}
                    </label>
                    <input
                        type="text"
                        name="email"
                        id="email"
                        placeholder={t("enterEmail")}
                        className="bg-background text-foreground w-full rounded-xl border border-input p-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                        value={registerFormData?.email}
                        onChange={handleRegisterInputChange}
                        required={!isMobileReq}
                    />
                </div>
                <div className="flex flex-col gap-1 sm:gap-2">
                    <label htmlFor="phone" className="text-sm font-medium text-foreground sm:text-base">
                        {t("phoneNumber")}
                        {isMobileReq && <span className="ms-1 text-destructive">*</span>}
                    </label>
                    <div className="mobile-number">
                        <PhoneInput
                            country={process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase()}
                            enableAreaCodes={true}
                            inputProps={{
                                name: 'phone',
                                id: 'phone',
                                required: isMobileReq,
                                autoFocus: false,
                                maxLength: phoneConfig.maxLength,
                            }}
                            enableLongNumbers={phoneConfig.enableLongNumbers}
                            enableSearch={true}
                            searchPlaceholder={t("search")}
                            value={registerFormData?.phone}
                            onChange={handlePhoneChange}
                            containerClass="w-full"
                            inputClass="!bg-background !text-foreground !w-full !rounded-xl !h-14 !border !border-input"
                            dropdownClass="!bg-card !text-card-foreground !border-border"
                            buttonClass="!bg-background !w-10 h-14 !rounded-s-xl !border-input"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2 sm:gap-3">
                    <label
                        htmlFor="password"
                        className="text-sm font-medium text-foreground sm:text-base"
                    >
                        {t("password")}
                        <span className="ms-1 text-destructive">*</span>
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            id="password"
                            placeholder={t("enterYourPassword")}
                            className="bg-background text-foreground w-full rounded-xl border border-input p-2.5 pe-12 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                            value={registerFormData?.password}
                            onChange={handleRegisterInputChange}
                            required
                        />
                        <button
                            type="button"
                            className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? (
                                <FaEyeSlash className="h-4 w-4 sm:h-5 sm:w-5" />
                            ) : (
                                <FaEye className="h-4 w-4 sm:h-5 sm:w-5" />
                            )}
                        </button>
                    </div>
                    <div className="flex flex-col gap-1 sm:gap-2">
                        <label
                            htmlFor="confirmPassword"
                            className="text-sm font-medium text-foreground sm:text-base"
                        >
                            {t("confirmPassword")}
                            <span className="ms-1 text-destructive">*</span>
                        </label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                id="confirmPassword"
                                placeholder={t("enterConfirmPassword")}
                                className="bg-background text-foreground w-full rounded-xl border border-input p-2.5 pe-12 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                                value={registerFormData?.confirmPassword}
                                onChange={handleRegisterInputChange}
                                required
                            />
                            <button
                                type="button"
                                className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            >
                                {showConfirmPassword ? (
                                    <FaEyeSlash className="h-4 w-4 sm:h-5 sm:w-5" />
                                ) : (
                                    <FaEye className="h-4 w-4 sm:h-5 sm:w-5" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Terms and Privacy Checkbox */}
                <div className="flex items-start gap-2 pt-1 text-xs sm:text-sm text-muted-foreground">
                    <input
                        type="checkbox"
                        id="agreeTerms"
                        required
                        defaultChecked
                        className="mt-0.5 accent-primary rounded cursor-pointer w-4 h-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <label htmlFor="agreeTerms" className="cursor-pointer leading-tight">
                        {t("agreeTermsAndPrivacy") || "I agree to Terms & Conditions, Privacy Policy, & Cookie Policy"}
                    </label>
                </div>

                <button
                    type="submit"
                    className="brandBg primaryTextColor w-full rounded-xl p-2.5 text-sm transition-all hover:primaryBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3 sm:text-base font-semibold"
                >
                    {showLoader ? (
                        <ButtonLoader />
                    ) : (
                        t("register")
                    )}
                </button>
                <div className="flex flex-wrap justify-center items-center gap-1 text-sm sm:text-base">
                    <p className="text-muted-foreground">{t("alreadyHaveAccount")}</p>
                    <button
                        type="button"
                        className="text-primary font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
                        onClick={handleSignIn}
                    >
                        {t("signIn")}
                    </button>
                </div>
            </div>
        </form>
    );
};

export default RegisterForm
