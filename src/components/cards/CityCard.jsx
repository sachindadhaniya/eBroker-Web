import { BiMapPin } from 'react-icons/bi'
import { useTranslation } from '../context/TranslationContext'
import { MdArrowForward } from 'react-icons/md';
import CustomLink from '../context/CustomLink';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';

const CityCard = ({ property, isDetailsPage = false }) => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL()
    return (
        <CustomLink href={`/properties/city/${property?.City}`} className={`group transition-all duration-300 ease-out overflow-hidden hover:cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-primaryColor relative rounded-2xl ${isDetailsPage ? "w-full" : "w-[250px]"} h-[250px] bg-white dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 flex flex-col justify-between gap-3`}>
            <div className='w-12 h-12 rounded-full primaryBgLight12 dark:bg-primary/15 group-hover:primaryBg flex items-center justify-center transition-colors duration-300'>
                <BiMapPin className='primaryColor group-hover:text-white w-6 h-6 transition-colors' />
            </div>

            <div className="flex flex-col items-start gap-2">
                <span
                    className="text-base md:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 line-clamp-1 transition-colors duration-300 ease-in-out group-hover:text-primary"
                >
                    {property?.City}
                </span>

                {property?.Count ? (
                    <span
                        className="text-xs md:text-sm text-start w-full font-normal text-slate-500 dark:text-slate-400 transition-opacity duration-500 ease-in-out group-hover:opacity-0"
                    >
                        {property?.Count} {t("properties")}
                    </span>
                ) : (
                    <span className="h-6" />
                )}
            </div>

            <div
                className={`
                    absolute bottom-0 ${isRtl ? "right-3" : "left-3"} -translate-x-0 translate-y-full
                    group-hover:-translate-y-3 bg-white dark:bg-slate-900 primaryColor p-2 flex items-center gap-1 justify-center
                    transition-all duration-500 ease-in-out
                `}
            >
                <span className="text-sm md:text-base font-medium whitespace-nowrap">
                    {t("view")} {t("properties")}
                </span>
                <MdArrowForward className={`primaryColor ${isRtl ? "rotate-180" : ""}`} />
            </div>

        </CustomLink>
    )
}

export default CityCard