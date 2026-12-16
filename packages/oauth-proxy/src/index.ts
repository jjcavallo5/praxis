import express from "express";

const app = express();
const PORT = process.env.PORT || "8787";
const redirect_uri = `http://localhost:${PORT}/callback`;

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
  res.setHeaders(writeHeaders());
  res.redirect(302, target.toString());
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
