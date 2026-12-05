import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { FaArrowRight } from "react-icons/fa";
import { useSelector } from "react-redux";
import { timeAgo } from "@/utils/helperFunction";
import { useTranslation } from "../context/TranslationContext";
import CustomLink from "../context/CustomLink";
import sanitizeHtml from "@/utils/sanitizeHtml";

const ArticleCardListView = ({ item }) => {
    const t = useTranslation();
    const setting = useSelector((state) => {
        if (!state || !state.WebSetting) {
            return null;
        }
        return state.WebSetting;
    });

    return (
        <article
            className="group bg-white dark:bg-slate-900/95 overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-slate-300/90 dark:hover:border-slate-700 w-full grid grid-cols-1 md:grid-cols-12 gap-2"
            aria-label="Article card in list view"
            itemScope
            itemType="https://schema.org/BlogPosting"
        >
            {/* Image Section */}
            <figure className="relative md:col-span-4 p-3.5">
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    <ImageWithPlaceholder
                        src={item?.image}
                        alt={item?.title}
                        className="aspect-[16/10] h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        loading="lazy"
                        itemProp="image"
                    />
                </div>
                <figcaption className="primaryBg text-white absolute left-6 rtl:left-auto rtl:right-6 top-6 rounded-lg px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md">
                    {item?.category?.category ? item?.category?.translated_name || item?.category?.category : t("general")}
                </figcaption>
            </figure>

            {/* Content Section */}
            <div className="md:col-span-8 p-4 flex flex-col justify-between">
                <div>
                    <header>
                        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:primaryColor transition-colors" itemProp="headline">{item?.translated_title || item?.title}</h2>
                        <div
                            className="text-slate-500 dark:text-slate-400 mt-2.5 overflow-hidden text-ellipsis text-sm leading-relaxed line-clamp-2"
                            dangerouslySetInnerHTML={{ __html: sanitizeHtml(item?.translated_description || item?.description || "") }}
                            itemProp="description"
                        />
                    </header>

                    <div className="my-3.5">
                        <CustomLink
                            href={`/article-details/${item?.slug_id}`}
                            className="inline-flex items-center gap-2 text-sm font-semibold primaryColor hover:underline w-fit"
                            aria-label={`Read more about ${item?.title}`}
                        >
                            <span>{t("readMore")}</span>
                            <FaArrowRight aria-hidden="true" className="text-xs rtl:rotate-180" />
                        </CustomLink>
                    </div>
                </div>

                {/* Author Section */}
                <footer className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-3.5">
                    <ImageWithPlaceholder
                        src={setting?.data?.admin_image}
                        alt={`${setting?.data?.admin_name}'s profile picture`}
                        className="h-10 w-10 rounded-full border border-slate-200 dark:border-slate-700 object-cover shrink-0"
                        loading="lazy"
                    />
                    <div className="min-w-0">
                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate" itemProp="author">
                            {t("by")} {setting?.data?.admin_name}
                        </p>
                        <time
                            className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm"
                            dateTime={item?.created_at}
                            itemProp="datePublished"
                        >
                            {timeAgo(item?.created_at)}
                        </time>
                    </div>
                </footer>
            </div>
        </article>
    );
};

export default ArticleCardListView; 