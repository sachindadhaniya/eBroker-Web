import ButtonLoader from '../ui/loaders/ButtonLoader';
import AuthButton from '../reusable-components/AuthButton';
import { FcGoogle, FcPhoneAndroid } from 'react-icons/fc';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useTranslation } from '../context/TranslationContext';
import { useState } from 'react';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';


// Email Login Form
const EmailLoginForm = ({
    signInFormData,
    handleSignInInputChange,
    SignInWithEmail,
    handlesignUp,
    AllowSocialLogin,
    ShowPhoneLogin,
    handlePhoneLogin,
    handleGoogleSignup,
    showLoader,
    emailReverify,
    onForgotPasswordClick,
    handleResendOTP,
    showEmailLoginForm,
    showEmailContent
}) => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();
    const [showPassword, setShowPassword] = useState(false);

    return (
        <form>
            <div className="flex w-full flex-col justify-center gap-3 p-3 sm:gap-4 sm:p-3 md:p-4">
                {showEmailLoginForm && showEmailContent ? (
                    <>
                        <div className="flex flex-col gap-1 sm:gap-2">
                            <label htmlFor="email" className="text-sm font-medium text-foreground sm:text-base">
                                {t("email")}
                                <span className="ms-1 text-destructive">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                id="email"
                                placeholder={t("enterYourEmail")}
                                className="bg-background text-foreground placeholder:text-muted-foreground border border-input w-full rounded-xl p-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3 sm:text-base"
                                value={signInFormData?.email}
                                onChange={handleSignInInputChange}
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-1 sm:gap-2">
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
                                    className="bg-background text-foreground placeholder:text-muted-foreground border border-input w-full rounded-xl p-2.5 pe-11 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3 sm:pe-12 sm:text-base"
                                    value={signInFormData?.password}
                                    onChange={handleSignInInputChange}
                                    required
                                />
                                <button
                                    type="button"
                                    className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-9 md:h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="button"
                                className="text-sm font-bold text-primary underline transition-colors hover:opacity-80 sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                                onClick={onForgotPasswordClick}
                            >
                                {t("forgotPasswd")}
                            </button>
                        </div>
                        {emailReverify ? (
                            <button
                                type="button"
                                className="brandBg primaryTextColor w-full rounded-xl p-2.5 text-sm font-semibold transition-all hover:opacity-90 sm:p-3 sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={handleResendOTP}
                                disabled={showLoader}
                            >
                                {showLoader ? (
                                    <ButtonLoader />
                                ) : (
                                    t("resendVerificationCode")
                                )}
                            </button>
                        ) : (
                            <button
                                type="submit"
                                className="primaryBg text-primary-foreground w-full rounded-xl p-2.5 text-sm font-semibold transition-all hover:opacity-90 sm:p-3 sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 disabled:cursor-not-allowed"
                                disabled={showLoader}
                                onClick={(e) => SignInWithEmail(e)}
                            >
                                {showLoader ? (
                                    <ButtonLoader />
                                ) : (
                                    t("signIn")
                                )}
                            </button>
                        )}
                    </>
                ) : null}
                {(ShowPhoneLogin || showEmailLoginForm) ? (
                    <div className="flex flex-wrap justify-center text-sm sm:text-base">
                        <p className="me-1 text-muted-foreground">{t("dontHaveAccount")}</p>
                        <button
                            type="button"
                            className="text-primary font-bold transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                            onClick={handlesignUp}
                        >
                            {t("registerNow")}
                        </button>
                    </div>
                ) : null}
                {(AllowSocialLogin || ShowPhoneLogin) && (
                    <div className="mt-1 flex items-center justify-between sm:mt-2">
                        <hr className="border-border flex-grow border-0 border-t-[1.5px] border-dashed sm:border-t-[1.9px]" />
                        <div className="bg-muted text-muted-foreground mx-2 rounded-full px-3 py-1 text-sm font-medium capitalize sm:mx-4">
                            {t("OR")}
                        </div>
                        <hr className="border-border flex-grow border-0 border-t-[1.5px] border-dashed sm:border-t-[1.9px]" />
                    </div>
                )}
                {ShowPhoneLogin && (
                    <AuthButton
                        text={t("CWP")}
                        onClick={handlePhoneLogin}
                        icon={
                            <FcPhoneAndroid className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                        }
                    />
                )}
                {AllowSocialLogin && (
                    <AuthButton
                        text={t("CWG")}
                        onClick={handleGoogleSignup}
                        icon={<FcGoogle className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />}
                    />
                )}
            </div>
        </form>
    );
};

export default EmailLoginForm