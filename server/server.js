// Check if environmetal variables exists
import express from "express";
import path from "node:path";
import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import cookieParser from "cookie-parser";
import pagesRouter from "./routes/pages.js";
import authRouter from "./routes/auth.js";
import { Server } from 'socket.io';
import http  from "node:http";
import { registerSocketEvents } from "./socket/events.js";
import { socketAuthMiddleware } from "./security/authMiddleware.js";
import {
    loadPersistedState,
    registerShutdownPersistence,
} from "./raceService/persistence.js";
import { resumeRaceTimer } from "./raceService/raceCountdownService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pathEnv = path.join(__dirname, "..", ".env");
//resovle problem when env file not exists
if (!existsSync(pathEnv)) {
    console.error("Missing .env file");
    console.error(`Expected file at: ${pathEnv}`);
    process.exit(1);
}
loadEnvFile(pathEnv);

// check if all required keys are set
const requiredKeys = ['FRONT_DESK_KEY', 'RACE_CONTROL_KEY', 'TRACKER_KEY', 'SECRET_KEY'];
const missingKeys = requiredKeys.filter(key => !process.env[key]);

if (missingKeys.length > 0) {
    console.error("Missing environment variables:");
    missingKeys.forEach(key => console.error(`   - ${key}`));
    console.error("The server cannot start without these keys.");
    process.exit(1);
}

const app = express();
const PORT = 3030;

const server = http.createServer(app);
const io = new Server(server);

io.use(socketAuthMiddleware);
if (loadPersistedState()) {
    console.log("Loaded persisted race state.");
}
registerSocketEvents(io);
resumeRaceTimer(io);
registerShutdownPersistence({ server, io });



// Middleware to parse JSON bodies from incoming requests
app.use(express.json());

// This parses the Cookie header and populates req.cookies
app.use(cookieParser(process.env.SECRET_KEY));

// serve static files from /public
app.use(express.static(path.join(__dirname, "..", "public")));

// page routes
app.use("/", pagesRouter);
app.use("/auth", authRouter);


// start the server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);

});
