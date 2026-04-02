import app from "./app";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
import path from "path";

const __dirname = new URL('.', import.meta.url).pathname;

// Serve frontend
app.use(express.static(path.join(__dirname, "../../fashion-store/dist")));

// Handle React routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../../fashion-store/dist/index.html"));
});