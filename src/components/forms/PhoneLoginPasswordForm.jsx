import React, { useState } from 'react'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { useTranslation } from '../context/TranslationContext'
import ButtonLoader from '../ui/loaders/ButtonLoader'
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';

const PhoneLoginPasswordForm = ({
    phone,
    password,
    handlePasswordChange,
    confirmPassword,
    handleConfirmPasswordChange,
    onSubmit,
    showLoader
}) => {
    const t = useTranslation()
    const isRtl = useSSRSafeIsRTL()
    const [showPass, setShowPass] = useState(false)
    const [showConfirmPass, setShowConfirmPass] = useState(false)
    return (
        <form className='flex flex-col gap-3 px-4 py-6' onSubmit={(e) => {
            e.preventDefault();
            onSubmit(e);
        }}>
            <div className='flex flex-col gap-2'>
                <label className='mb-1 text-sm font-medium text-foreground' htmlFor='password'>
                    {t("password")}
                    <span className='ms-1 text-destructive'>*</span></label>
                <div className="relative">
                    <input
                        type={showPass ? 'text' : 'password'}
                        id='password'
                        value={password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        required
                        className="bg-background text-foreground w-full rounded-xl h-14 border border-input p-2.5 pe-12 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                        placeholder={t("enterYourPassword")}
                    />
                    <button
                        type="button"
                        className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => setShowPass(!showPass)}
                        aria-label={showPass ? "Hide password" : "Show password"}
                    >
                        {showPass ? (
                            <FaEyeSlash className="h-4 w-4 sm:h-5 sm:w-5" />
                        ) : (
                            <FaEye className="h-4 w-4 sm:h-5 sm:w-5" />
                        )}
                    </button>
                </div>
            </div>
            <div className='flex flex-col gap-2 mt-2'>
                <label className='mb-1 text-sm font-medium text-foreground' htmlFor='confirmPassword'>
                    {t("confirmPassword")}
                    <span className='ms-1 text-destructive'>*</span></label>
                <div className="relative">
                    <input
                        type={showConfirmPass ? 'text' : 'password'}
                        id='confirmPassword'
                        value={confirmPassword}
                        onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                        required
                        className="bg-background text-foreground w-full rounded-xl h-14 border border-input p-2.5 pe-12 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                        placeholder={t("enterYourPassword")}
                    />
                    <button
                        type="button"
                        className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                        aria-label={showConfirmPass ? "Hide password" : "Show password"}
                    >
                        {showConfirmPass ? (
                            <FaEyeSlash className="h-4 w-4 sm:h-5 sm:w-5" />
                        ) : (
                            <FaEye className="h-4 w-4 sm:h-5 sm:w-5" />
                        )}
                    </button>
                </div>
            </div>
            <div className='mt-6'>
                <button
                    type='submit'
                    className='w-full primaryBg text-white p-3 rounded-xl font-semibold transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    disabled={showLoader}
                >
                    {showLoader ? <ButtonLoader /> : t("submit")}
                </button>
            </div>
        </form>
    )
}

export default PhoneLoginPasswordForm