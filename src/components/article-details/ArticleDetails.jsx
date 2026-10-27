"use client";
import { useTranslation } from "../context/TranslationContext";
import ArticleCategoryFilter from "../article-filter/ArticleCategoryFilter";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { articleDetailQueryDef } from "@/lib/articleDetailQueries";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import RichTextContent from "../reusable-components/RichTextContent";
import { toast } from "react-hot-toast";
import { useSelector, useDispatch } from "react-redux";
import { setArticleCategoryId } from "@/redux/slices/cacheSlice";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import ArticleHorizontalCard from "../cards/ArticleHorizontalCard";
import ShareDialog from "../reusable-components/ShareDialog";
import { FaRegCalendarAlt, FaRegEye } from "react-icons/fa";
import { LuShare2 } from "react-icons/lu";
import { getFormattedDate } from "@/utils/helperFunction";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileBottomSheet from "../mobile-bottom-sheet/MobileBottomSheet";
import NoDataFound from "../no-data-found/NoDataFound";

const ArticleDetails = () => {
  const t = useTranslation();
  const router = useRouter();
  const { slug, lang } = router?.query;
  const dispatch = useDispatch();
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state?.WebSetting?.data);
  const settings = { data: webSettingsQuery.data || webSettingsFromRedux };
  const isRtl = useSSRSafeIsRTL();
  const language = useActiveLocale();
  const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);

  const articleDetailQuery = useQuery({
    ...articleDetailQueryDef(slug, language),
    enabled: !!slug && isLanguageLoaded,
  });
  const [article, setArticle] = useState(() => articleDetailQuery.data?.data?.[0] || null);
  const [isArticleFound, setIsArticleFound] = useState(
    () => !articleDetailQuery.data || articleDetailQuery.data?.data?.length !== 0
  );
  const [similarArticles, setSimilarArticles] = useState(() => articleDetailQuery.data?.similar_articles || []);
  const [loading, setLoading] = useState(() => !articleDetailQuery.data);
  const [categoryId, setCategoryId] = useState(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [totalArticles, setTotalArticles] = useState(0);
  const CompanyName = settings?.data?.company_name;
  const currentUrl = `${process.env.NEXT_PUBLIC_WEB_URL}${router?.asPath?.split("?")[0]}?share=true&lang=${lang}`;
  const isMobile = useIsMobile();
  const isShare = router?.query?.share === "true";
  const [api, setApi] = useState(null);

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(currentUrl);
    toast.success(t("linkCopied"));
  };

  useEffect(() => {
    if (!articleDetailQuery.data) return;
    const response = articleDetailQuery.data;
    setLoading(false);
    if (response?.data) {
      setIsArticleFound(response.data.length !== 0);
      setArticle(response.data[0]);
      setSimilarArticles(response.similar_articles);
      setTotalArticles(response.data.length + 1);
    }
  }, [articleDetailQuery.data]);

  useEffect(() => {
    if (articleDetailQuery.isError) setLoading(false);
  }, [articleDetailQuery.isError]);

  // Effects run on mount too, not just dependency changes — skip the first run so this doesn't stomp the SSR-hydrated loading=false state the data-resync effect above just set.
  const isFirstSlugRender = useRef(true);
  useEffect(() => {
    if (isFirstSlugRender.current) {
      isFirstSlugRender.current = false;
      return;
    }
    setLoading(true);
    setIsArticleFound(true);
  }, [slug]);

  const handleCategorySelect = (categoryId) => {
    setCategoryId(categoryId);
    dispatch(setArticleCategoryId({ data: categoryId }));
    router.push(
      categoryId
        ? `/all/articles?lang=${lang}&category_id=${categoryId}`
        : `/all/articles?lang=${lang}`,
    );
  };

  if (!article && !loading && !isArticleFound) {
    return <NoDataFound title={t("noArticleFound")} description={t("articleNotFoundMessage")} />; // Show loading or no data found
  }

  return (
    <div>
      <NewBreadcrumb
        title={t("articleDetails")}
        items={[
          { href: "/all/articles", label: t("articles") },
          {
            href: `/article-details/${slug}`,
            label: article?.translated_title || article?.title || t("articleDetails"),
          },
        ]}
      />
      <div className="container mx-auto px-4 my-10">
        <div className="mb-4 text-xl xl:text-4xl font-bold">{article?.translated_title || article?.title}</div>
        <div className="primaryBackgroundBg mb-4 flex flex-col justify-between gap-3 rounded-2xl p-2 sm:flex-row md:gap-4 md:p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-4">
              <ImageWithPlaceholder
                src={settings?.data?.admin_image}
                alt={article?.author_name || "Admin"}
                className="h-10 w-10 rounded-full"
                loading="lazy"
              />
              <span className="leadColor text-base font-medium">
                {t("by")} {settings?.data?.admin_name}
              </span>
            </div>
            {article?.created_at && <div className="h-6 border-r-2" />}
            <div className="leadColor flex items-center gap-2">
              <FaRegCalendarAlt />
              <span className="text-xs sm:text-base">
                {getFormattedDate(article?.created_at, t)}
              </span>
            </div>
            {article?.view_count && <div className="h-6 border-r-2" />}
            <div className="leadColor flex items-center gap-2">
              <FaRegEye />
              <span className="text-xs sm:text-base">
                {article?.view_count}
              </span>
            </div>
          </div>
          <div
            className="group flex items-center gap-2 hover:cursor-pointer"
            onClick={() => setIsShareDialogOpen(true)}
          >
            <div className="group-hover:primaryBorderColor flex h-10 w-10 items-center justify-center rounded-lg bg-white group-hover:border">
              <LuShare2 className="group-hover:primaryColor" />
            </div>
            <span className="group-hover:primaryColor">{t("share")}</span>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-8 lg:col-span-9 h-max">
            <ImageWithPlaceholder
              src={article?.image}
              alt={article?.title}
              className="h-[186px] md:h-full aspect-[300/186] lg:aspect-[1216/635] w-full rounded-lg md:rounded-2xl object-cover"
              loading="lazy"
            />
            <div className="mt-4 rounded-xl py-4">
              <RichTextContent content={article?.translated_description || article?.description} />
            </div>
          </div>
          <div className="col-span-12 md:col-span-4 lg:col-span-3">
            <ArticleCategoryFilter
              categories={articleDetailQuery.data?.categories}
              onCategorySelect={handleCategorySelect}
              selectedCategory={categoryId}
            />
          </div>
        </div>
      </div>
      <div className="primaryBackgroundBg mx-auto px-4 py-6">
        <div className="container">
          <div className="my-4 text-3xl font-semibold">
            {t("similar")} <span className="brandColor">{t("articles")}</span>
          </div>
          <Carousel
            opts={{
              align: "start",
              dragFree: true,
              slidesPerView: 1,
              direction: isRtl ? "rtl" : "ltr",
            }}
            setApi={setApi}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {similarArticles?.length > 0 && similarArticles.map((data) => {
                return (
                  <CarouselItem key={data.id} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/2">
                    <div className="h-fit">
                      <ArticleHorizontalCard data={data} />
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>

            <div className="mt-6 flex justify-center gap-6">
              <CarouselPrevious className="relative left-0 right-0 h-10 w-10 translate-y-0 border-none bg-white !shadow-none hover:bg-gray-100 hover:text-gray-900 rtl:rotate-180" />
              <CarouselDots inactiveDotClassName="bg-[#181818]/[0.24]" />
              <CarouselNext className="relative left-0 right-0 h-10 w-10 translate-y-0 border-none bg-white !shadow-none hover:bg-gray-100 hover:text-gray-900 rtl:rotate-180" />
            </div>
          </Carousel>
        </div>
      </div>

      {/* Share Dialog */}
      <ShareDialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
        title={t("shareArticle")}
        subtitle={t("shareArticleSubtitle")}
        pageUrl={currentUrl}
      />
      {isMobile && isShare && <MobileBottomSheet isShare={true} />}
    </div>
  );
};

export default ArticleDetails;
