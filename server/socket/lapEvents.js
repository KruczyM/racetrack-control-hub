import { state } from "../raceService/raceState.js";
import { emitStateUpdate } from "./serverEvents.js";

export const registerLapEvents = (io, socket) => {

     //TEST EVENT REMOVE LATER
    socket.on("test:auth",() => {
        console.log(`Access ok. Role ${socket.userRole}, ID ${socket.id}`);
        socket.emit("test:success", {message: `welcome ${socket.userRole}`});
    })

    socket.on("lap:crossing", (payload) => {
        console.log("lap:crossing", payload);
        //whole logic for session creation but from lapService
        io.emit("state:update", payload);
    });
};