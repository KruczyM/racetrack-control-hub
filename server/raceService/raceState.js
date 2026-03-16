export const state = {
  config: {
    maxDriversPerSession: 8,
    raceDurationMs: 600000
  },

  raceControl: {
    raceMode: "danger",   // safe | hazard | danger | finish
    modeLocked: false,
  },

  timer: {
    isRunning: false,
    startedAt: null,
    endsAt: null,
    //remainingMs: 0 // calculated from endsAt and startedAt
  },

  upcomingSessions: [],

  currentSession: null,

  lastEndedSession: null
}

export const session = {

      id: null,
      name: "",
      sessionPhase: "idle", // idle | running | finish | ended
      drivers: []
    
}

export const driver ={
        name: "",
        carNumber: null,
        lapCount: 0,    // or lapTimes []
        lastLapTime: null, // or lapTimes []
        bestLapTime: null,
        lastCrossingAt: null,
      }