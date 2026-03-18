import { state } from "../raceService/raceState.js";

//leaderboard need state.currentSession, state.lastEndedSession and state.timer
//flag need state.raceControl.raceMode
//raceCountdown need info if timer is running (it can be ended faster) and when it ends
//FrontDesk need state.upcomingSessions
//lapLineTracker need state.currentSession, need to know if message need to be displayed
//RaceControl need state.raceControl, currentSession, 



// export const emitStateUpdate = (io) => {
//   io.emit("state:update", state);
// };

export function emitFrontDeskState(target) {
  target.emit("frontDesk:state",{
    upcomingSessions: state.upcomingSessions
  });
}

export function emitRaceControlState(target) {
  target.emit("raceControl:state", {
    currentSession: state.currentSession,
    queuedSession: state.upcomingSessions[0] ?? null,
    raceMode: state.raceControl.raceMode,
  });
}

export function emitLapTrackerState(target) {
  target.emit("lapTracker:state", {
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
  target.emit("nextRace:state", {
    nextSession: state.upcomingSessions[0] ?? null,
    showProceedToPaddock: state.raceControl.proceedToPaddock,
  
  });
}

export function emitRaceCountdownState(target) {
  target.emit("raceCountdown:state", {
        isRunning: state.timer.isRunning,
        endsAt: state.timer.endsAt,
  });
}

export function emitRaceFlagsState(target) {
  target.emit("raceFlags:state", {
    raceMode: state.raceControl.raceMode,
  });
}

