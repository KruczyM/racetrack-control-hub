export const state = {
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
}

export const session = {

  id: null,
  name: "",
  phase: "running", // running | finish
  drivers: []
}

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