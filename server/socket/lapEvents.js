import { state } from "../raceService/raceState.js";
import { emitStateUpdate } from "./serverEvents.js";

export const registerLapEvents = (io, socket) => {
    socket.on("lap:crossing", (payload) => {
        console.log("lap:crossing", payload);
        //whole logic for session creation but from lapService
        io.emit("state:update", payload);
    });
};