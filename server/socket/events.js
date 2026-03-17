import { registerSessionEvents } from "./frontDeskEvents.js";
import { registerRaceControlEvents } from "./raceControlEvents.js";
import { registerLapEvents } from "./lapEvents.js";



export const registerSocketEvents = (io) => {
    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        //only whit specific user role opens functionalities.
        if (socket.userRole === 'front-desk') registerSessionEvents(io, socket);
        if (socket.userRole === 'race-control') registerRaceControlEvents(io, socket);
        if (socket.userRole === 'lap-line-tracker') registerLapEvents(io, socket);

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