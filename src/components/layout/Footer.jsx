"use client";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { webSettingsQueryDef, customPagesQueryDef } from "@/lib/siteQueries";
import {
  FaFacebookF, FaPhoneAlt, FaYoutube, FaLinkedinIn
} from "react-icons/fa";
import Image from "next/image";
import { useTranslation } from "../context/TranslationContext";
import Link from "next/link";
import { PiMapPinFill } from "react-icons/pi";
import { BiSolidEnvelope } from "react-icons/bi";
import CustomLink from "../context/CustomLink";
import playStore from "@/assets/playStore.svg";
import AppleStore from "@/assets/Apple.svg";
import { AiFillInstagram } from "react-icons/ai";
import { FaXTwitter } from "react-icons/fa6";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import Logo from "@/assets/whitelogo.png";
import { getProjectFilters } from "@/utils/helperFunction";
import { useSSRSafeLocation } from "@/hooks/useSSRSafeLocation";

// Helper: Render only if value exists
function RenderIf({ condition, children }) {
  return condition ? children : null;
}

const Footer = () => {
  const t = useTranslation();
  const router = useRouter();
  // Prefer the react-query cache (SSR-prefetched, consistent server/first client render) over Redux, which only populates post-mount — see the matching fix in Header.jsx.
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  // Same queryKey Header.jsx uses (["customPages", lang]) — react-query dedupes to one shared cache entry. Reading it directly instead of Redux's cacheData.customPages avoids a hydration mismatch: that redux-persist'd slice may already hold a stale value from an earlier visit, while this query is never SSR-prefetched so both server and client start identically undefined — see customPagesQueryDef.
  const customPagesQuery = useQuery(customPagesQueryDef(router?.query?.lang));
  const currentYear = new Date().getFullYear();
  // SSR-safe: {} (no location filter) until mounted, matching what SSR always produces — see useSSRSafeLocation.
  const locationData = useSSRSafeLocation();

  const companyName = webSettings?.company_name || "Square29";
  const companyDescription = webSettings?.translated_company_description || webSettings?.company_description;
  const address = webSettings?.company_address;
  const email = webSettings?.company_email;
  const phone1 = webSettings?.company_tel1;
  const phone2 = webSettings?.company_tel2;
  const defaultPhoneNumbers = [phone1, phone2].filter(Boolean);

  // Top Contact Bar configuration from Admin
  const contactWidget = webSettings?.footer_contact_widget;
  const isContactBarEnabled = contactWidget ? contactWidget.enabled !== false : true;
  const showAddress = contactWidget ? contactWidget.show_address !== false : true;
  const showEmail = contactWidget ? contactWidget.show_email !== false : true;
  const showPhones = contactWidget ? contactWidget.show_phones !== false : true;
  const displayAddress = contactWidget?.custom_address || address;
  const displayEmail = contactWidget?.custom_email || email;
  const displayPhones = contactWidget?.custom_phones
    ? contactWidget.custom_phones.split(",").map((p) => p.trim()).filter(Boolean)
    : defaultPhoneNumbers;
  const workingHours = contactWidget?.working_hours;

  // Dynamic Navigation Columns configured in Admin
  const customColumns = webSettings?.footer_navigation_columns;
  const activeFooterColumns = useMemo(() => {
    if (Array.isArray(customColumns) && customColumns.length > 0) {
      return customColumns
        .filter((col) => col.is_active !== false)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    }
    return null;
  }, [customColumns]);

  // Fallback default columns when no custom columns are configured
  const defaultPropertyLinks = [
    { href: "/properties", label: t("allProperties") },
    { href: "/developers", label: "Builders & Developers" },
    { href: "/agencies", label: "Real Estate Agencies" },
    { href: `/projects${getProjectFilters("", { flags: { promoted: 1 } }, locationData)}`, label: t("featuredProjects") },
    { href: `/properties${getProjectFilters("", { flags: { promoted: 1 } }, locationData)}`, label: t("featuredProperties") },
    { href: "/properties-on-map", label: t("propertiesOnMap") },
    {
      href: `/properties${getProjectFilters("", { flags: { most_views: 1 } }, locationData)}`,
      label: t("mostViewedProperties"),
    },
    {
      href: `/properties${getProjectFilters("", { flags: { most_liked: 1 } }, locationData)}`,
      label: t("mostFavouriteProperties"),
    },
    {
      href: `/properties${getProjectFilters("", { flags: { nearby: 1 } }, locationData)}`,
      label: t("propertiesNearbyCity"),
    },
    { href: "/projects", label: t("upcomingProjects") },
  ];

  const defaultQuickLinks = [
    { href: "/", label: t("home") },
    { href: "/rent-agreement", label: "Digital Rent Agreement" },
    { href: "/rera-verify", label: "RERA Verification" },
    { href: "/nri-corner", label: "NRI Corner" },
    { href: "/ai-fintech-hub", label: "AI & Fintech Hub" },
    { href: "/global-proptech-lab", label: "Global PropTech Lab" },
    { href: "/faqs", label: t("faqs") },
    { href: "/about-us", label: t("aboutUs") },
    { href: "/terms-and-conditions", label: t("termsAndConditions") },
    { href: "/subscription-plan", label: t("subscriptionPlan") },
    { href: "/privacy-policy", label: t("privacyPolicy") },
    { href: "/all/articles", label: t("articles") },
    { href: "/contact-us", label: t("contactUs") },
    ...(customPagesQuery.data?.map((page) => ({
      href: `/more-pages/${page?.slug_id}`,
      label: page?.title,
    })) || []),
  ];

  // App Download Widget
  const appWidget = webSettings?.footer_app_widget;
  const isAppWidgetEnabled = appWidget ? appWidget.enabled !== false : true;
  const appLinks = [
    { href: appWidget?.appstore_url || webSettings?.appstore_id, label: t("appStore"), icon: "apple" },
    { href: appWidget?.playstore_url || webSettings?.playstore_id, label: t("googlePlay"), icon: "google" },
  ];

  // Social Media Links
  const socialConfig = webSettings?.footer_social_links;
  const socialLinks = {
    facebook: socialConfig?.facebook || webSettings?.facebook_id,
    twitter: socialConfig?.twitter || webSettings?.twitter_id,
    instagram: socialConfig?.instagram || webSettings?.instagram_id,
    youtube: socialConfig?.youtube || webSettings?.youtube_id,
    linkedin: socialConfig?.linkedin || webSettings?.linkedin_id,
  };

  // Bottom Legal Links
  const bottomLinksConfig = webSettings?.footer_bottom_links;
  const activeBottomLinks = useMemo(() => {
    if (Array.isArray(bottomLinksConfig) && bottomLinksConfig.length > 0) {
      return bottomLinksConfig.filter((l) => l.is_active !== false);
    }
    return [];
  }, [bottomLinksConfig]);

  // Formatted Copyright
  const formattedCopyright = useMemo(() => {
    const raw = webSettings?.footer_copyright_text || `${t("copyright")} \u00a9 {{year}} {{company}}. ${t("allRightsReserved")}`;
    return raw
      .replace(/\{\{year\}\}/g, currentYear)
      .replace(/\{\{company\}\}/g, companyName);
  }, [webSettings?.footer_copyright_text, currentYear, companyName, t]);

  return (
    <footer
      className="brandBg"
      style={{
        backgroundColor: webSettings?.footer_background_color || undefined,
        color: webSettings?.footer_text_color || undefined,
        backgroundImage: webSettings?.footer_background_image ? `url(${webSettings.footer_background_image})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="container w-full min-h-[400px]">
        {/* Top Contact Bar */}
        <RenderIf
          condition={isContactBarEnabled && (displayAddress || displayEmail || (displayPhones && displayPhones.length))}
        >
          <div className="grid grid-cols-1 gap-4 px-4 py-6 md:grid-cols-12 md:px-4 md:py-12">
            <div className="col-span-12 flex flex-col gap-4 md:col-span-4 lg:col-span-12 xl:col-span-4">
              <CustomLink href="/" className="flex items-center" aria-label={`${companyName || t("home")}`}>
                <ImageWithPlaceholder
                  src={webSettings?.web_footer_logo ? webSettings?.web_footer_logo : Logo}
                  alt={companyName || "logo"}
                  width={176}
                  height={56}
                  className="h-14 w-44 aspect-[17/56] object-cover"
                  loading="lazy"
                />
              </CustomLink>
              <div className="min-h-[60px]">
                <h2 className="primaryTextColor text-base font-medium leading-relaxed">
                  {contactWidget?.company_description || companyDescription || t("companyFooterDescription")}
                </h2>
              </div>
            </div>
            <div className="col-span-12 flex flex-col gap-4 rounded-2xl bg-black p-4 md:col-span-8 lg:col-span-12 xl:col-span-8 md:flex-row lg:flex-col xl:flex-row md:px-2 lg:px-4 lg:justify-evenly md:flex-wrap xl:flex-nowrap">
              {/* Address */}
              <RenderIf condition={showAddress && displayAddress}>
                <div className="flex items-center gap-2 md:w-auto lg:border-b lg:border-[#F5F5F429] lg:py-4 xl:border-none xl:py-0">
                  <span className="inline-flex items-center justify-center rounded-md bg-[#F5F5F429] bg-opacity-10 p-3">
                    <PiMapPinFill className="fill-white" size={24} />
                  </span>
                  <span className="max-w-sm text-base text-white">
                    {displayAddress}
                  </span>
                  <div className="ml-6 hidden h-10 w-px bg-white/20 xl:block"></div>
                </div>
              </RenderIf>
              {/* Email */}
              <RenderIf condition={showEmail && displayEmail}>
                <div className="flex items-center gap-2 md:w-auto lg:border-b lg:border-[#F5F5F429] lg:py-4 xl:border-none xl:py-0">
                  <span className="inline-flex items-center justify-center rounded-md bg-[#F5F5F429] bg-opacity-10 p-3">
                    <BiSolidEnvelope className="fill-white" size={24} />
                  </span>
                  <Link
                    href={`mailto:${displayEmail}`}
                    target="_blank"
                    className="h-fit w-fit text-base text-white"
                    tabIndex={0}
                    aria-label={`${t("emailUs")}: ${displayEmail}`}
                  >
                    {displayEmail}
                  </Link>
                  {displayPhones && displayPhones.length > 0 && <div className="ml-6 hidden h-10 w-px bg-white/20 xl:block"></div>}
                </div>
              </RenderIf>
              {/* Phone Numbers */}
              <RenderIf condition={showPhones && displayPhones && displayPhones.length}>
                <div className="flex items-center gap-2 md:w-auto lg:py-4 xl:border-none xl:py-0">
                  <span className="inline-flex items-center justify-center rounded-md bg-[#F5F5F429] bg-opacity-10 p-3">
                    <FaPhoneAlt className="fill-white" size={24} />
                  </span>
                  <div className="flex flex-col text-base text-white">
                    {displayPhones.map((num, idx) => (
                      <Link
                        key={idx}
                        href={`tel:${num}`}
                        className="h-fit w-fit"
                        tabIndex={0}
                        aria-label={`${t("phoneNumber")}: ${num}`}
                      >
                        <span className="ltr-number">{num}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </RenderIf>
            </div>
          </div>
        </RenderIf>

        {/* Main Footer Grid */}
        <div className="primaryTextColor grid gap-y-12 sm:gap-12 px-4 py-6 grid-cols-12">
          {/* Dynamic Columns configured in Admin */}
          {activeFooterColumns && activeFooterColumns.length > 0 ? (
            activeFooterColumns.map((col) => (
              <div
                key={col.id || col.title}
                className={`col-span-12 sm:col-span-6 ${
                  activeFooterColumns.length >= 3
                    ? (isAppWidgetEnabled && appLinks?.some((l) => Boolean(l.href)) ? "lg:col-span-4 xl:col-span-3" : "lg:col-span-4")
                    : "lg:col-span-6"
                }`}
              >
                <h2 className="mb-3 border-b border-white/20 pb-3 text-xl font-semibold md:mb-6 md:pb-6">
                  {col.title}
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(col.links || [])
                    .filter((l) => l.is_active !== false)
                    .map((link, idx) => (
                      <CustomLink
                        key={idx}
                        href={link.route || "#"}
                        target={link.open_new_tab ? "_blank" : undefined}
                        className="hover-underline-animation h-fit w-fit text-white truncate max-w-[200px]"
                        tabIndex={0}
                        aria-label={link.title}
                      >
                        {link.title}
                      </CustomLink>
                    ))}
                </div>
              </div>
            ))
          ) : (
            <>
              {/* Default Property Listing */}
              <div
                className={`col-span-12 sm:col-span-6 ${
                  isAppWidgetEnabled && appLinks?.every((link) => link.href !== null)
                    ? "lg:col-span-6 xl:col-span-4"
                    : "lg:col-span-6"
                }`}
              >
                <h2 className="mb-3 border-b border-white/20 pb-3 text-xl font-semibold md:mb-6 md:pb-6">
                  {t("propertyListing")}
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {defaultPropertyLinks?.map((link) => (
                    <CustomLink
                      key={link.href}
                      href={link.href}
                      className="hover-underline-animation h-fit w-fit text-white"
                      tabIndex={0}
                      aria-label={link.label}
                    >
                      {link.label}
                    </CustomLink>
                  ))}
                </div>
              </div>

              {/* Default Quick Links */}
              <div
                className={`col-span-12 sm:col-span-6 ${
                  isAppWidgetEnabled && appLinks?.every((link) => link.href !== null)
                    ? "lg:col-span-6 xl:col-span-4"
                    : "lg:col-span-6"
                }`}
              >
                <h2 className="mb-3 border-b border-white/20 pb-3 text-xl font-semibold md:mb-6 md:pb-6">
                  {t("quickLinks")}
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {defaultQuickLinks?.map((link) => (
                    <CustomLink
                      key={link.href}
                      href={link.href}
                      className="hover-underline-animation truncate h-6 w-fit text-white max-w-[190px] text-ellipsis whitespace-nowrap"
                      tabIndex={0}
                      aria-label={link.label}
                    >
                      {link.label}
                    </CustomLink>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Download App & Newsletter */}
          {isAppWidgetEnabled && appLinks?.some((l) => Boolean(l.href)) && (
            <div className="col-span-12 sm:col-span-6 lg:col-span-12 xl:col-span-4">
              <h2 className="mb-3 border-b border-white/20 pb-3 text-xl font-semibold md:mb-6 md:pb-6">
                {appWidget?.title || t("downloadOurApp")}
              </h2>
              <p className="mb-6 text-white/80">
                {appWidget?.description || `${t("downloadApp1")} ${companyName} ${t("downloadApp2")}`}
              </p>
              <div className="mb-6 flex flex-wrap gap-4">
                {appLinks
                  ?.filter((app) => Boolean(app.href))
                  ?.map((app) => (
                    <Link
                      key={app.href || app.label}
                      href={app.href || "#"}
                      target="_blank"
                      className="flex items-center gap-2 rounded-md !bg-white bg-opacity-10 px-4 py-2 hover:bg-opacity-20"
                      tabIndex={0}
                      aria-label={`${t("downloadOn")} ${app.label}`}
                    >
                      <div className="w-9 h-9 relative flex-shrink-0">
                        <Image
                          src={app.icon === "google" ? playStore : AppleStore}
                          alt={app.icon === "google" ? "Google Play" : "Apple Store"}
                          fill
                          className="object-contain"
                          sizes="36px"
                        />
                      </div>
                      <span className="flex flex-col text-left">
                        <span className="leadColor text-xs font-medium">
                          {t("downloadOn")}
                        </span>
                        <span className="brandColor text-lg font-bold">
                          {app.label}
                        </span>
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-black w-full">
        <div className="primaryTextColor container mx-auto flex flex-col items-center justify-center gap-3 py-3 md:flex-row md:justify-between">
          <p className="w-full text-center md:w-auto mb-0">
            {formattedCopyright}
          </p>

          {/* Bottom Legal Links */}
          {activeBottomLinks.length > 0 && (
            <div className="flex items-center gap-4 text-xs text-white/70">
              {activeBottomLinks.map((bLink, idx) => (
                <CustomLink key={idx} href={bLink.route} className="hover:text-white transition-colors">
                  {bLink.title}
                </CustomLink>
              ))}
            </div>
          )}

          <RenderIf condition={[socialLinks?.facebook, socialLinks?.instagram, socialLinks?.twitter, socialLinks?.youtube, socialLinks?.linkedin]?.some((link) => link)}>
            <div className="flex w-full items-center justify-center gap-3 md:w-auto md:justify-end">
              <span className="text-base font-semibold">{t("followUs")} :</span>
              <ul className="flex gap-4 mb-0">
                {socialLinks?.facebook && (
                  <li>
                    <Link
                      href={socialLinks.facebook}
                      target="_blank"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 transition-all text-white"
                      aria-label="Facebook"
                    >
                      <FaFacebookF size={18} />
                    </Link>
                  </li>
                )}
                {socialLinks?.instagram && (
                  <li>
                    <Link
                      href={socialLinks.instagram}
                      target="_blank"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 transition-all text-white"
                      aria-label="Instagram"
                    >
                      <AiFillInstagram size={18} />
                    </Link>
                  </li>
                )}
                {socialLinks?.twitter && (
                  <li>
                    <Link
                      href={socialLinks.twitter}
                      target="_blank"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 transition-all text-white"
                      aria-label="Twitter"
                    >
                      <FaXTwitter size={18} />
                    </Link>
                  </li>
                )}
                {socialLinks?.youtube && (
                  <li>
                    <Link
                      href={socialLinks.youtube}
                      target="_blank"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 transition-all text-white"
                      aria-label="Youtube"
                    >
                      <FaYoutube size={18} />
                    </Link>
                  </li>
                )}
                {socialLinks?.linkedin && (
                  <li>
                    <Link
                      href={socialLinks.linkedin}
                      target="_blank"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 transition-all text-white"
                      aria-label="LinkedIn"
                    >
                      <FaLinkedinIn size={18} />
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </RenderIf>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
