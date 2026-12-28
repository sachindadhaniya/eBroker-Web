import { useState } from 'react';
import AuthButton from '../reusable-components/AuthButton';
import { RiMailSendFill } from 'react-icons/ri';
import { FcGoogle } from 'react-icons/fc';
import ButtonLoader from '../ui/loaders/ButtonLoader';
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useTranslation } from '../context/TranslationContext';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { getPhoneInputConfig } from '@/utils/phoneUtils';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';


const PhoneLoginForm = ({
    value,
    setValue,
    onSignUp,
    AllowSocialLogin,
    handleEmailLoginshow,
    CompanyName,
    handleGoogleSignup,
    ShowPhoneLogin,
    showLoader,
    handlesignUp,
    ShowEmailLogin,
    phonePassword,
    setPhonePassword,
    handleCheckPhoneNumber,
    handlePhoneLoginWithPassword,
    handlePhoneForgotPassword,
    showPasswordInput
}) => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();
    const [showPassword, setShowPassword] = useState(false);
    const [phoneCountry, setPhoneCountry] = useState(process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase());

    const handleInputChange = (value, data) => {
        setValue((prev) => ({
            ...prev,
            number: value,
            countryCode: data?.dialCode
        }));
        if (data?.countryCode) setPhoneCountry(data.countryCode);
    }

    const phoneConfig = getPhoneInputConfig(phoneCountry);

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                // Step 1: Check phone number (no password required yet)
                if (!showPasswordInput) {
                    handleCheckPhoneNumber(e);
                } else {
                    // Step 2: Submit with password
                    handlePhoneLoginWithPassword(e);
                }
            }}
        >
            <div className="flex w-full flex-col justify-center gap-3 p-3 sm:gap-6 sm:p-3 md:p-4">
                <div className="flex flex-col text-base sm:text-lg">
                    <h4 className="text-base font-semibold text-foreground md:text-2xl">
                        {t("enterMobile")}
                    </h4>
                    <div className="text-muted-foreground text-sm font-normal md:text-base">
                        {t("sendCode")}
                    </div>
                </div>
                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="phoneNumber"
                        className="text-sm font-medium text-foreground sm:text-base"
                    >
                        {t("phoneNumber")}
                        <span className="ms-1 text-destructive">*</span>
                    </label>
                    <div className="mobile-number">
                        <PhoneInput
                            country={process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase()}
                            enableAreaCodes={true}
                            inputProps={{
                                name: 'phoneNumber',
                                id: 'phoneNumber',
                                required: true,
                                autoFocus: true,
                                maxLength: phoneConfig.maxLength,
                            }}
                            enableLongNumbers={phoneConfig.enableLongNumbers}
                            enableSearch={true}
                            searchPlaceholder={t("search")}
                            value={value.number}
                            onChange={(phone, data) => handleInputChange(phone, data)}
                            containerClass="w-full"
                            inputClass="!bg-background !text-foreground !w-full !rounded-xl !h-14 !border !border-input"
                            dropdownClass="!bg-card !text-card-foreground !border-border"
                            buttonClass="!bg-background !w-10 h-14 !rounded-s-xl !border-input"
                            disabled={showPasswordInput}
                        />
                    </div>
                </div>
                {showPasswordInput && (
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="password"
                            className="text-sm font-medium text-foreground sm:text-base"
                        >
                            {t("password")}
                            <span className="ms-1 text-destructive">*</span>
                        </label>
                        <div className="mobile-number relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                className="bg-background text-foreground w-full rounded-xl h-14 border border-input p-2.5 pe-12 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                                placeholder={t("enterYourPassword")}
                                value={phonePassword}
                                onChange={(e) => setPhonePassword(e.target.value)}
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
                        <button
                            type="button"
                            className="self-end text-sm font-medium hover:underline brandColor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
                            onClick={handlePhoneForgotPassword}
                            aria-label={t("forgotPassword")}
                        >
                            {t("forgotPassword")}
                        </button>
                    </div>
                )}
                <button
                    type="submit"
                    className="primaryBg text-primary-foreground w-full rounded-xl p-2.5 text-sm font-semibold transition-all hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3 sm:text-base disabled:opacity-60 disabled:cursor-not-allowed"
                    disabled={showLoader}
                >
                    {showLoader ? (
                        <ButtonLoader />
                    ) : (
                        t("continue")
                    )}
                </button>
                <div className="flex flex-wrap justify-center items-center gap-1 text-sm sm:text-base">
                    <p className="text-muted-foreground">{t("dontHaveAccount")}</p>
                    <button
                        type="button"
                        className="text-primary font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
                        onClick={handlesignUp}
                    >
                        {t("registerNow")}
                    </button>
                </div>
                {(AllowSocialLogin || ShowEmailLogin) && (
                    <>
                        <div className="flex items-center justify-between">
                            <hr className="border-border flex-grow border-0 border-t-[1.5px] border-dashed sm:border-t-[1.9px]" />
                            <div className="bg-muted text-muted-foreground mx-2 rounded-full px-3 py-1 text-xs font-medium capitalize sm:mx-4">
                                {t("OR")}
                            </div>
                            <hr className="border-border flex-grow border-0 border-t-[1.5px] border-dashed sm:border-t-[1.9px]" />
                        </div>
                    </>
                )}
                {ShowEmailLogin && (
                    <AuthButton
                        onClick={handleEmailLoginshow}
                        icon={<RiMailSendFill size={25} />}
                        text={t("CWE")}
                    />
                )}
                {AllowSocialLogin && (
                    <AuthButton
                        onClick={handleGoogleSignup}
                        icon={
                            <FcGoogle className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                        }
                        text={t("CWG")}
                    />
                )}
            </div>
        </form>
    );
};

export default PhoneLoginForm