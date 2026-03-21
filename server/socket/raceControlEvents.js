import { emitRaceControlState } from "./serverEvents.js";

export const registerRaceControlEvents = (io, socket) => {

    socket.on("race:start", (payload) => {
        console.log("race:start", payload);
        //whole logic for session creation but from raceService
        emitRaceControlState(socket);
    });

    socket.on("race:mode-change", (payload) => {
        console.log("race:mode-change", payload);
         //whole logic for session creation but from raceService
        emitRaceControlState(socket);
    });

    socket.on("race:end-session", (payload) => {
        console.log("race:end-session", payload);
         //whole logic for session creation but from raceService
        emitRaceControlState(socket);
    });
};