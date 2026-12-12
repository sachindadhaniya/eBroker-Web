import Document, { Html, Head, Main, NextScript } from "next/document";

class MyDocument extends Document {
  static async getInitialProps(ctx) {
    const initialProps = await Document.getInitialProps(ctx);
    // URL query param -> cookie (sticky prior selection) -> "en". Skips the site-settings API here (runs on every page request, so no extra round-trip); pages/index.jsx's getServerSideProps runs the same priority chain plus the site's configured default, and corrects document.documentElement.lang client-side if this synchronous guess was wrong (new visitor, non-English-default site, no cookie/query yet). Query must win over cookie so switching languages (URL updates immediately, cookie only after an async fetch) is reflected on the next request instead of racing a stale cookie.
    const lang = ctx.query?.lang || ctx.req?.cookies?.lang || "en";
    // Tailwind's rtl:/ltr: variants compile to [dir="rtl"] selectors, so without a dir on <html> they're all inert and an RTL page renders as LTR (including the SSR HTML a crawler sees, and first paint before Layout's effect runs). RTL is only known from the languages API, which this must not call (runs every request), so Layout mirrors the resolved direction into a cookie read back here; a first-ever visitor has no cookie yet and gets "ltr" until Layout corrects it client-side, same as `lang` above.
    const dir = ctx.req?.cookies?.dir === "rtl" ? "rtl" : "ltr";
    return { ...initialProps, lang, dir };
  }

  render() {
    return (
      <Html lang={this.props.lang} dir={this.props.dir} web-version={process.env.NEXT_PUBLIC_WEB_VERSION} seo={process.env.NEXT_PUBLIC_SEO}>
        <Head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700&display=swap"
          />
          <link rel="icon" href="/favicon.ico" />
          <link rel="icon" type="image/x-icon" href="/favicon.ico" />
          <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
          <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
          <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
          <link rel="manifest" href="/manifest.json" />
        </Head>
        <body className="!pointer-events-auto antialiased" suppressHydrationWarning={true}>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
