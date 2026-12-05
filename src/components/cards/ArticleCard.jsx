import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { FaArrowRight } from "react-icons/fa";
import { useSelector } from "react-redux";
import { timeAgo } from "@/utils/helperFunction";
import { useTranslation } from "../context/TranslationContext";
import CustomLink from "../context/CustomLink";
import sanitizeHtml from "@/utils/sanitizeHtml";

const ArticleCard = ({ item }) => {
  const t = useTranslation();
  const setting = useSelector((state) => {
    if (!state || !state.WebSetting) {
      return null;
    }
    return state.WebSetting;
  });

  return (
    <article
      className="group bg-white dark:bg-slate-900/95 max-w-sm overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-slate-300/90 dark:hover:border-slate-700 flex flex-col"
      aria-label="Article card"
    >
      {/* Image Section */}
      <figure className="relative aspect-[16/10] p-3.5 pb-0">
        <div className="relative h-full w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
          <ImageWithPlaceholder
            src={item?.image}
            alt={item?.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <figcaption className="primaryBg text-white absolute left-6 rtl:left-auto rtl:right-6 top-6 rounded-lg px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md">
          {item?.category?.category ? item?.category?.translated_name || item?.category?.category : t("general")}
        </figcaption>
      </figure>
      {/* Content Section */}
      <header className="px-4 pt-3.5 flex-grow flex flex-col">
        <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:primaryColor transition-colors line-clamp-2">{item?.translated_title || item?.title}</h2>
        <div
          className="text-slate-500 dark:text-slate-400 mt-2.5 overflow-hidden text-ellipsis text-sm leading-relaxed line-clamp-2"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(item?.translated_description || item?.description || "") }}
          itemProp="description"
        />
        <CustomLink
          href={`/article-details/${item?.slug_id}`}
          className="mt-4 mb-3.5 inline-flex items-center gap-2 text-sm font-semibold primaryColor hover:underline w-fit"
        >
          <span>{t("readMore")}</span>
          <FaArrowRight className="text-xs rtl:rotate-180" />
        </CustomLink>
      </header>

      <hr className="border-t border-slate-100 dark:border-slate-800" />

      {/* Author Section */}
      <footer className="flex items-center gap-3 px-4 py-3">
        <ImageWithPlaceholder
          src={setting?.data?.admin_image}
          alt="Admin's profile picture"
          className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-700 object-cover shrink-0"
          loading="lazy"
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {t("by")} {setting?.data?.admin_name}
          </p>
          <time className="text-slate-500 dark:text-slate-400 text-xs" dateTime={item?.created_at}>
            {timeAgo(item?.created_at)}
          </time>
        </div>
      </footer>
    </article>
  );
};

export default ArticleCard;
