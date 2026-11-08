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

    const handleClick = () => {
        dispatch(setLockedFilter("category"));
    };

    return (
        <CustomLink
            href={passLocationFilter ? getCategoryLink(category, lang, locationData) : `/properties/category/${category?.slug_id}`}
            onClick={handleClick}
            className='bg-white relative rounded-2xl p-4 border flex flex-col lg:flex-row justify-center md:justify-normal items-center gap-6 group transition-colors duration-300 ease-in-out overflow-hidden hover:cursor-pointer hover:cardHoverShadow hover:bg-white hover:border-primaryColor'
        >
            <div className='bg-[#F5F5F4] group-hover:primaryBg rounded-[8px] p-3 flex items-center justify-center transition-colors duration-500 ease-in-out'>
                <ReactSVG
                    src={category?.image}
                    beforeInjection={(svg) => {
                        const color = webSettings?.system_color || "#0453fb";
                        svg.querySelectorAll("path,text,tspan,circle,rect,line,polyline,polygon").forEach((el) => {
                            const hasStroke = el.getAttribute("stroke") || svg.getAttribute("stroke");
                            const fillAttr = el.getAttribute("fill") || svg.getAttribute("fill");
                            if (fillAttr === "none" || (hasStroke && (!fillAttr || fillAttr === "none"))) {
                                el.style.stroke = color;
                                el.style.fill = "none";
                                el.classList.add("group-hover:!stroke-white");
                            } else {
                                el.style.fill = color;
                                el.classList.add("group-hover:!fill-white");
                            }
                            el.classList.add("transition-all", "duration-500", "ease-in-out");
                        });
                        svg.setAttribute(
                            "style",
                            `height: 48px; width: 48px;`,
                        );
                    }}
                    className={`flex w-12 h-12 items-center justify-center object-cover`}
                    alt={category?.translated_name || category?.category}
                />
            </div>
            <div className='flex flex-col items-center lg:items-start gap-3'>
                <span className='text-base md:text-xl font-bold line-clamp-1 transition-colors duration-300 ease-in-out group-hover:text-primary'>{category?.translated_name || category?.category}</span>
                <span className='text-sm md:text-base sm:text-center md:text-start w-full font-normal leadColor transition-all duration-500 ease-in-out group-hover:opacity-0'>{category?.properties_count || category?.property_count || 0} {t("properties")}</span>
            </div>
            <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2  translate-y-full group-hover:-translate-y-3 bg-white primaryColor p-2 flex items-center gap-1 justify-center transition-all duration-500 ease-in-out ltr:lg:left-[182px] rtl:lg:left-[calc(100%-182px)]"
            >
                <span className='text-sm text-nowrap md:text-base'>{t("view")} {t("properties")}</span>
                <MdArrowForward className="primaryColor rtl:rotate-180" />
            </div>
        </CustomLink>
    )
}

export default CategoryCard
