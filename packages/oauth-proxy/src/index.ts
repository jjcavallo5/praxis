import express from "express";

const app = express();
const PORT = 8788;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
