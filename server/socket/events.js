import { registerSessionEvents } from "./frontDeskEvents.js";
import { registerRaceControlEvents } from "./raceControlEvents.js";
import { registerLapEvents } from "./lapEvents.js";



export const registerSocketEvents = (io) => {
    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        //only whit specific user role opens functionalities.
        if (socket.userRole === 'front-desk') {
            //now we can emit only to this room emitFrontDeskState(io.to("front-desk"));
            socket.join("front-desk");
            registerSessionEvents(io, socket);
            emitFrontDeskState(socket);

        } 
        if (socket.userRole === 'race-control'){
            socket.join("race-control");
            registerRaceControlEvents(io, socket);
            emitRaceControlState(socket);
        } 
        if (socket.userRole === 'lap-line-tracker') {
            socket.join("lap-line-tracker");
            registerLapEvents(io, socket);
            emitLapTrackerState(socket);
        }

        if (socket.userRole === "public" && socket.publicView === "leaderboard") {
            socket.join("leaderboard");
            emitLeaderboardState(socket);
        }

        if (socket.userRole === "public" && socket.publicView === "next-race") {
            socket.join("next-race");
            emitNextRaceState(socket);
        }

        if (socket.userRole === "public" && socket.publicView === "race-countdown") {
            socket.join("race-countdown");
            emitRaceCountdownState(socket);
        }

        if (socket.userRole === "public" && socket.publicView === "race-flags") {
            socket.join("race-flags");
            emitRaceFlagsState(socket);
        }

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