// Leadx India - serves ONLY public/ and handles the form API.
import express from "express";
import { config, PUBLIC_DIR } from "./config.js";
import leadRouter from "./routes/lead.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "20kb" }));
app.use("/api", leadRouter);
app.use(express.static(PUBLIC_DIR, { dotfiles: "deny", maxAge: "7d", index: "index.html" }));
app.use((req, res) => res.redirect("/"));

app.listen(config.port, () => {
  console.log(`Leadx India running on port ${config.port}`);
  console.log(`CRM key: ${config.crmApiKey ? "set" : "not set"}`);
});
