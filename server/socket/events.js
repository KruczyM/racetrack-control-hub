import { registerSessionEvents } from "./frontDeskEvents.js";
import { registerRaceControlEvents } from "./raceControlEvents.js";
import { registerLapEvents } from "./lapEvents.js";
import { emitFrontDeskState, emitRaceControlState, emitLapTrackerState, emitLeaderboardState, emitNextRaceState, emitRaceCountdownState, emitRaceFlagsState } from "./serverEvents.js";
import util from 'node:util';


export const registerSocketEvents = (io) => {
    io.on("connection", (socket) => {
        if (socket.userRole === 'public') {
            console.log(`${socket.publicView} CONNECTED: ${socket.id}`);
        } else {
            console.log(`${socket.userRole} CONNECTED: ${socket.id}`);
        }

        // socket.onAny((event, ...args) => {
        //     compactLog('[SERVER RECEIVED]', event, args);
        // });

        // socket.onAnyOutgoing((event, ...args) => {
        //     compactLog('[SERVER SENT]', event, args);
        // });

        //only whit specific user role opens functionalities.
        if (socket.userRole === 'front-desk') {
            //now we can emit only to this room emitFrontDeskState(io.to("front-desk"));
            socket.join("front-desk");
            registerSessionEvents(io, socket);
            emitFrontDeskState(socket);

        }
        if (socket.userRole === 'race-control') {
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
            if (socket.userRole === 'public') {
                console.log(`${socket.publicView} DISCONNECTED: ${socket.id}`);
            } else {
                console.log(`${socket.userRole} DISCONNECTED: ${socket.id}`);
            }
        });


    });
};


// const compactLog = (label, event, args) => {
//     console.log(
//         `${label} ${event} ${util.inspect(args, {
//             depth: 1,
//             maxArrayLength: 3,
//             breakLength: 120,
//             compact: true,
//         })}`
//     );
// };

const summarizeArg = (arg) => {
    if (!arg || typeof arg !== 'object') {
        return arg;
    }

    if (Array.isArray(arg.upcomingSessions)) {
        return {
            upcomingSessionsCount: arg.upcomingSessions.length,
            upcomingSessionNames: arg.upcomingSessions.map((s) => s.name),
        };
    }

    if (Array.isArray(arg.drivers)) {
        return {
            driversCount: arg.drivers.length,
        };
    }

    return Object.keys(arg);
};

const compactLog = (label, event, args) => {
    console.log(`${label} ${event}`, args.map(summarizeArg));
};