import { useState, useEffect } from "react";
import { useTranslation } from "../context/TranslationContext";
import { FiMapPin } from "react-icons/fi";
import { FaRegUserCircle } from "react-icons/fa";
import { contactUsApi } from "@/api/apiRoutes";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSelector } from "react-redux";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import { LuPhoneCall } from "react-icons/lu";
import { BiListCheck, BiMailSend, BiMessageEdit } from "react-icons/bi";
import { trackEvent } from "@/utils/analytics";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";

const ContactUs = () => {
  const t = useTranslation();
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;

  // Form state
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    subject: "",
    message: "",
  });

  // Error state for validation
  const [errors, setErrors] = useState({});

  // Track error timeout IDs for cleanup
  const [errorTimeouts, setErrorTimeouts] = useState({});

  // Loading state for submit button
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Input fields configuration for mapping
  const inputFields = [
    {
      name: "firstName",
      label: "firstName",
      type: "text",
      placeholder: "enterFirstName",
      colSpan: "md:col-span-1",
      required: true,
      icon: <FaRegUserCircle className="text-muted-foreground text-xl" />,
    },
    {
      name: "lastName",
      label: "lastName",
      type: "text",
      placeholder: "enterLastName",
      colSpan: "md:col-span-1",
      required: true,
      icon: <FaRegUserCircle className="text-muted-foreground text-xl" />,
    },
    {
      name: "email",
      label: "email",
      type: "email",
      placeholder: "enterEmail",
      colSpan: "md:col-span-1",
      required: true,
      icon: <BiMailSend className="text-muted-foreground text-xl" />,
    },
    {
      name: "subject",
      label: "subject",
      type: "text",
      placeholder: "enterSubject",
      colSpan: "md:col-span-1",
      required: true,
      icon: <BiListCheck className="text-muted-foreground text-xl" />,
    },
  ];

  // Clean up timeouts when component unmounts
  useEffect(() => {
    return () => {
      // Clear all active timeouts on unmount
      Object.values(errorTimeouts).forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
    };
  }, [errorTimeouts]);

  // Function to set error with auto-clearing timeout
  const setErrorWithTimeout = (field, message) => {
    // Clear existing timeout for this field if any
    if (errorTimeouts[field]) {
      clearTimeout(errorTimeouts[field]);
    }

    // Set the error
    setErrors((prev) => ({
      ...prev,
      [field]: message,
    }));

    // Set a timeout to clear this specific error after 5 seconds
    const timeoutId = setTimeout(() => {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));

      // Remove the timeout ID from tracking
      setErrorTimeouts((prev) => {
        const newTimeouts = { ...prev };
        delete newTimeouts[field];
        return newTimeouts;
      });
    }, 5000); // 5 seconds

    // Track the timeout ID
    setErrorTimeouts((prev) => ({
      ...prev,
      [field]: timeoutId,
    }));
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    // Clear error for this field when user types
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));

      // Clear any existing timeout
      if (errorTimeouts[name]) {
        clearTimeout(errorTimeouts[name]);
        setErrorTimeouts((prev) => {
          const newTimeouts = { ...prev };
          delete newTimeouts[name];
          return newTimeouts;
        });
      }
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    // Check each required field
    inputFields.forEach((field) => {
      if (field.required && !formData[field.name].trim()) {
        setErrorWithTimeout(field.name, `${t(field.label)} ${t("isRequired")}`);
        isValid = false;
      }
    });

    // Check message field
    if (!formData.message.trim()) {
      setErrorWithTimeout("message", `${t("message")} ${t("isRequired")}`);
      isValid = false;
    }

    // Validate email format
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      setErrorWithTimeout("email", t("invalidEmail"));
      isValid = false;
    }

    return isValid;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await contactUsApi({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
      });

      toast.success(t(response?.message) || t("messageSubmitted"));
      trackEvent('generate_lead', { lead_source: 'form' }, { clarity: true });

      // Reset form after successful submission
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      toast.error(t(error?.message) || t("somethingWentWrong"));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  };

  const formVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  const infoVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, ease: "easeOut", delay: 0.2 },
    },
  };

  const mapVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut", delay: 0.4 },
    },
  };

  // Error message animation variants
  const errorVariants = {
    initial: { opacity: 0, y: -10, height: 0 },
    animate: { opacity: 1, y: 0, height: "auto" },
    exit: { opacity: 0, y: -10, height: 0 },
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants}>
      <NewBreadcrumb
        title={t("contactUs")}
        items={[{ href: "/contact-us", label: t("contactUs") }]}
      />

      <div className="container mx-auto px-4 py-12">
        <div className="mb-12">
          <div className="mb-10 flex flex-col items-center gap-4 md:flex-row md:gap-8">
            <div className="flex w-full flex-col gap-2 md:w-1/2">
              <h2 className="text-primary text-base font-bold md:text-xl">
                {t("getInTouch")}
              </h2>
              <h4 className="text-foreground text-xl font-bold sm:text-2xl lg:text-3xl">
                {t("needHelpWithRealEstate")}
              </h4>
            </div>
            <div className="w-full md:w-1/2">
              <p className="text-muted-foreground text-base font-medium leading-relaxed">
                {t("haveQuestionsDescription")}
              </p>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Office Address Card */}
            {webSettings?.company_address && (
              <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-card transition-all duration-300 hover:shadow-md">
                <div className="flex flex-col gap-3">
                  <h3 className="text-base font-semibold text-foreground">
                    {t("officeAddress")}
                  </h3>
                  <Link
                    href={`https://www.google.com/maps?q=${webSettings?.latitude},${webSettings?.longitude}` || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-lg transition-colors duration-300 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <p className="text-muted-foreground text-base">
                      {webSettings?.company_address}
                    </p>
                  </Link>
                </div>
                <div className="inline-flex h-12 w-12 md:h-16 md:w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <FiMapPin className="text-2xl md:text-3xl" />
                </div>
              </div>
            )}

            {/* Phone Number Card */}
            {(webSettings?.company_tel1 || webSettings?.company_tel2) &&
              <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-card transition-all duration-300 hover:shadow-md">
                <div className="flex flex-col gap-3">
                  <h3 className="text-base font-semibold text-foreground">{t("phoneNumber")}</h3>
                  <div className="flex flex-col gap-2">
                    <Link
                      href={`tel:${webSettings?.company_tel1}`}
                      className="block rounded-lg transition-colors duration-300 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <p className="text-muted-foreground text-base">
                        {webSettings?.company_tel1}
                      </p>
                    </Link>
                    <Link
                      href={`tel:${webSettings?.company_tel2}`}
                      className="block rounded-lg transition-colors duration-300 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <p className="text-muted-foreground text-base">
                        {webSettings?.company_tel2}
                      </p>
                    </Link>
                  </div>
                </div>
                <div className="inline-flex h-12 w-12 md:h-16 md:w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <LuPhoneCall className="text-2xl md:text-3xl" />
                </div>
              </div>}

            {/* Email Us Card */}
            {webSettings?.company_email &&
              <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-card transition-all duration-300 hover:shadow-md">
                <div className="flex flex-col gap-3">
                  <h3 className="text-base font-semibold text-foreground">{t("emailUs")}</h3>
                  <Link
                    href={`mailto:${webSettings?.company_email}`}
                    className="block rounded-lg transition-colors duration-300 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <p className="text-muted-foreground text-base">
                      {webSettings?.company_email}
                    </p>
                  </Link>
                </div>
                <div className="inline-flex h-12 w-12 md:h-16 md:w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <BiMailSend className="text-2xl md:text-3xl" />
                </div>
              </div>}
          </div>
        </div>
      </div>

      {webSettings?.iframe_link &&
        <motion.div className="h-[600px] rounded-none" variants={mapVariants}>
          <iframe
            src={`${webSettings?.iframe_link}`}
            width="100%"
            height="100%"
            style={{ border: 0, borderRadius: "0px" }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Office Location Map"
            className="h-full w-full"
          ></iframe>
        </motion.div>}
      <div className="container mx-auto px-4 py-12">
        <div className={`relative mx-auto ${webSettings?.iframe_link ? "mt-[-200px]" : "mt-0"} rounded-2xl`}>
          <motion.div
            className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-card md:p-8"
            variants={formVariants}
          >
            <motion.h2
              className="mb-2 text-lg font-semibold text-foreground md:text-2xl"
              variants={itemVariants}
            >
              {t("sendUsMessage")}
            </motion.h2>
            <motion.p className="mb-6 text-muted-foreground" variants={itemVariants}>
              {t("sendUsMessageDescription")}
            </motion.p>
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              <motion.div
                className="grid grid-cols-1 gap-4 md:grid-cols-2"
                variants={itemVariants}
              >
                {/* Map through input fields */}
                {inputFields.map((field, index) => (
                  <motion.div
                    key={field.name}
                    className={field.colSpan}
                    variants={itemVariants}
                    custom={index}
                    initial="hidden"
                    animate="visible"
                  >
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      {t(field.label)}{" "}
                      {field.required && (
                        <span className="text-destructive">*</span>
                      )}
                    </label>
                    <div className="relative">
                      <input
                        type={field.type}
                        name={field.name}
                        value={formData[field.name]}
                        onChange={handleChange}
                        placeholder={t(field.placeholder)}
                        className={`w-full rounded-xl border bg-background p-3 ps-10 text-foreground placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${errors[field.name] ? "border-destructive" : "border-input"}`}
                        required={field.required}
                      />
                      {field.icon && (
                        <div className="pointer-events-none absolute start-3 top-3.5" tabIndex={-1}>
                          {field.icon}
                        </div>
                      )}
                    </div>
                    {/* Error message with auto-hiding animation */}
                    <AnimatePresence mode="wait">
                      {errors[field.name] && (
                        <motion.div
                          key={`error-${field.name}`}
                          variants={errorVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="overflow-hidden"
                          transition={{
                            duration: 0.3,
                            ease: "easeInOut",
                          }}
                        >
                          <p className="mt-1 text-xs text-destructive">
                            {errors[field.name]}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </motion.div>
              {/* Message textarea */}
              <motion.div variants={itemVariants}>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  {t("message")} <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <textarea
                    name="message"
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t("enterMessage")}
                    className={`relative w-full resize-none rounded-xl border bg-background p-3 ps-10 text-foreground placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${errors.message ? "border-destructive" : "border-input"}`}
                    required
                  ></textarea>
                  <BiMessageEdit className="pointer-events-none absolute start-3 top-3.5 text-xl text-muted-foreground" />
                </div>
                {/* Message error with auto-hiding animation */}
                <AnimatePresence mode="wait">
                  {errors.message && (
                    <motion.div
                      key="error-message"
                      variants={errorVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="overflow-hidden"
                      transition={{
                        duration: 0.3,
                        ease: "easeInOut",
                      }}
                    >
                      <p className="mt-1 text-xs text-destructive">
                        {errors.message}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
              {/* Submit Button with loader */}
              <motion.div className="flex justify-end" variants={itemVariants}>
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full min-w-[140px] items-center justify-center overflow-hidden rounded-xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition duration-300 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-fit"
                  // whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {isSubmitting ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center"
                    >
                      <svg
                        className="-ms-1 me-2 h-4 w-4 animate-spin"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      {t("sending")}
                    </motion.div>
                  ) : (
                    t("sendMessage")
                  )}
                </motion.button>
              </motion.div>
            </form>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default ContactUs;
