import { useState } from 'react';
import Image from 'next/image';
import { useTranslation } from '../context/TranslationContext';
import { MdArrowForward } from 'react-icons/md';
import { ReactSVG } from 'react-svg';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { webSettingsQueryDef } from '@/lib/siteQueries';
import { setLockedFilter } from '@/redux/slices/propertyListSlice';
import { getCategoryLink } from '@/utils/helperFunction';
import CustomLink from '../context/CustomLink';
import { useSSRSafeLocation } from '@/hooks/useSSRSafeLocation';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { resolveMediaUrl, isCrossOriginUrl } from '@/utils/apiBase';

const CategoryFallbackIcon = ({ color }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-12 h-12 group-hover:!stroke-white transition-all duration-500 ease-in-out"
        aria-hidden="true"
    >
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
        <path d="M9.5 20v-6h5v6" />
    </svg>
);

const CategoryCard = ({ category, passLocationFilter }) => {
    const t = useTranslation();
    const dispatch = useDispatch();
    // Not router.query.lang: a bare "/" request has no ?lang=, so the href below rendered as "?lang=undefined" in the SSR HTML. See the hook.
    const lang = useActiveLocale();
    // SSR-prefetched query first, persisted Redux only as a fallback — a raw Redux read here would diverge between server and the client's first render.
    const webSettingsQuery = useQuery(webSettingsQueryDef());
    const webSettingsFromRedux = useSelector(state => state.WebSetting?.data);
    const webSettings = webSettingsQuery.data || webSettingsFromRedux;
    // SSR-safe: {} (no location filter) until mounted, matching what SSR always produces — see useSSRSafeLocation.
    const locationData = useSSRSafeLocation();

    const [imgError, setImgError] = useState(false);

    const handleClick = () => {
        dispatch(setLockedFilter("category"));
    };

    const resolvedCategoryImage = resolveMediaUrl(category?.image);
    const isSvgCategoryImage = typeof resolvedCategoryImage === "string" && resolvedCategoryImage.split("?")[0].split("#")[0].toLowerCase().endsWith(".svg");
    const useInlineSvg = Boolean(resolvedCategoryImage && isSvgCategoryImage && !isCrossOriginUrl(resolvedCategoryImage));
    const iconColor = webSettings?.system_color || "#0453fb";

    return (
        <CustomLink
            href={passLocationFilter ? getCategoryLink(category, lang, locationData) : `/properties/category/${category?.slug_id}`}
            onClick={handleClick}
            className='bg-white dark:bg-slate-900/95 relative rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row justify-center md:justify-normal items-center gap-6 group transition-all duration-300 ease-out overflow-hidden hover:cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-primaryColor'
        >
            <div className='bg-slate-100 dark:bg-slate-800 group-hover:primaryBg rounded-xl p-3 flex items-center justify-center transition-colors duration-500 ease-in-out'>
                {useInlineSvg ? (
                    <ReactSVG
                        src={resolvedCategoryImage}
                        wrapper="span"
                        beforeInjection={(svg) => {
                            svg.removeAttribute("width");
                            svg.removeAttribute("height");
                            svg.setAttribute(
                                "style",
                                `height: 48px; width: 48px; display: block;`,
                            );
                            svg.style.color = iconColor;
                            svg.querySelectorAll("path,text,tspan,circle,rect,line,polyline,polygon").forEach((el) => {
                                const strokeAttr = el.getAttribute("stroke") || svg.getAttribute("stroke");
                                const fillAttr = el.getAttribute("fill") || svg.getAttribute("fill");
                                const hasStroke = Boolean(strokeAttr && strokeAttr !== "none");
                                if (fillAttr === "none" && !hasStroke) {
                                    return;
                                }
                                if (fillAttr === "none" || (hasStroke && !fillAttr)) {
                                    el.style.stroke = iconColor;
                                    el.style.fill = "none";
                                    el.classList.add("group-hover:!stroke-white");
                                } else {
                                    el.style.fill = iconColor;
                                    el.classList.add("group-hover:!fill-white");
                                }
                                el.classList.add("transition-all", "duration-500", "ease-in-out");
                            });
                        }}
                        fallback={() => <CategoryFallbackIcon color={iconColor} />}
                        className={`flex w-12 h-12 items-center justify-center object-cover`}
                        alt={category?.translated_name || category?.category}
                    />
                ) : resolvedCategoryImage && !imgError ? (
                    <Image
                        src={resolvedCategoryImage}
                        alt={category?.translated_name || category?.category || "category"}
                        width={48}
                        height={48}
                        unoptimized
                        className="w-12 h-12 object-contain"
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="flex w-12 h-12 items-center justify-center">
                        <CategoryFallbackIcon color={iconColor} />
                    </div>
                )}
            </div>
            <div className='flex flex-col items-center lg:items-start gap-2'>
                <span className='text-base md:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 line-clamp-1 transition-colors duration-300 ease-in-out group-hover:text-primary'>{category?.translated_name || category?.category}</span>
                <span className='text-xs md:text-sm sm:text-center md:text-start w-full font-normal text-slate-500 dark:text-slate-400 transition-all duration-500 ease-in-out group-hover:opacity-0'>{category?.properties_count || category?.property_count || 0} {t("properties")}</span>
            </div>
            <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full group-hover:-translate-y-3 bg-white dark:bg-slate-900 primaryColor p-2 flex items-center gap-1 justify-center transition-all duration-500 ease-in-out ltr:lg:left-[182px] rtl:lg:left-[calc(100%-182px)]"
            >
                <span className='text-sm text-nowrap md:text-base font-medium'>{t("view")} {t("properties")}</span>
                <MdArrowForward className="primaryColor rtl:rotate-180" />
            </div>
        </CustomLink>
    )
}

export default CategoryCard
