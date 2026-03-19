import { state } from "../raceService/raceState.js";

export function emitFrontDeskState(target) {
  target.emit("front-desk:state",{
    upcomingSessions: state.upcomingSessions
  });
}

export function emitFrontDeskError(target, error) {
  target.emit("front-desk:error", error);
}

export function emitRaceControlState(target) {
  target.emit("race-control:state", {
    currentSession: state.currentSession,
    nextSession: state.upcomingSessions[0] ?? null,
    raceMode: state.raceControl.raceMode,
  });
}

export function emitLapTrackerState(target) {
  target.emit("lap-line-tracker:state", {
    currentSession: state.currentSession,
    showSessionEnded: state.raceControl.sessionEnded,
  });
}

export function emitLeaderboardState(target) {
  target.emit("leaderboard:state", {
    currentSession: state.currentSession,
    lastEndedSession: state.lastEndedSession,
    raceMode: state.raceControl.raceMode,
    timer: state.timer,
  });
}

export function emitNextRaceState(target) {
  target.emit("next-race:state", {
    nextSession: state.upcomingSessions[0] ?? null,
    showProceedToPaddock: state.raceControl.proceedToPaddock,
  });
}

export function emitRaceCountdownState(target) {
  target.emit("race-countdown:state", {
        isRunning: state.timer.isRunning,
        endsAt: state.timer.endsAt,
  });
}

export function emitRaceFlagsState(target) {
  target.emit("race-flags:state", {
    raceMode: state.raceControl.raceMode,
  });
}

