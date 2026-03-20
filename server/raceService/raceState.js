// determine default state
function defaultState() {
  return {
    config: {
      maxDriversPerSession: 8,
      raceDurationMs: 600000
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
  phase: "upcomeing", // upcomeing | running | finish
  drivers: [],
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
