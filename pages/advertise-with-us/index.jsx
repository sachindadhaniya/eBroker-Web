import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import RequestCallbackCard from "@/components/common/RequestCallbackCard";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  bookAdBannerApi,
  getAdBannerSlotsApi,
  getMyAdBannerAnalyticsApi,
} from "@/api/apiRoutes";
import toast from "react-hot-toast";
import { BarChart3, CheckCircle2, Megaphone, Sparkles } from "lucide-react";

export default function AdvertiseWithUsPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const jwtToken = useSelector((state) => state?.User?.jwtToken);
  const webSettings = useSelector((state) => state?.WebSetting?.data);
  const currencySymbol = webSettings?.currency_symbol || "₹";

  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [analytics, setAnalytics] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bannerFile, setBannerFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setSlotsLoading(true);
    try {
      const slotRes = await getAdBannerSlotsApi();
      const rawSlots = Array.isArray(slotRes?.data)
        ? slotRes.data
        : Array.isArray(slotRes?.slots)
          ? slotRes.slots
          : [];
      setSlots(rawSlots);
      if (rawSlots.length > 0 && !selectedSlot) {
        setSelectedSlot(rawSlots[0].slot_type || rawSlots[0].id || "");
      }
    } catch {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }

    if (jwtToken) {
      try {
        const analyticsRes = await getMyAdBannerAnalyticsApi();
        const list = Array.isArray(analyticsRes?.data?.banners)
          ? analyticsRes.data.banners
          : Array.isArray(analyticsRes?.banners)
            ? analyticsRes.banners
            : [];
        setAnalytics(list);
      } catch {
        setAnalytics([]);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [jwtToken]);

  const handleBookSlot = async (e) => {
    e.preventDefault();
    if (!jwtToken) {
      toast.error(t("pleaseLoginFirst") || "Please sign in to book a banner slot.");
      return;
    }
    if (!selectedSlot) {
      toast.error(t("selectAdSlot") || "Please select an ad slot.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookAdBannerApi({
        slot_type: selectedSlot,
        external_link_url: externalUrl || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        image: bannerFile || undefined,
      });
      if (!res?.error) {
        toast.success(res?.message || t("bannerBookedSuccess") || "Banner campaign submitted for approval!");
        setExternalUrl("");
        setBannerFile(null);
        loadData();
      } else {
        toast.error(res?.message || t("somethingWentWrong") || "Failed to book banner slot.");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || t("somethingWentWrong") || "Failed to book banner slot.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <MetaData
        title={t("advertiseWithUs") || "Advertise With Us"}
        description={t("advertiseWithUsDesc") || "Book high-visibility banner slots and reach verified property buyers across India."}
        pageName="/advertise-with-us"
      />
      <NewBreadcrumb title={t("advertiseWithUs") || "Advertise With Us"} />

      <div className="container mx-auto space-y-10 px-4 py-8 sm:py-12">
        {/* Hero */}
        <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-6 sm:p-10 shadow-card">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Megaphone className="h-3.5 w-3.5" />
              {t("selfServeAdvertising") || "Self-Serve Brand & Project Advertising"}
            </span>
            <h1 className="text-2xl font-extrabold text-foreground sm:text-4xl">
              {t("advertiseHeroTitle") || "Put your projects & listings in front of high-intent buyers"}
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              {t("advertiseHeroSubtitle") || "Book homepage hero banners, search sponsor placements, and track live impressions, clicks, and CTR in real time."}
            </p>
          </div>
        </section>

        {/* Live Ad Slots + Self-Serve Booking Form */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {t("availableBannerSlots") || "Available Ad Banner Slots"}
            </h2>
            {slotsLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-32 animate-pulse rounded-2xl border border-border bg-muted/40" />
                ))}
              </div>
            ) : slots.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
                {t("noAdSlotsConfigured") || "No self-serve banner slots are currently published. Request a callback below for custom media placements."}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {slots.map((slot, idx) => {
                  const slotKey = slot.slot_type || slot.id || String(idx);
                  const isSelected = selectedSlot === slotKey;
                  return (
                    <button
                      key={slotKey}
                      type="button"
                      onClick={() => setSelectedSlot(slotKey)}
                      className={`flex flex-col justify-between gap-2 rounded-2xl border p-5 text-start transition-all ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-foreground">
                          {slot.label || String(slotKey).replace(/_/g, " ")}
                        </span>
                        {isSelected && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                      </div>
                      {slot.description && (
                        <p className="text-xs text-muted-foreground">{slot.description}</p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                        {slot.dimensions && (
                          <span className="rounded bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                            {slot.dimensions}
                          </span>
                        )}
                        {slot.price != null && (
                          <span className="font-extrabold text-primary">
                            {currencySymbol}{slot.price}
                            {slot.duration_days ? ` / ${slot.duration_days}d` : ""}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleBookSlot}
              className="rounded-2xl border border-border bg-card p-6 shadow-card space-y-4"
            >
              <h3 className="text-lg font-bold text-foreground">
                {t("bookAdCampaign") || "Launch Banner Campaign"}
              </h3>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                  {t("selectedSlot") || "Banner Slot"}
                </label>
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {slots.length === 0 ? (
                    <option value="">{t("noSlotsAvailable") || "No slots available"}</option>
                  ) : (
                    slots.map((slot, idx) => {
                      const val = slot.slot_type || slot.id || String(idx);
                      return (
                        <option key={val} value={val}>
                          {slot.label || String(val).replace(/_/g, " ")}
                        </option>
                      );
                    })
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                  {t("destinationUrl") || "Destination URL"}
                </label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                    {t("startDate") || "Start Date"}
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                    {t("endDate") || "End Date"}
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                  {t("bannerImage") || "Banner Creative (Image)"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || slots.length === 0}
                className="primaryBg w-full rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? (t("submitting") || "Submitting...") : (t("submitBannerBooking") || "Submit Campaign")}
              </button>
            </form>
          </div>
        </section>

        {/* My Campaign Analytics */}
        {jwtToken && (
          <section className="rounded-2xl border border-border bg-card p-6 shadow-card space-y-4">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              {t("myBannerAnalytics") || "My Banner Analytics"}
            </h2>
            {analytics.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                {t("noBannerCampaignsYet") || "You have not booked any banner campaigns yet."}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {analytics.map((b) => (
                  <div key={b.id} className="rounded-xl border border-border bg-background p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-foreground">
                        {String(b.slot_type || "banner").replace(/_/g, " ")}
                      </span>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                        {b.approval_status || (b.is_active ? "Active" : "Pending")}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded-lg bg-muted/60 p-2">
                        <p className="text-[10px] text-muted-foreground">Impressions</p>
                        <p className="font-bold text-foreground">{b.impressions_count ?? 0}</p>
                      </div>
                      <div className="rounded-lg bg-muted/60 p-2">
                        <p className="text-[10px] text-muted-foreground">Clicks</p>
                        <p className="font-bold text-foreground">{b.clicks_count ?? 0}</p>
                      </div>
                      <div className="rounded-lg bg-muted/60 p-2">
                        <p className="text-[10px] text-muted-foreground">CTR</p>
                        <p className="font-bold text-primary">{b.ctr ?? 0}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <RequestCallbackCard
          source="advertise_with_us"
          title={t("needCustomAdPackage") || "Need a custom city-wide takeover or developer sponsorship?"}
          subtitle={t("advertiseCallbackSubtitle") || "Speak with our media partnerships team for tailored campaign packages."}
        />
      </div>
    </Layout>
  );
}
