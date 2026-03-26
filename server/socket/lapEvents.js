import { recordLapCrossing } from "../raceService/lapService.js";
import { emitLapTrackerState, emitLeaderboardState } from "./serverEvents.js";

export const registerLapEvents = (io, socket) => {

    socket.on("lap:crossing", (payload) => {
        console.log("lap:crossing", payload);
        const result = recordLapCrossing(payload);
        if (!result.success) {
            return;
        }

        emitLapTrackerState(io.to("lap-line-tracker"));
        emitLeaderboardState(io.to("leaderboard"));
    });
};