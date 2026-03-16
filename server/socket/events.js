import { registerSessionEvents } from "./frontDeskEvents.js";
import { registerRaceControlEvents } from "./raceControlEvents.js";
import { registerLapEvents } from "./lapEvents.js";



export const registerSocketEvents = (io) => {
    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        registerSessionEvents(io, socket);
        registerRaceControlEvents(io, socket);
        registerLapEvents(io, socket);


        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.id}`);
        });

        socket.onAny((event, ...args) => {
            console.log(`[SERVER RECEIVED] ${event}`, args);
        });

        socket.onAnyOutgoing((event, ...args) => {
            console.log(`[SERVER SENT] ${event}`, args);
        });
    });
};