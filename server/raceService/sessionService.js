// create/delete races, add drivers, assign cars, front-desk
import { state } from "./raceState.js";

export function sessionCreate(sessionName) {
    console.log(sessionName);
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
    console.log("Teraz jestem",state.upcomingSessions);
    return { success: true, sessionList: state.upcomingSessions };
}