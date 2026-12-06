import { IoMdArrowBack } from "react-icons/io";
import { useRouter } from "next/router";
import { useTranslation } from "@/components/context/TranslationContext";

function ErrorPage({ statusCode = 500 }) {
  const t = useTranslation();
  const router = useRouter();

  const translate = (key, fallback) => {
    const value = typeof t === "function" ? t(key) : "";
    return value && value !== key ? value : fallback;
  };

  const isNotFound = statusCode === 404;
  const heading = isNotFound
    ? translate("pageNotFound", "Page not found")
    : translate("somethingWentWrong", "Something went wrong");
  const description = isNotFound
    ? translate("pageNotFoundDesc", "The page you are looking for could not be found.")
    : translate("serverErrorDesc", "An unexpected error occurred. Please try again or return home.");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center text-foreground">
      <div className="max-w-md space-y-4 rounded-2xl border border-border bg-card p-8 shadow-card">
        <p className="primaryColor text-5xl font-bold">{statusCode}</p>
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
        <button
          type="button"
          className="primaryBg primaryTextColor mx-auto mt-4 inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
          onClick={() => router.push("/")}
        >
          <IoMdArrowBack size={18} />
          {translate("backToHome", "Back to Home")}
        </button>
      </div>
    </div>
  );
}

ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default ErrorPage;
