import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { loadStateSnapshot, state } from "./raceState.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const snapshotDir = path.join(__dirname, "..", "..", "data");
const snapshotPath = path.join(snapshotDir, "race-state.json");
const tempSnapshotPath = `${snapshotPath}.tmp`;

// add a time stamp to show when the snapshot was made
function createSnapshotPayload() {
  return {
    savedAt: new Date().toISOString(),
    state,
  };
}

// load the saved state data from snapshot, return false if unable
export function loadPersistedState() {
  if (!existsSync(snapshotPath)) {
    return false;
  }

  try {
    const fileContents = readFileSync(snapshotPath, "utf8");
    const parsed = JSON.parse(fileContents);
    const snapshot = parsed && typeof parsed === "object" && "state" in parsed
      ? parsed.state
      : parsed;

    return loadStateSnapshot(snapshot);
  } catch (error) {
    console.error("Failed to load persisted race state. Starting with empty state.", error);
    return false;
  }
}

// save state, return false on fail
export function savePersistedState() {
  try {
    mkdirSync(snapshotDir, { recursive: true });
    writeFileSync(
      tempSnapshotPath, 
      JSON.stringify(createSnapshotPayload(), null, 2), 
      "utf8"
    );
    renameSync(tempSnapshotPath, snapshotPath);
    return true;
  } catch (error) {
    console.error("Failed to save persisted race state.", error);
    return false;
  }
}

// register the server and socket.io to listen to shutdown signals
export function registerShutdownPersistence({ server, io } = {}) {
  let shuttingDown = false;


  function exitProcess(code, forceExitTimer) {
    // cancel exit timer and exit cleanly
    if (forceExitTimer) {
      clearTimeout(forceExitTimer);
    }
    process.exit(code);
  }

  function closeHttpServer(forceExitTimer) {
    if (!server) {
      exitProcess(0, forceExitTimer);
      return;
    }

    server.close(function handleServerClose(error) {
      if (error && error.code !== "ERR_SERVER_NOT_RUNNING") {
        console.error("Failed to close server cleanly:", error);
        exitProcess(1, forceExitTimer);
        return;
      }

      exitProcess(0, forceExitTimer);
    });
  }

  // define shutdown function 
  function shutdown(signal) {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    console.log(`\nReceived ${signal}. Saving race state before shutdown.`);
    savePersistedState();

    // start a 3 sec timer to ensure exit within reasonable time. force exit if timer runs out
    const forceExitTimer = setTimeout(function forceExit() {
      console.error("Shutdown timed out. Forcing process exit.");
      exitProcess(0);
    }, 3000);
    forceExitTimer.unref();

    // Socket.IO closes its attached HTTP server in this setup.
    if (io) {
      io.close(function handleSocketClose() {
        exitProcess(0, forceExitTimer);
      });
      return;
    }

    closeHttpServer(forceExitTimer);
  }

  // listen to shutdown signals
  process.on("SIGINT", function handleSigint() {
    shutdown("SIGINT");
  });

  process.on("SIGTERM", function handleSigterm() {
    shutdown("SIGTERM");
  });
}
