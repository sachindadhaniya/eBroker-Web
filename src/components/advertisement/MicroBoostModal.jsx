import React, { useEffect, useState } from "react";
import { useTranslation } from "@/components/context/TranslationContext";
import CheckoutModal from "@/components/billing/CheckoutModal";
import { getMicroBoostSkusApi, purchaseMicroBoostApi } from "@/api/apiRoutes";
import { useAccessibleDialog } from "@/hooks/useAccessibleDialog";
import { CheckCircle2, Rocket, X } from "lucide-react";

export default function MicroBoostModal({ isOpen, onClose, property, onSuccess }) {
  const dialogRef = useAccessibleDialog(isOpen && Boolean(property) && !checkoutSku, onClose);
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const [skus, setSkus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState(null);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [checkoutSku, setCheckoutSku] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    getMicroBoostSkusApi()
      .then((res) => {
        if (!active) return;
        setSkus(Array.isArray(res?.skus) ? res.skus : []);
      })
      .catch((err) => {
        if (active) setError(err?.message || t("Unable to load boost plans."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen || !property) return null;

  const handlePurchase = async (sku) => {
    setPurchasingId(sku.id);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await purchaseMicroBoostApi({
        property_id: property.id,
        sku_id: sku.id,
      });
      if (res && !res.error) {
        if (res.activated) {
          setSuccessMsg(t("Property boost activated successfully!"));
          if (onSuccess) onSuccess(res.advertisement);
        } else if (res.requires_payment) {
          setCheckoutSku({
            ...sku,
            id: sku.id,
            name: sku.name,
            price: res.amount ?? sku.price,
          });
        }
      } else {
        setError(res?.message || t("Unable to purchase boost."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to purchase boost."));
    } finally {
      setPurchasingId(null);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="micro-boost-modal-title"
          className="bg-card border border-border w-full max-w-xl rounded-2xl shadow-2xl p-6 text-card-foreground space-y-4 max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Rocket className="w-5 h-5 text-primary" />
              <div>
                <h3 id="micro-boost-modal-title" className="text-base font-bold text-foreground">
                  {t("Boost Listing")}
                </h3>
                <p className="text-[11px] text-slate-500 line-clamp-1">
                  {property.title || property.translated_title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="h-40 rounded-xl bg-slate-50 border border-slate-200 animate-pulse" />
          ) : skus.length === 0 ? (
            <div className="text-center py-10 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500">
              {t("No micro-boost SKUs are currently configured in Admin.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {skus.map((sku) => (
                <div
                  key={sku.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase">
                      {String(sku.tier || "featured").replace(/_/g, " ")}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900">{sku.name}</h4>
                    <div className="text-lg font-black text-slate-900">
                      ₹{Number(sku.price || 0).toLocaleString("en-IN")}
                    </div>
                    <p className="text-slate-600">
                      {sku.duration_days} {t("days")}
                      {sku.recurring_interval_days
                        ? ` • ${t("Auto-boost every")} ${sku.recurring_interval_days}d (${sku.recurring_cycles}x)`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={purchasingId === sku.id}
                    onClick={() => handlePurchase(sku)}
                    className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-60"
                  >
                    {purchasingId === sku.id ? t("Processing...") : t("Activate Boost")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CheckoutModal
        isOpen={Boolean(checkoutSku)}
        onClose={() => setCheckoutSku(null)}
        packageData={checkoutSku}
        onSuccess={(checkoutRes) => {
          setCheckoutSku(null);
          const paymentUrl =
            checkoutRes?.payment_url || checkoutRes?.data?.payment_intent?.payment_url;
          const sdkPayload =
            checkoutRes?.sdk_payload || checkoutRes?.data?.payment_intent?.sdk_payload;
          if (paymentUrl || sdkPayload || checkoutRes?.requires_payment) {
            if (paymentUrl && typeof window !== "undefined") {
              window.open(paymentUrl, "_blank", "noopener,noreferrer");
            }
            setSuccessMsg(t("Checkout initiated. Please complete payment to activate boost."));
            return;
          }
          setSuccessMsg(t("Boost payment completed!"));
          if (onSuccess) onSuccess(checkoutRes);
        }}
      />
    </>
  );
}
