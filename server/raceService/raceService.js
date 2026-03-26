import { state } from "../raceService/raceState.js";

//What happens when we start new race, data changes happens here
//in the end we return true/false telling yes this was succees and data can be now updated to everyone 
export const startNewRace = () => {
    if (state.currentSession) {
        return { success: false, error: "A session is already active" };
    }

    if (state.upcomingSessions.length === 0) {
        return { success: false, error: "No upcoming sessions to start" };
    }

    const sessionToStart = state.upcomingSessions.shift();

    state.currentSession = {
        ...sessionToStart,
        phase: "running", 
        startedAt: Date.now()
    };

    const now = Date.now();
    const durationMs = state.config.raceDurationMs

    state.timer = {
        isRunning: true,
        endsAt: Date.now() + durationMs
    };
    
    state.raceControl.raceMode = "safe";
    state.raceControl.proceedToPaddock = false;
    state.raceControl.sessionEnded = false;
    
    return { success: true, session: state.currentSession };
};


export const finishRace = () => {
    if (!state.currentSession) {
        return { success: false, error: "No active session to finish" };
    }

    state.timer.isRunning = false;
    state.timer.endsAt = Date.now();

    state.raceControl.raceMode = "finish";
    state.raceControl.modeLocked = true;

    state.currentSession.phase = "finish"

    return { success: true };
}


//Make sure there is not possible to change mode after finish 
export const updateRaceMode = (flag) => {
    if (!state.currentSession) return { success: false, error: "No active session" };

    const allowedModes = ['safe', 'hazard', 'danger', 'finish'];
    if (!allowedModes.includes(flag)) {
    return { success: false, error: "Invalid race mode" };
    }

    if (state.currentSession.phase === "finish") {
        return { success: false, error: "Race already finished. Mode is locked." };
    }

    state.raceControl.raceMode = flag;

    return { success: true };
}

//What happens when session is ended, data changes happens here
//in the end we return true/false telling yes this was succees and data can be now updated to everyone 
export const endSession = () => {
    if (!state.currentSession) {
        return { success: false, error: "No active session to end" };
    }

    if (state.currentSession.phase !== "finish") {
        return { success: false, error: "Race must be finished before ending the session" };
    }

    state.lastEndedSession = { ...state.currentSession, endedAt: Date.now() };

    state.currentSession = null;

    state.raceControl.modeLocked = false;
    state.raceControl.proceedToPaddock = true;
    state.raceControl.raceMode = "danger";
    state.raceControl.sessionEnded = true;

    return { success: true };
}