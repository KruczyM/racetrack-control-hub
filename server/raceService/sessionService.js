// create/delete races, add drivers, assign cars, front-desk
import { state } from "./raceState.js";

export function sessionCreate(sessionName) {
    
    if ( sessionName.trim() === "") {
        return { success: false, error: "Session name can't be empty" };
    }
    if (typeof sessionName !== "string"){
        return { success: false, error: "Session name must be a string" };
    }

    const newSession = {
        id: Date.now().toString(),
        name: sessionName,
        phase: "upcomeing",
        drivers: [],
    };

    state.upcomingSessions.push(newSession);
    return { success: true, sessionList: state.upcomingSessions, session: newSession };
}

export function sessionRemove(sessionId) {
    const sessionIndex = state.upcomingSessions.findIndex(s => s.id === sessionId);
    const sessionName = state.upcomingSessions[sessionIndex]?.name;

    if (sessionIndex === -1) {
        return { success: false, error: "Session not found" };
    }

    state.upcomingSessions.splice(sessionIndex, 1);
    return { success: true, name: sessionName, id: sessionId }; 
};
