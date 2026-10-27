"use client";
import { useState } from "react";
import Layout from "../layout/Layout";
import { useTranslation } from "../context/TranslationContext";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import PhoneInput from "react-phone-input-2";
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
  const companyName = webSettings?.company_name || "eBroker";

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
      <div className="min-h-screen bg-gradient-to-b from-sky-50/60 via-slate-50 to-white dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 py-8 sm:py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Hero Content */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 bg-[#087c7c]/10 text-[#087c7c] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold w-max border border-[#087c7c]/20">
                <span className="flex h-2 w-2 rounded-full bg-[#087c7c] animate-pulse"></span>
                <span>Zero Brokerage Property Posting</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight tracking-tight">
                {t("sellOrRentFaster") || "Sell or Rent Property online faster with"}{" "}
                <span className="text-[#087c7c] underline decoration-[#087c7c]/30 decoration-wavy">{companyName}</span>
              </h1>

              {/* Feature Points */}
              <ul className="flex flex-col gap-3.5 text-sm sm:text-base text-gray-700 dark:text-gray-300 font-medium">
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-emerald-500 w-5 h-5 shrink-0" />
                  <span>{t("advertiseForFree") || "Advertise for FREE"}</span>
                </li>
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-emerald-500 w-5 h-5 shrink-0" />
                  <span>{t("getUnlimitedEnquiries") || "Get unlimited enquiries"}</span>
                </li>
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-emerald-500 w-5 h-5 shrink-0" />
                  <span>{t("getShortlistedBuyers") || "Get shortlisted buyers and tenants*"}</span>
                </li>
                <li className="flex items-center gap-3">
                  <FaCheckCircle className="text-emerald-500 w-5 h-5 shrink-0" />
                  <span>{t("assistanceSiteVisits") || "Assistance in co-ordinating site visits*"}</span>
                </li>
              </ul>

              <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-2">
                <span>{t("availableWithOwnerAssist") || "* Available with Owner Assist Plans"}</span>
                <span className="hover:text-[#087c7c] cursor-pointer underline font-semibold">
                  {t("knowMore") || "Know More"} ⌄
                </span>
              </div>

              {/* Graphic Illustration Box */}
              <div className="relative mt-4 hidden sm:flex items-center justify-center p-8 rounded-3xl bg-gradient-to-tr from-teal-500/10 via-sky-500/5 to-transparent border border-teal-500/10 max-w-lg">
                <div className="relative flex flex-col items-center gap-3 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white dark:bg-gray-800 shadow-xl border border-teal-100 dark:border-teal-900 text-[#087c7c]">
                    <FaLaptopHouse className="h-10 w-10" />
                  </div>
                  <span className="font-bold text-gray-800 dark:text-gray-200 text-sm">
                    1 Lakh+ Verified Buyers Looking for Properties
                  </span>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1 font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">✓ Instant Inquiries</span>
                    <span className="flex items-center gap-1 font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">✓ PAN India Visibility</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Card: Quick Post Property Widget */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl p-6 sm:p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#087c7c] to-teal-400"></div>

                <div className="mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {t("startPostingPropertyFree") || "Start posting your property, it's free"}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {t("addBasicDetails") || "Add Basic Details"}
                  </p>
                </div>

                <form onSubmit={handleStartPosting} className="flex flex-col gap-5">
                  {/* Looking To Pills */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                      {t("youreLookingTo") || "You're looking to ..."}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setLookingTo("sell")}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                          lookingTo === "sell"
                            ? "bg-[#087c7c] text-white border-[#087c7c] shadow-sm"
                            : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {t("sell") || "Sell"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLookingTo("rent")}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                          lookingTo === "rent"
                            ? "bg-[#087c7c] text-white border-[#087c7c] shadow-sm"
                            : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {t("rentLease") || "Rent / Lease"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLookingTo("pg")}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                          lookingTo === "pg"
                            ? "bg-[#087c7c] text-white border-[#087c7c] shadow-sm"
                            : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {t("pg") || "PG"}
                      </button>
                    </div>
                  </div>

                  {/* And it's a ... Radio & Category Pills */}
                  <div className="flex flex-col gap-2.5">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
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
                          className="accent-[#087c7c] w-4 h-4 cursor-pointer"
                        />
                        <span className="text-gray-800 dark:text-gray-200">{t("residential") || "Residential"}</span>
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
                          className="accent-[#087c7c] w-4 h-4 cursor-pointer"
                        />
                        <span className="text-gray-800 dark:text-gray-200">{t("commercial") || "Commercial"}</span>
                      </label>
                    </div>

                    {/* Subcategories Pills */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {displayedSubcategories.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSubCategory(sub.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            subCategory === sub.id
                              ? "bg-teal-50 dark:bg-teal-950/40 text-[#087c7c] border-[#087c7c] font-semibold"
                              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-300"
                          }`}
                        >
                          {sub.label}
                        </button>
                      ))}
                      {activeSubcategories.length > 4 && (
                        <button
                          type="button"
                          onClick={() => setShowMoreSubcategories(!showMoreSubcategories)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#087c7c] hover:underline"
                        >
                          {showMoreSubcategories ? "Show less ▴" : `${activeSubcategories.length - 4} more ▾`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Contact details */}
                  <div className="flex flex-col gap-2 pt-1">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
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
                        inputClass="!w-full !rounded-xl !h-12 !border !border-gray-200 dark:!border-gray-700 !bg-gray-50 dark:!bg-gray-800 !text-sm"
                        dropdownClass="dark:!bg-gray-800"
                        buttonClass="!bg-gray-100 dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !rounded-l-xl"
                      />
                    </div>
                  </div>

                  {/* Registered user login link */}
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    <span>{t("areYouRegisteredUser") || "Are you a registered user?"} </span>
                    <button
                      type="button"
                      onClick={() => setShowLoginModal(true)}
                      className="text-[#087c7c] font-bold hover:underline cursor-pointer ml-1"
                    >
                      {t("login") || "Login"}
                    </button>
                  </div>

                  {/* Big Action Button */}
                  <button
                    type="submit"
                    className="w-full bg-[#087c7c] hover:bg-[#076868] text-white py-3.5 px-6 rounded-xl font-bold text-base transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-2"
                  >
                    <span>{t("startNow") || "Start now"}</span>
                    <FaArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>

          </div>

          {/* 3 Simple Steps Section */}
          <div className="mt-16 sm:mt-24 pt-12 border-t border-gray-200 dark:border-gray-800">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase tracking-wider font-bold text-[#087c7c]">HOW IT WORKS</span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mt-1">
                Post your property in 3 simple steps
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#087c7c] font-black text-xl">
                  01
                </div>
                <h4 className="font-bold text-base text-gray-900 dark:text-white">Add Property Details</h4>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Enter your property type, exact location, configuration, carpet area, and upload clear high-resolution photos.
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#087c7c] font-black text-xl">
                  02
                </div>
                <h4 className="font-bold text-base text-gray-900 dark:text-white">Set Pricing & Amenities</h4>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Specify your expected price, maintenance charges, possession timeline, and select matching lifestyle amenities.
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#087c7c] font-black text-xl">
                  03
                </div>
                <h4 className="font-bold text-base text-gray-900 dark:text-white">Publish & Connect with Buyers</h4>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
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
