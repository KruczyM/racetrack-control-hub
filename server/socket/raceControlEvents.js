import { state } from "../raceService/raceState.js";
import { emitStateUpdate } from "./serverEvents.js";

export const registerRaceControlEvents = (io, socket) => {

     //TEST EVENT REMOVE LATER
    socket.on("test:auth",() => {
        console.log(`Access ok. Role ${socket.userRole}, ID ${socket.id}`);
        socket.emit("test:success", {message: `welcome ${socket.userRole}`});
    })

    socket.on("race:start", (payload) => {
        console.log("race:start", payload);
        //whole logic for session creation but from raceService
        io.emit("state:update", { mode: "safe" });
    });

    socket.on("race:mode-change", (payload) => {
        console.log("race:mode-change", payload);
         //whole logic for session creation but from raceService
        io.emit("state:update", payload);
    });

    socket.on("race:end-session", (payload) => {
        console.log("race:end-session", payload);
         //whole logic for session creation but from raceService
        io.emit("state:update", payload);
    });
};