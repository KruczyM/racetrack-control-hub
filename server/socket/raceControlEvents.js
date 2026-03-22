import { emitRaceControlState } from "./serverEvents.js";
import { startNewRace, endSession, } from "../raceService/raceService.js";
 
export const registerRaceControlEvents = (socket) => {

    socket.on("race:start", (payload) => {
        console.log("race:start", payload);
        const success = startNewRace();
        
        if (success) emitRaceControlState(socket);
    });

    socket.on("race:mode-change", (payload) => {
        console.log("race:mode-change", payload);
         //whole logic for session creation but from raceService
        emitRaceControlState(socket);
    });

    socket.on("race:end-session", (payload) => {
        console.log("race:end-session", payload);
        const success = endSession()
        
        if (success) emitRaceControlState(socket);
    });
};