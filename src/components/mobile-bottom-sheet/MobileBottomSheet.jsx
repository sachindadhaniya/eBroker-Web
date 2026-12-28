import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from '@/components/ui/sheet';
import { useTranslation } from '../context/TranslationContext';
import { useRouter } from 'next/router';
import { usePathname } from 'next/navigation';
const MobileBottomSheet = ({ isOpen = true }) => {
    const [isVisible, setIsVisible] = useState(isOpen);
    const [hasClosedOnce, setHasClosedOnce] = useState(false);
    const [showAppNotInstalledPopup, setShowAppNotInstalledPopup] = useState(false);
    const settings = useSelector(state => state.WebSetting?.data);
    const router = useRouter();
    const t = useTranslation();

    const path = usePathname();

    // Get app links from settings data
    const androidAppLink = settings?.playstore_id;
    const iosAppLink = settings?.appstore_id;
    const appName = settings?.company_name || 'Square29';

    const appScheme = settings?.schema_for_deeplink || 'square29';

    // Detect device type
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const isAndroid = /android/i.test(userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !window.MSStream;
    const currentStoreLink = isAndroid ? androidAppLink : isIOS ? iosAppLink : androidAppLink;

    // Update visibility when isOpen prop changes
    useEffect(() => {
        setIsVisible(isOpen);
    }, [isOpen]);

    useEffect(() => {
        // Check if user has already closed the sheet in this session
        const hasClosedSheet = sessionStorage.getItem('hasClosedBottomSheet');
        if (hasClosedSheet) {
            setIsVisible(false);
        }

        // Handle app visibility changes to detect if the app opened
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                // Only clear popup if opened <1s ago, so returning to the browser after a "no handler" error doesn't clear it
                if (Date.now() - window.lastDeepLinkAttempt < 1000) {
                    setShowAppNotInstalledPopup(false);
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    const handleClose = () => {
        setIsVisible(false);
        setHasClosedOnce(true);
        // Store in session storage to prevent showing again during this session
        sessionStorage.setItem('hasClosedBottomSheet', 'true');
    };

    const handleOpenApp = () => {
        // Create the deep link properly
        const sanitizedAppName = appScheme.trim().toLowerCase();

        // Use the full path from navigation
        const currentPath = path;
        // Get the hostname
        const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

        // Different formats for Android and iOS for better compatibility
        let deepLink = `${sanitizedAppName}://${hostname}${currentPath}`;

        // Store timestamp of attempt for better visibility change detection
        window.lastDeepLinkAttempt = Date.now();

        // Set up app detection before attempting to open the app
        // This ensures we catch the app not installed scenario
        const start = Date.now();

        // Pre-emptive timeout - will trigger if app doesn't open
        const appCheckTimeout = setTimeout(() => {
            // Only show popup if we're still in the browser (app didn't open)
            if (!document.hidden) {
                console.error("App not installed, showing popup");
                setShowAppNotInstalledPopup(true);
            }
        }, 2000); // Increased to 2000ms for more reliability

        // For iOS: Try using iframe method first (better compatibility)
        if (isIOS) {
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.src = deepLink;
            document.body.appendChild(iframe);

            setTimeout(() => {
                document.body.removeChild(iframe);
            }, 100);
        }

        // For Android specifically, handle intent failures
        if (isAndroid) {
            // Add a more reliable fallback for Android
            // This will catch the "Failed to launch intent" error
            window.onerror = function (message, source, lineno, colno, error) {
                if (message.includes('Failed to launch') && message.includes('intent://')) {
                    clearTimeout(appCheckTimeout);

                    setShowAppNotInstalledPopup(true);

                    // Reset error handler after handling this error
                    window.onerror = null;
                    return true; // Prevents the error from showing in console
                }
            };
        }

        try {
            // Attempt to open the app via deep link
            window.location.href = deepLink;
        } catch (e) {
            console.error("Error opening app:", e);
            clearTimeout(appCheckTimeout);
            // Immediately show popup if there's an error
            setShowAppNotInstalledPopup(true);
        }
    };

    const handleDownloadApp = () => {
        // Close popup and open appropriate store
        setShowAppNotInstalledPopup(false);

        if (currentStoreLink) {
            window.location.href = currentStoreLink;
        } else {
            // Fallback to generic app stores if specific links are not available
            if (isAndroid) {
                window.location.href = `https://play.google.com/store/search?q=${appName}&c=apps`;
            } else if (isIOS) {
                window.location.href = `https://apps.apple.com/search?term=${appName}`;
            }
        }
    };

    // Hide on non-mobile devices
    if (typeof window !== 'undefined' && window.innerWidth >= 769) {
        return null;
    }

    return (
        <>
            {/* Main Bottom Sheet */}
            <Sheet open={isVisible} onOpenChange={setIsVisible}>
                <SheetContent
                    side="bottom"
                    className="rounded-t-2xl border-t border-border bg-card text-card-foreground p-0 h-auto max-h-[80vh] overflow-hidden shadow-card"
                    onInteractOutside={(e) => {
                        // Prevent closing when clicking outside
                        e.preventDefault();
                    }}
                    onEscapeKeyDown={(e) => {
                        // Prevent closing on Escape key
                        e.preventDefault();
                    }}
                >
                    <div className="p-6">
                        {/* App Promotion Section */}
                        <div className="flex items-center mb-6">
                            <div className="w-12 h-12 bg-primary text-primary-foreground rounded-xl flex items-center justify-center me-4 flex-shrink-0 shadow-sm">
                                <span className="text-2xl font-bold">
                                    {appName?.charAt(0)?.toUpperCase()}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-lg font-bold text-foreground mb-1 truncate">
                                    {appName}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    {t("betterExperienceInApp")}
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <button
                                type="button"
                                className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 px-4 font-semibold text-base transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={handleOpenApp}
                            >
                                {t("openInApp")}
                            </button>
                            <button
                                type="button"
                                className="flex-1 bg-muted text-foreground rounded-xl py-3 px-4 font-semibold text-base transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={handleClose}
                            >
                                {t("cancel")}
                            </button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>

            {/* App Not Installed Popup */}
            {showAppNotInstalledPopup && (
                <div
                    className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowAppNotInstalledPopup(false)}
                    />

                    {/* Popup Content */}
                    <div className="relative rounded-2xl border border-border bg-card text-card-foreground p-6 max-w-sm w-full shadow-card">
                        <h3 className="text-lg font-bold text-foreground mb-3">
                            {t("appNotInstalled", { appName: appName })}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-6">
                            {isAndroid
                                ? t("downloadPromptPlayStore")
                                : t("downloadPromptAppStore")}
                        </p>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 px-4 font-semibold text-base transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={handleDownloadApp}
                            >
                                {isAndroid ? t("playStore") : t("appStore")}
                            </button>
                            <button
                                type="button"
                                className="flex-1 bg-muted text-foreground rounded-xl py-3 px-4 font-semibold text-base transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => setShowAppNotInstalledPopup(false)}
                            >
                                {t("cancel")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default MobileBottomSheet; 