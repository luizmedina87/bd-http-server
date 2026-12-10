import express, { type Express } from "express";
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";

import { config } from "./config.js";
import {
  middlewareLogResponses,
  middlewareMetricsInc,
  middlewareError,
} from "./api/middleware.js";
import { handlerReadiness } from "./api/readiness.js";
import { handlerMetrics } from "./api/metrics.js";
import { handlerReset } from "./api/reset.js";
import { handlerCreateUser, handlerUpdateUser } from "./api/user.js";
import { handlerLogin, handlerRefresh, handlerRevoke } from "./api/auth.js";
import {
  handlerCreateChirp,
  handlerRetrieveAllChirps,
  handlerDeleteChirp,
} from "./api/chirps.js";
import { handlerRetrieveChirps } from "./api/chirps.js";
import { handlerUpgradeUser} from "./api/payment.js";

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

const app: Express = express();
const port = 8080;

app.use(middlewareLogResponses);
app.use(express.json());

app.use("/app", middlewareMetricsInc, express.static("src/app"));

app.get("/admin/metrics", handlerMetrics);
app.get("/api/healthz", handlerReadiness);
app.get("/api/chirps", handlerRetrieveAllChirps);
app.get("/api/chirps/:chirpId", handlerRetrieveChirps);

app.post("/admin/reset", handlerReset);
app.post("/api/chirps", handlerCreateChirp);
app.post("/api/users", handlerCreateUser);
app.post("/api/login", handlerLogin);
app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);
app.post("/api/polka/webhooks", handlerUpgradeUser);

app.put("/api/users", handlerUpdateUser);

app.delete("/api/chirps/:chirpId", handlerDeleteChirp);

app.use(middlewareError);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
