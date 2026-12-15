import express from "express";

const app = express();
const PORT = process.env.PORT || "8787";
const redirect_uri = `http://localhost:${PORT}/callback`;

const writeHeaders = () => ({
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "Content-Type": "text/plain; charset=utf-8",
});

app.use(express.json());

app.get("/authorize", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
