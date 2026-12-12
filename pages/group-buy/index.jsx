import React, { useCallback, useEffect, useMemo, useState } from "react";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import { useTranslation } from "@/components/context/TranslationContext";
import { getGroupBuyPoolsApi, joinGroupBuyPoolApi } from "@/api/apiRoutes";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";

export default function GroupBuyPoolsPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cityFilter, setCityFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [calcSqft, setCalcSqft] = useState(1000);
  const [copiedPoolId, setCopiedPoolId] = useState(null);

  const [selectedPool, setSelectedPool] = useState(null);
  const [joinForm, setJoinForm] = useState({
    buyer_name: "",
    buyer_phone: "",
    preferred_bhk: "3 BHK",
  });
  const [joining, setJoining] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState(null);
  const [joinError, setJoinError] = useState(null);

  const fetchPools = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getGroupBuyPoolsApi({
        city: cityFilter.trim() || undefined,
        search: searchFilter.trim() || undefined,
        status: statusFilter || undefined,
      });
      if (res && !res.error) {
        const list = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : [];
        setPools(list);
      } else {
        setPools([]);
        setError(res?.message || t("Unable to load group-buy pools."));
      }
    } catch (err) {
      setPools([]);
      setError(err?.message || t("Failed to connect to group-buy pools service."));
    } finally {
      setLoading(false);
    }
  }, [cityFilter, searchFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPools();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchPools]);

  const poolStats = useMemo(() => {
    const openCount = pools.filter((p) => p.status === "OPEN").length;
    const totalBuyers = pools.reduce(
      (sum, p) => sum + Number(p.current_members_count || 0),
      0
    );
    return { total: pools.length, open: openCount, buyers: totalBuyers };
  }, [pools]);

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPool) return;
    setJoining(true);
    setJoinError(null);
    setJoinSuccess(null);
    try {
      const res = await joinGroupBuyPoolApi(selectedPool.id, joinForm);
      if (res && !res.error) {
        setJoinSuccess(res.message || t("Successfully joined group-buy pool!"));
        fetchPools();
      } else {
        setJoinError(res?.message || t("Could not join pool."));
      }
    } catch (err) {
      setJoinError(err?.message || t("Failed to submit group-buy join request."));
    } finally {
      setJoining(false);
    }
  };

  return (
    <Layout>
      <MetaData
        title="Group-Buy Property Pools | Square29"
        description="Join verified collective buyer syndicate pools to unlock institutional volume discounts on RERA-approved projects."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[{ label: t("Group-Buy Property Pools"), href: "/group-buy" }]}
        />
      </div>

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Crisp White Header + KPI Strip */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                <Users className="w-3.5 h-3.5" />
                {t("Collective Buyer Syndicates")}
              </span>
              <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">
                {t("Group-Buy Property Pools")}
              </h1>
              <p className="text-xs md:text-sm text-slate-600">
                {t(
                  "Join live buyer pools to unlock institutional per-sq.ft discounts on verified projects."
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={fetchPools}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              {t("Refresh")}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Total Pools")}</span>
              <span className="text-xl font-black text-slate-900">{poolStats.total}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Open Pools")}</span>
              <span className="text-xl font-black text-emerald-600">{poolStats.open}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Joined Buyers")}</span>
              <span className="text-xl font-black text-purple-600">{poolStats.buyers}</span>
            </div>
          </div>
        </div>

        {/* Filters & Savings Area Calculator */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white border border-slate-200 p-4 rounded-2xl text-xs shadow-sm">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder={t("Search pool title or code...")}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-slate-900 focus:outline-none focus:border-purple-500"
            />
          </div>
          <input
            type="text"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            placeholder={t("Filter by city...")}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-purple-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-purple-500"
          >
            <option value="">{t("All Statuses")}</option>
            <option value="OPEN">{t("Open")}</option>
            <option value="UNLOCKED">{t("Unlocked")}</option>
          </select>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 shrink-0 font-semibold">{t("Unit Sq.ft")}:</span>
            <input
              type="number"
              min={100}
              step={100}
              value={calcSqft}
              onChange={(e) => setCalcSqft(Number(e.target.value) || 1000)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Pools Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : pools.length === 0 ? (
          <div className="text-center py-14 rounded-2xl bg-white border border-dashed border-slate-300 text-slate-600 space-y-2">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <h2 className="text-sm font-bold text-slate-900">
              {t("No Active Group-Buy Pools Found")}
            </h2>
            <p className="text-xs text-slate-500">
              {t("There are currently no active group-buy pools matching your filters.")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {pools.map((pool) => {
              const target = Math.max(1, Number(pool.target_members_count || 1));
              const current = Number(pool.current_members_count || 0);
              const progressPct = Math.min(100, Math.round((current / target) * 100));
              const spotsLeft = Math.max(0, target - current);
              const discountSqft = Number(pool.discount_per_sqft || 0);
              const estSavings = discountSqft * calcSqft;

              return (
                <div
                  key={pool.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                        {pool.status || "OPEN"}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {pool.pool_code}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-slate-900">{pool.title}</h2>
                    {pool.description && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {pool.description}
                      </p>
                    )}

                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-emerald-700 block text-[11px]">
                          {t("Group Discount")}
                        </span>
                        <span className="text-base font-extrabold text-emerald-700">
                          ₹{discountSqft.toLocaleString("en-IN")} / sq.ft
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px]">
                          {t("Est.")} {calcSqft.toLocaleString("en-IN")} sq.ft {t("Savings")}
                        </span>
                        <span className="font-bold text-slate-900">
                          ₹{estSavings.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-600">
                          {current} / {target} {t("Buyers")}
                        </span>
                        <span className="text-purple-700 font-semibold">
                          {spotsLeft} {t("Spots Left")}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-purple-600 h-full rounded-full"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined" && navigator.clipboard) {
                          const inviteUrl = `${window.location.origin}/group-buy?search=${encodeURIComponent(pool.pool_code || "")}`;
                          navigator.clipboard.writeText(inviteUrl).then(() => {
                            setCopiedPoolId(pool.id);
                            setTimeout(() => setCopiedPoolId(null), 2000);
                          });
                        }
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                      title={t("Copy Pool Invite Link")}
                    >
                      {copiedPoolId === pool.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedPoolId === pool.id ? t("Copied") : t("Invite")}
                    </button>
                    <button
                      type="button"
                      disabled={pool.status !== "OPEN"}
                      onClick={() => {
                        setSelectedPool(pool);
                        setJoinSuccess(null);
                        setJoinError(null);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs transition-colors"
                    >
                      {pool.status === "OPEN" ? t("Join Group-Buy Pool") : t("Pool Closed")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Join Pool Modal */}
      {selectedPool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-2xl p-6 text-slate-900 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {t("Join Pool")}: {selectedPool.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPool(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {joinSuccess ? (
              <div className="text-center py-4 space-y-3 text-xs">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-slate-900">{joinSuccess}</p>
                <button
                  type="button"
                  onClick={() => setSelectedPool(null)}
                  className="px-5 py-2 rounded-xl bg-purple-600 text-white font-semibold"
                >
                  {t("Done")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} className="space-y-3 text-xs">
                {joinError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                    {joinError}
                  </div>
                )}

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Your Full Name")} *
                  </label>
                  <input
                    type="text"
                    required
                    value={joinForm.buyer_name}
                    onChange={(e) =>
                      setJoinForm({ ...joinForm, buyer_name: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Phone Number")} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={joinForm.buyer_phone}
                    onChange={(e) =>
                      setJoinForm({ ...joinForm, buyer_phone: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Preferred Unit / BHK")}
                  </label>
                  <input
                    type="text"
                    value={joinForm.preferred_bhk}
                    onChange={(e) =>
                      setJoinForm({ ...joinForm, preferred_bhk: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={joining}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-60"
                >
                  {joining ? t("Submitting...") : t("Confirm Pool Join")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
