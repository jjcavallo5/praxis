import express from "express";

const app = express();
const PORT = process.env.PORT || "8787";
const redirect_uri = `http://localhost:${PORT}/callback`;
const callbacks = new Map<string, string>();

const writeHeaders = (location?: string) =>
  new Headers({
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "Content-Type": "text/plain; charset=utf-8",
    ...(location ? { location } : {}),
  });

app.use(express.json());

app.get("/authorize", (req, res) => {
  const incoming = new URL(req.url, "http://localhost");
  const target = new URL("https://www.strava.com/oauth/authorize?");
  target.search = incoming.search;
  callbacks.set(incoming.searchParams.get("state")!, incoming.searchParams.get("redirect_uri")!);
  target.searchParams.set("redirect_uri", redirect_uri);
  res.setHeaders(writeHeaders());
  res.redirect(302, target.toString());
});

app.get("/callback", (req, res) => {
  const params = new URL(req.url, "http://localhost").searchParams;
  const target = new URL(callbacks.get(params.get("state")!)!);
  params.forEach((value, key) => target.searchParams.set(key, value));
  res.setHeaders(writeHeaders());
  res.redirect(302, target.toString());
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
