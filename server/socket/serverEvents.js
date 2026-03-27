import { state } from "../raceService/raceState.js";
import { buildLeaderboardSession } from "../raceService/leaderBoardService.js";
export function emitFrontDeskState(target) {
  target.emit("front-desk:state",{
    upcomingSessions: state.upcomingSessions,
    currentActiveSession: state.currentSession,
  });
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
    currentSession: buildLeaderboardSession(state.currentSession),
    lastEndedSession: buildLeaderboardSession(state.lastEndedSession),
    raceMode: state.raceControl.raceMode,
    timer: state.timer,
  });
}

export function emitNextRaceState(target) {
  const nextSession = state.upcomingSessions[0] ?? null;

  target.emit("next-race:state", {
    nextSession: nextSession,
    showProceedToPaddock: nextSession !== null && state.raceControl.proceedToPaddock,
  });
}

export function emitRaceCountdownState(target) {
  target.emit("race-countdown:state", {
        isRunning: state.timer.isRunning,
        endsAt: state.timer.endsAt,
        remainingTime: state.timer.remainingTime,
  });
}

export function emitRaceFlagsState(target) {
  target.emit("race-flags:state", {
    raceMode: state.raceControl.raceMode,
  });
}


export function emitAllStates(io) {
  emitFrontDeskState(io.to("front-desk"));
  emitRaceControlState(io.to("race-control"));
  emitLapTrackerState(io.to("lap-line-tracker"));
  emitLeaderboardState(io.to("leaderboard"));
  emitNextRaceState(io.to("next-race"));
  emitRaceCountdownState(io.to("race-countdown"));
  emitRaceFlagsState(io.to("race-flags"));
}
