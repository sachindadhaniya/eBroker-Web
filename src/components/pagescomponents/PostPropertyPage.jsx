"use client";
import { useState } from "react";
import Layout from "../layout/Layout";
import { useTranslation } from "../context/TranslationContext";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import LoginModal from "../modal/LoginModal";
import toast from "react-hot-toast";
import { FaCheckCircle, FaLaptopHouse, FaHome, FaBuilding, FaStoreAlt, FaKey, FaArrowRight } from "react-icons/fa";

const PostPropertyPage = () => {
  const t = useTranslation();
  const router = useRouter();
  const lang = router?.query?.lang;

  const userData = useSelector((state) => state.User?.data);
  const token = useSelector((state) => state.User?.jwtToken);
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const companyName = webSettings?.company_name || "Square29";

  const isUserLoggedIn = Boolean(token);

  // Form states
  const [lookingTo, setLookingTo] = useState("sell"); // 'sell', 'rent', 'pg'
  const [propertyType, setPropertyType] = useState("residential"); // 'residential', 'commercial'
  const [subCategory, setSubCategory] = useState("flat");
  const [phone, setPhone] = useState(userData?.mobile || "");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showMoreSubcategories, setShowMoreSubcategories] = useState(false);

  const residentialOptions = [
    { id: "flat", label: t("flatApartment") || "Flat / Apartment" },
    { id: "house", label: t("independentHouseVilla") || "Independent House / Villa" },
    { id: "builder_floor", label: t("builderFloor") || "Builder Floor" },
    { id: "plot", label: t("plotLand") || "Plot / Land" },
    { id: "studio", label: t("studioApartment") || "1 RK / Studio Apartment" },
    { id: "farmhouse", label: t("farmhouse") || "Farmhouse" },
  ];

  const commercialOptions = [
    { id: "office", label: t("officeSpace") || "Office Space" },
    { id: "shop", label: t("commercialShop") || "Commercial Shop" },
    { id: "showroom", label: t("commercialShowroom") || "Commercial Showroom" },
    { id: "warehouse", label: t("warehouseGodown") || "Warehouse / Godown" },
    { id: "industrial", label: t("industrialLand") || "Industrial Land" },
  ];

  const activeSubcategories = propertyType === "residential" ? residentialOptions : commercialOptions;
  const displayedSubcategories = showMoreSubcategories ? activeSubcategories : activeSubcategories.slice(0, 4);

  const handleStartPosting = (e) => {
    e.preventDefault();

    const postPayload = {
      action: lookingTo,
      type: propertyType,
      subCategory: subCategory,
      contactPhone: phone,
    };

    if (typeof window !== "undefined") {
      sessionStorage.setItem("quick_post_property", JSON.stringify(postPayload));
    }

    if (!isUserLoggedIn) {
      toast(t("loginOrRegister") || "Please login or register to continue posting", { icon: "🔑" });
      setShowLoginModal(true);
      return;
    }

    // Redirect to property creation wizard
    router.push(`/user/add-property?action=${lookingTo}&type=${propertyType}&category=${subCategory}&lang=${lang || "en"}`);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background py-8 sm:py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Hero Content */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold w-max border border-primary/20">
                <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                <span>Zero Brokerage Property Posting</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground leading-tight tracking-tight">
                {t("sellOrRentFaster") || "Sell or Rent Property online faster with"}{" "}
                <span className="text-primary underline decoration-primary/30 decoration-wavy">{companyName}</span>
              </h1>

              {/* Feature Points */}
              <ul className="flex flex-col gap-3.5 text-sm sm:text-base text-foreground/85 font-medium">
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-success w-5 h-5 shrink-0" />
                  <span>{t("advertiseForFree") || "Advertise for FREE"}</span>
                </li>
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-success w-5 h-5 shrink-0" />
                  <span>{t("getUnlimitedEnquiries") || "Get unlimited enquiries"}</span>
                </li>
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-success w-5 h-5 shrink-0" />
                  <span>{t("getShortlistedBuyers") || "Get shortlisted buyers and tenants*"}</span>
                </li>
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-success w-5 h-5 shrink-0" />
                  <span>{t("assistanceSiteVisits") || "Assistance in co-ordinating site visits*"}</span>
                </li>
              </ul>

              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <span>{t("availableWithOwnerAssist") || "* Available with Owner Assist Plans"}</span>
                <span className="hover:text-primary cursor-pointer underline font-semibold">
                  {t("knowMore") || "Know More"} ⌄
                </span>
              </div>

              {/* Graphic Illustration Box */}
              <div className="relative mt-4 hidden sm:flex items-center justify-center p-8 rounded-2xl bg-gradient-to-tr from-primary/10 via-info/5 to-transparent border border-primary/15 max-w-lg">
                <div className="relative flex flex-col items-center gap-3 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-card shadow-card border border-border text-primary">
                    <FaLaptopHouse className="h-10 w-10" />
                  </div>
                  <span className="font-bold text-foreground text-sm">
                    1 Lakh+ Verified Buyers Looking for Properties
                  </span>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1 font-semibold text-success bg-success/10 px-2 py-0.5 rounded-md">✓ Instant Inquiries</span>
                    <span className="flex items-center gap-1 font-semibold text-info bg-info/10 px-2 py-0.5 rounded-md">✓ PAN India Visibility</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Card: Quick Post Property Widget */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-card text-card-foreground shadow-card p-6 sm:p-8 relative overflow-hidden">
                <div className="absolute top-0 start-0 end-0 h-1.5 bg-gradient-to-r from-primary to-info"></div>

                <div className="mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    {t("startPostingPropertyFree") || "Start posting your property, it's free"}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {t("addBasicDetails") || "Add Basic Details"}
                  </p>
                </div>

                <form onSubmit={handleStartPosting} className="flex flex-col gap-5">
                  {/* Looking To Pills */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wide">
                      {t("youreLookingTo") || "You're looking to ..."}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setLookingTo("sell")}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          lookingTo === "sell"
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-muted text-foreground border-border hover:bg-muted/80"
                        }`}
                      >
                        {t("sell") || "Sell"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLookingTo("rent")}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          lookingTo === "rent"
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-muted text-foreground border-border hover:bg-muted/80"
                        }`}
                      >
                        {t("rentLease") || "Rent / Lease"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLookingTo("pg")}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          lookingTo === "pg"
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-muted text-foreground border-border hover:bg-muted/80"
                        }`}
                      >
                        {t("pg") || "PG"}
                      </button>
                    </div>
                  </div>

                  {/* And it's a ... Radio & Category Pills */}
                  <div className="flex flex-col gap-2.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wide">
                      {t("andItsA") || "And it's a ..."}
                    </label>

                    {/* Residential vs Commercial Radios */}
                    <div className="flex items-center gap-6 text-sm font-medium">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="radio"
                          name="propertyType"
                          value="residential"
                          checked={propertyType === "residential"}
                          onChange={() => {
                            setPropertyType("residential");
                            setSubCategory("flat");
                          }}
                          className="accent-primary w-4 h-4 cursor-pointer"
                        />
                        <span className="text-foreground">{t("residential") || "Residential"}</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="radio"
                          name="propertyType"
                          value="commercial"
                          checked={propertyType === "commercial"}
                          onChange={() => {
                            setPropertyType("commercial");
                            setSubCategory("office");
                          }}
                          className="accent-primary w-4 h-4 cursor-pointer"
                        />
                        <span className="text-foreground">{t("commercial") || "Commercial"}</span>
                      </label>
                    </div>

                    {/* Subcategories Pills */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {displayedSubcategories.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSubCategory(sub.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            subCategory === sub.id
                              ? "bg-primary/10 text-primary border-primary font-semibold"
                              : "bg-card text-muted-foreground border-border hover:border-foreground/30"
                          }`}
                        >
                          {sub.label}
                        </button>
                      ))}
                      {activeSubcategories.length > 4 && (
                        <button
                          type="button"
                          onClick={() => setShowMoreSubcategories(!showMoreSubcategories)}
                          className="px-2.5 py-1.5 rounded-xl text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {showMoreSubcategories ? "Show less ▴" : `${activeSubcategories.length - 4} more ▾`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Contact details */}
                  <div className="flex flex-col gap-2 pt-1">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wide">
                      {t("contactDetailsForBuyer") || "Your contact details for the buyer to reach you"}
                    </label>
                    <div className="mobile-number">
                      <PhoneInput
                        country={process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase() || "in"}
                        enableAreaCodes={true}
                        value={phone}
                        onChange={(val) => setPhone(val)}
                        inputProps={{
                          name: "contactPhone",
                          id: "contactPhone",
                          required: true,
                          placeholder: "Enter phone number",
                        }}
                        containerClass="w-full"
                        inputClass="!w-full !rounded-xl !h-12 !border !border-input !bg-background !text-foreground !text-sm"
                        dropdownClass="!bg-popover !text-popover-foreground"
                        buttonClass="!bg-muted !border-input !rounded-s-xl"
                      />
                    </div>
                  </div>

                  {/* Registered user login link */}
                  <div className="text-xs text-muted-foreground">
                    <span>{t("areYouRegisteredUser") || "Are you a registered user?"} </span>
                    <button
                      type="button"
                      onClick={() => setShowLoginModal(true)}
                      className="text-primary font-bold hover:underline cursor-pointer ms-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
                    >
                      {t("login") || "Login"}
                    </button>
                  </div>

                  {/* Big Action Button */}
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3.5 px-6 rounded-xl font-bold text-base transition-all shadow-card flex items-center justify-center gap-2 mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>{t("startNow") || "Start now"}</span>
                    <FaArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </form>
              </div>
            </div>

          </div>

          {/* 3 Simple Steps Section */}
          <div className="mt-16 sm:mt-24 pt-12 border-t border-border">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase tracking-wider font-bold text-primary">HOW IT WORKS</span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
                Post your property in 3 simple steps
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-card flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary font-black text-xl">
                  01
                </div>
                <h4 className="font-bold text-base text-foreground">Add Property Details</h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Enter your property type, exact location, configuration, carpet area, and upload clear high-resolution photos.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-card flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary font-black text-xl">
                  02
                </div>
                <h4 className="font-bold text-base text-foreground">Set Pricing & Amenities</h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Specify your expected price, maintenance charges, possession timeline, and select matching lifestyle amenities.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-card flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary font-black text-xl">
                  03
                </div>
                <h4 className="font-bold text-base text-foreground">Publish & Connect with Buyers</h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Your listing goes live instantly! Receive direct buyer phone calls, WhatsApp messages, and schedule site visits effortlessly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showLoginModal && (
        <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
      )}
    </Layout>
  );
};

export default PostPropertyPage;
