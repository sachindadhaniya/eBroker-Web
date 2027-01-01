const { createServer } = require("http");
const next = require("next");
const fs = require("fs");
const path = require("path");
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();
const port = process.env.NODE_PORT || process.env.PORT || 3000;
app.prepare().then(() => {
  createServer((req, res) => {
    const requestUrl = new URL(req.url || "/", "http://localhost");
    const pathname = requestUrl.pathname;
    const query = {};
    for (const [key, value] of requestUrl.searchParams.entries()) {
      if (Object.prototype.hasOwnProperty.call(query, key)) {
        query[key] = Array.isArray(query[key]) ? [...query[key], value] : [query[key], value];
      } else {
        query[key] = value;
      }
    }
    const parsedUrl = { pathname, query };
    if (pathname.startsWith("/.well-known")) {
      // Resolve and confine the requested file to the .well-known directory (blocks ../ traversal).
      const wellKnownRoot = path.resolve(process.cwd(), ".well-known");
      let decodedPath;
      try {
        decodedPath = decodeURIComponent(pathname);
      } catch (error) {
        res.writeHead(400);
        res.end("Bad Request");
        return;
      }
      const filePath = path.resolve(process.cwd(), decodedPath.replace(/^\/+/, ""));
      if (decodedPath.includes("\0") || !filePath.startsWith(wellKnownRoot + path.sep)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      try {
        const fileContent = fs.readFileSync(filePath, "utf-8");
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(fileContent);
        return;
      } catch (error) {
        console.error(error);
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
    }
    handle(req, res, parsedUrl);
  }).listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${port}`);
  });
});
