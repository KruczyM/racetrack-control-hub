import { state } from "../raceService/raceState.js";

//What happens when we start new race, data changes happens here
//in the end we return true/false telling yes this was succees and data can be now updated to everyone 
export const startNewRace = () => {
    if (state.currentSession) return false; 
    if (state.upcomingSessions.length === 0) return false;

    const sessionToStart = state.upcomingSessions.shift();

    const now = Date.now();
    const durationMs = state.config.raceDurationMs

    sessionToStart.phase = "running";
    sessionToStart.startedAt = now;
    
    state.currentSession = sessionToStart;

    state.timer.isRunning = true;
    state.timer.startedAt = now;
    state.timer.endsAt = now + durationMs;
    
    state.raceControl.raceMode = "safe";
    
    return true;
};


//What happens when session is ended, data changes happens here
//in the end we return true/false telling yes this was succees and data can be now updated to everyone 
export const endSession = () => {
    if (!state.currentSession) return false;

    const sessionToEnd = state.currentSession;

    sessionToEnd.phase = "ended";
    sessionToEnd.endedAt = Date.now();

    state.lastEndedSession = sessionToEnd;
    state.currentSession = null;
    state.raceControl.sessionEnded = true;

    return true
}