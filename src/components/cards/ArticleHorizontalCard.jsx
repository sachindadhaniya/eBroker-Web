import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import CustomLink from "../context/CustomLink";
import { MdOutlineArrowCircleRight } from "react-icons/md";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { useTranslation } from "../context/TranslationContext";
import CardSvgIcon from "./CardSvgIcon";
import { getFormattedDate, truncate } from "@/utils/helperFunction";
import sanitizeHtml from "@/utils/sanitizeHtml";
/**
 * ArticleHorizontalCard Component
 *
 * A responsive horizontal card displaying article information with:
 * - Featured image on the left using ImageWithPlaceholder
 * - Article metadata (category, date)
 * - Article title and excerpt
 * - Read more button with icon
 * - Author information
 *
 * Features:
 * - Fully responsive design
 * - Accessible with proper ARIA labels
 * - Clean typography hierarchy
 * - Hover effects for better UX
 * - Next.js Link integration for optimal routing
 */
const ArticleHorizontalCard = ({ data }) => {
  const t = useTranslation();
  // SSR-prefetched query first, persisted Redux only as a fallback — the author name/avatar below are rendered output, so a raw Redux read here would diverge between server and first client render.
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  const author = webSettings?.admin_name;
  const authorAvatar = webSettings?.admin_image;
  const categories = useSelector((state) => state.cacheData?.categories);

  return (
    <CustomLink href={`/article-details/${data?.slug_id}`} className="block">
      <article
        className="group flex cursor-pointer flex-col gap-4 overflow-hidden rounded-lg bg-transparent transition-all duration-300 md:flex-row"
        tabIndex="0"
        aria-label={`Read article: ${data?.translated_title || data?.title}`}
      >
        <div className="lg:grid lg:grid-cols-2 h-full w-full flex flex-col gap-3 bg-transparent lg:max-h-[300px] lg:flex-row">
          {/* Article Image */}
          <div className="relative w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
            <ImageWithPlaceholder
              src={data?.image}
              alt={data?.title}
              className="h-[204px] lg:h-[300px] w-full object-cover md:aspect-auto rounded-2xl transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              loading="lazy"
            />
          </div>

          {/* Article Content */}
          <div className="flex max-h-[300px] w-full flex-col justify-between border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/95 shadow-sm p-3.5 rounded-2xl md:p-4 transition-all duration-300 ease-out group-hover:shadow-lg group-hover:border-slate-300/90 dark:group-hover:border-slate-700">
            {/* Article Header */}
            <div className="space-y-2 md:space-y-3">
              {/* Category and Date */}
              <div className="flex w-full items-center gap-2 text-sm">
                <div className="bg-slate-100 dark:bg-slate-800 flex items-center gap-2 rounded-lg px-2.5 py-1.5">
                  {/* Category icon */}
                  {data?.category_id !== "0" &&
                    <CardSvgIcon
                      src={categories?.find((cat) => cat?.id == data?.category_id)?.image || ""}
                      alt={`${data?.category?.category} icon`}
                    />}
                  <span className="text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm truncate max-w-[80px] md:max-w-[150px]">
                    {data?.category?.category ? truncate(data?.category?.translated_name || data?.category?.category, 16) : t("general")}
                  </span>
                </div>
                <span className="text-slate-400 dark:text-slate-500">•</span>
                <span className="text-xs md:text-sm text-nowrap text-slate-500 dark:text-slate-400">
                  {getFormattedDate(data?.created_at, t)}
                </span>
              </div>

              {/* Article Title */}
              <h2 className="text-slate-900 dark:text-slate-100 group-hover:primaryColor transition-colors line-clamp-1 truncate text-base font-bold tracking-tight md:text-xl">
                {data?.translated_title || data?.title}
              </h2>

              {/* Article Excerpt */}
              <div
                className="text-slate-500 dark:text-slate-400 line-clamp-2 text-sm md:text-base"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(data?.translated_description || data?.description || "") }}
              />
            </div>

            {/* Article Footer */}
            <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 md:mt-6 gap-2">
              {/* Read More Button */}
              <div
                className="group-hover:primaryBg brandBg dark:bg-slate-800 inline-flex items-center gap-2 rounded-xl px-3 py-2 lg:px-4 lg:py-2.5 text-sm font-semibold text-white transition-colors duration-200 focus:outline-none"
                aria-label={`Read full article: ${data?.translated_title || data?.title}`}
              >
                <span className="text-xs md:text-sm">
                  {t("readFullArticle")}
                </span>
                <MdOutlineArrowCircleRight className="h-4 w-4 rtl:rotate-180 flex-shrink-0" />
              </div>

              {/* Author Info */}
              <div className="flex items-center gap-2 min-w-0">
                <ImageWithPlaceholder
                  src={authorAvatar}
                  alt={`${author}'s avatar`}
                  className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-700 object-cover shrink-0"
                  loading="lazy"
                />
                <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                  {t("by")}{" "}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{author}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </CustomLink>
  );
};

export default ArticleHorizontalCard;
