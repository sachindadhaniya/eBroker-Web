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
                {/* Account Benefits Banner (Magicbricks style) */}
                <div className="rounded-xl border border-teal-100 bg-gradient-to-br from-teal-50/80 to-emerald-50/40 p-2.5 sm:p-3 dark:border-teal-900/40 dark:from-teal-950/30 dark:to-emerald-950/20">
                    <div className="flex items-center gap-1.5 mb-1 text-xs font-bold text-teal-900 dark:text-teal-200">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0453fb] text-white text-[9px]">✓</span>
                        <span>{t("thingsYouCanDo") || "Things you Can Do with Your Account"}</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-gray-600 dark:text-gray-300">
                        <li className="flex items-center gap-1.5">
                            <span className="text-[#0453fb] font-bold text-xs">✓</span>
                            <span className="truncate">{t("postOneSinglePropertyFree") || "Post Property for FREE"}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="text-[#0453fb] font-bold text-xs">✓</span>
                            <span className="truncate">{t("accessOverLakhBuyers") || "Access 1 Lakh+ buyers"}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="text-[#0453fb] font-bold text-xs">✓</span>
                            <span className="truncate">{t("instantQueriesPhoneEmail") || "Instant buyer inquiries"}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="text-[#0453fb] font-bold text-xs">✓</span>
                            <span className="truncate">{t("trackPerformanceSearch") || "Search performance tracking"}</span>
                        </li>
                    </ul>
                </div>

                {/* Persona Selector (Magicbricks style) */}
                <div className="flex flex-col gap-1.5 sm:gap-2">
                    <label className="text-xs font-semibold sm:text-sm text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                        {t("iAm") || "I am"}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                        <label className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border cursor-pointer text-xs sm:text-sm font-medium transition-all select-none ${registerFormData?.userType === 'buyer' || !registerFormData?.userType ? 'border-[#0453fb] bg-[#0453fb]/10 text-[#0453fb] font-semibold shadow-sm' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                            <input
                                type="radio"
                                name="userType"
                                value="buyer"
                                checked={registerFormData?.userType === 'buyer' || !registerFormData?.userType}
                                onChange={handleRegisterInputChange}
                                className="accent-[#0453fb] w-3.5 h-3.5 cursor-pointer"
                            />
                            <span className="truncate">{t("buyerOwnerTenant") || "Buyer/Owner/Tenant"}</span>
                        </label>
                        <label className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border cursor-pointer text-xs sm:text-sm font-medium transition-all select-none ${registerFormData?.userType === 'agent' ? 'border-[#0453fb] bg-[#0453fb]/10 text-[#0453fb] font-semibold shadow-sm' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                            <input
                                type="radio"
                                name="userType"
                                value="agent"
                                checked={registerFormData?.userType === 'agent'}
                                onChange={handleRegisterInputChange}
                                className="accent-[#0453fb] w-3.5 h-3.5 cursor-pointer"
                            />
                            <span className="truncate">Agent</span>
                        </label>
                        <label className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border cursor-pointer text-xs sm:text-sm font-medium transition-all select-none ${registerFormData?.userType === 'builder' ? 'border-[#0453fb] bg-[#0453fb]/10 text-[#0453fb] font-semibold shadow-sm' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                            <input
                                type="radio"
                                name="userType"
                                value="builder"
                                checked={registerFormData?.userType === 'builder'}
                                onChange={handleRegisterInputChange}
                                className="accent-[#0453fb] w-3.5 h-3.5 cursor-pointer"
                            />
                            <span className="truncate">{t("builder") || "Builder"}</span>
                        </label>
                    </div>
                </div>

                <div className="flex flex-col gap-1 sm:gap-2">
                    <label htmlFor="name" className="text-sm font-medium sm:text-base">
                        {t("name")}
                        <span className="ms-1 text-red-600">*</span>
                    </label>
                    <input
                        type="text"
                        name="name"
                        id="name"
                        placeholder={t("enterYourName")}
                        className="primaryBackgroundBg w-full rounded border-none p-2 text-sm outline-none sm:p-[10px] sm:text-base md:text-base"
                        value={registerFormData?.name}
                        onChange={handleRegisterInputChange}
                        required
                    />
                </div>
                <div className="flex flex-col gap-1 sm:gap-2">
                    <label htmlFor="email" className="text-sm font-medium sm:text-base">
                        {t("email")}
                        {!isMobileReq && <span className="ms-1 text-red-600">*</span>}
                    </label>
                    <input
                        type="text"
                        name="email"
                        id="email"
                        placeholder={t("enterEmail")}
                        className="primaryBackgroundBg w-full rounded border-none p-2 text-sm outline-none sm:p-[10px] sm:text-base md:text-base"
                        value={registerFormData?.email}
                        onChange={handleRegisterInputChange}
                        required={!isMobileReq}
                    />
                </div>
                <div className="flex flex-col gap-1 sm:gap-2">
                    <label htmlFor="phone" className="text-sm font-medium sm:text-base">
                        {t("phoneNumber")}
                        {isMobileReq && <span className="ms-1 text-red-600">*</span>}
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
                            inputClass="!primaryBackgroundBg !w-full !rounded-lg !h-14 !border !newBorderColor "
                            dropdownClass="!primaryBackgroundBg"
                            buttonClass="!primaryBackgroundBg !w-10 h-14 !rounded-tl-lg !rounded-bl-lg !newBorderColor"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1 sm:gap-2">
                    <label
                        htmlFor="password"
                        className="text-sm font-medium sm:text-base"
                    >
                        {t("password")}
                        <span className="ms-1 text-red-600">*</span>
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            id="password"
                            placeholder={t("enterYourPassword")}
                            className="primaryBackgroundBg w-full rounded border-none p-2 text-sm outline-none sm:p-[10px] sm:text-base md:text-base"
                            value={registerFormData?.password}
                            onChange={handleRegisterInputChange}
                            required
                        />
                        <button
                            type="button"
                            className={`absolute w-8 h-8 md:w-10 md:h-10 flex items-center justify-center primaryBackgroundBg ${isRtl ? "left-1 top-1/2 -translate-y-1/2" : "right-2 top-1/2 -translate-y-1/2 sm:right-1"}`}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? (
                                <FaEyeSlash className="h-4 w-4 hover:opacity-100 sm:h-5 sm:w-5" />
                            ) : (
                                <FaEye className="h-4 w-4 hover:opacity-100 sm:h-5 sm:w-5" />
                            )}
                        </button>
                    </div>
                    <div className="flex flex-col gap-1 sm:gap-2">
                        <label
                            htmlFor="confirmPassword"
                            className="text-sm font-medium sm:text-base"
                        >
                            {t("confirmPassword")}
                            <span className="ms-1 text-red-600">*</span>
                        </label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                id="confirmPassword"
                                placeholder={t("enterConfirmPassword")}
                                className="primaryBackgroundBg w-full rounded border-none p-2 text-sm outline-none sm:p-[10px] sm:text-base md:text-base"
                                value={registerFormData?.confirmPassword}
                                onChange={handleRegisterInputChange}
                                required
                            />
                            <button
                                type="button"
                                className={`absolute w-8 h-8 md:w-10 md:h-10 flex items-center justify-center primaryBackgroundBg ${isRtl ? "left-1 top-1/2 -translate-y-1/2" : "right-2 top-1/2 -translate-y-1/2 sm:right-1"}`}
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? (
                                    <FaEyeSlash className="h-4 w-4  hover:opacity-100 sm:h-5 sm:w-5" />
                                ) : (
                                    <FaEye className="h-4 w-4  hover:opacity-100 sm:h-5 sm:w-5" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Terms and Privacy Checkbox */}
                <div className="flex items-start gap-2 pt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    <input
                        type="checkbox"
                        id="agreeTerms"
                        required
                        defaultChecked
                        className="mt-0.5 accent-[#0453fb] rounded cursor-pointer w-4 h-4"
                    />
                    <label htmlFor="agreeTerms" className="cursor-pointer leading-tight">
                        {t("agreeTermsAndPrivacy") || "I agree to Terms & Conditions, Privacy Policy, & Cookie Policy"}
                    </label>
                </div>

                <button
                    type="submit"
                    className="brandBg primaryTextColor w-full rounded-lg p-2 text-sm transition-all hover:primaryBg sm:p-[10px] sm:text-base md:text-base font-semibold"
                >
                    {showLoader ? (
                        <ButtonLoader />
                    ) : (
                        t("register")
                    )}
                </button>
                <div className="flex flex-wrap justify-center text-sm sm:text-base">
                    <p className="me-1 text-[#555]">{t("alreadyHaveAccount")}</p>
                    <div
                        className="secondryTextColor font-bold transition-colors hover:cursor-pointer"
                        onClick={handleSignIn}
                    >
                        {t("signIn")}
                    </div>
                </div>
            </div>
        </form>
    );
};

export default RegisterForm
