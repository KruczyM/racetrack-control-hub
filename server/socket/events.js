import { registerSessionEvents } from "./frontDeskEvents.js";
import { registerRaceControlEvents } from "./raceControlEvents.js";
import { registerLapEvents } from "./lapEvents.js";
import { emitFrontDeskState, emitRaceControlState, emitLapTrackerState, emitLeaderboardState, emitNextRaceState, emitRaceCountdownState, emitRaceFlagsState } from "./serverEvents.js";


export const registerSocketEvents = (io) => {
    io.on("connection", (socket) => {
        if (socket.userRole === 'public') {
            console.log(`${socket.publicView} CONNECTED: ${socket.id}`);
        } else {
            console.log(`${socket.userRole} CONNECTED: ${socket.id}`);
        }

        socket.onAny((event, ...args) => {
            console.log(`[SERVER RECEIVED] ${event}`, args);
        });

        socket.onAnyOutgoing((event, ...args) => {
            console.log(`[SERVER SENT] ${event}`, args);
        });

        //only whit specific user role opens functionalities.
        if (socket.userRole === 'front-desk') {
            //now we can emit only to this room emitFrontDeskState(io.to("front-desk"));
            socket.join("front-desk");
            registerSessionEvents(socket);
            emitFrontDeskState(socket);

        }
        if (socket.userRole === 'race-control') {
            socket.join("race-control");
            registerRaceControlEvents(socket);
            emitRaceControlState(socket);
        }
        if (socket.userRole === 'lap-line-tracker') {
            socket.join("lap-line-tracker");
            registerLapEvents(socket);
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
            if (socket.userRole === 'public') {
                console.log(`${socket.publicView} DISCONNECTED: ${socket.id}`);
            } else {
                console.log(`${socket.userRole} DISCONNECTED: ${socket.id}`);
            }
        });


    });
};