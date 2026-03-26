const NORMAL_RACE_DURATION_MS = 10 * 60 * 1000;
const DEV_RACE_DURATION_MS = 60 * 1000;

function getRaceDurationMs() {
  const envDuration = Number.parseInt(process.env.RACE_DURATION_MS ?? "", 10);
  if (Number.isFinite(envDuration) && envDuration > 0) {
    return envDuration;
  }

  const isDevMode = process.argv.includes("--dev")
    || process.argv.includes("dev")
    || process.env.APP_ENV === "dev"
    || process.env.npm_lifecycle_event === "dev";

  return isDevMode ? DEV_RACE_DURATION_MS : NORMAL_RACE_DURATION_MS;
}



// determine default state
function defaultState() {
  return {
    config: {
      maxDriversPerSession: 8,
      raceDurationMs: getRaceDurationMs()
    },

  raceControl: {
    raceMode: "danger",   // safe | hazard | danger | finish
    modeLocked: false,
    proceedToPaddock: false,
    sessionEnded: false,
  },

  timer: {
    isRunning: false,
    startedAt: null,
    endsAt: null,
    remainingTime: null,
    durationMsAtStart: getRaceDurationMs(),
  },

    upcomingSessions: [],

    currentSession: null,

    lastEndedSession: null
  };
}

export const state = defaultState();

function isPlainObject(value) {
  return value !== null
    && typeof value === "object"
    && !Array.isArray(value);
}

export function loadStateSnapshot(snapshot) {
  if (!isPlainObject(snapshot)) {
    return false;
  }

  const defaults = defaultState();

  // load into state defaults, override with data from the snapshot
  state.config = {
    ...defaults.config,
    ...(isPlainObject(snapshot.config) ? snapshot.config : {}),
  };
  state.config.raceDurationMs = getRaceDurationMs();

  state.raceControl = {
    ...defaults.raceControl,
    ...(isPlainObject(snapshot.raceControl) ? snapshot.raceControl : {}),
  };

  state.timer = {
    ...defaults.timer,
    ...(isPlainObject(snapshot.timer) ? snapshot.timer : {}),
  };


  state.upcomingSessions = Array.isArray(snapshot.upcomingSessions) ? snapshot.upcomingSessions : [];
  state.currentSession = isPlainObject(snapshot.currentSession)
    ? snapshot.currentSession
    : null;
  state.lastEndedSession = isPlainObject(snapshot.lastEndedSession)
    ? snapshot.lastEndedSession
    : null;

  return true;
}

export const session = {
  id: null,
  name: "",
  phase: "upcoming", // upcoming | running | finish
  drivers: [],
  timerConfigAtStart : null,
};

export const endedSession = {
  id: null,
  name: "",
  phase: "ended",
  drivers: [],
  endedAt: null,
};

export const driver = {
  id: null,
  name: "",
  carNumber: null,
  lapCount: 0,    // or lapTimes []
  lastLapTime: null, // or lapTimes []
  bestLapTime: null,
  lastCrossingAt: null,
} 
