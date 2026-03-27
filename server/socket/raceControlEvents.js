import { state } from "../raceService/raceState.js";
import { emitRaceControlState, emitFrontDeskState, emitLapTrackerState, emitNextRaceState, emitRaceCountdownState, emitLeaderboardState } from "./serverEvents.js";
import { startNewRace, endSession, finishRace, updateRaceMode } from '../raceService/raceService.js';
import { startRaceTimerInterval } from '../raceService/raceCountdownService.js';

export const registerRaceControlEvents = (io, socket) => {

    socket.on("race:start", () => {
        const result = startNewRace();

        if (result.success) {
            startRaceTimerInterval(io);
            emitRaceControlState(io);
            emitFrontDeskState(io.to("front-desk"));
            emitLapTrackerState(io.to("lap-line-tracker"));
            emitNextRaceState(io.to("next-race"));
            emitLeaderboardState(io.to("leaderboard"));
            io.to("race-flags").emit("race-flags:state", { raceMode: state.raceControl.raceMode });
            io.emit("race:started", { session: result.session });
             emitRaceCountdownState(io.to("race-countdown"));
            console.log(`Race started: ${result.session.name}`);
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });

    socket.on("race:mode-change", (payload) => {
        const { mode } = payload; // safe, hazard, danger, finish
        let result;

        if (mode === 'finish') {
            result = finishRace();
            
        } else {
            result = updateRaceMode(mode);
        }

        if (result.success) {
        emitRaceControlState(io);
        emitLapTrackerState(io.to("lap-line-tracker"));
        emitNextRaceState(io.to("next-race"));
         emitRaceCountdownState(io.to("race-countdown"));
         emitLeaderboardState(io.to("leaderboard"));
        io.to("race-flags").emit("race-flags:state", { raceMode: mode });
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });

    socket.on("race:end-session", () => {
        const result = endSession();
        if (result.success) {
            emitRaceControlState(io);
            emitFrontDeskState(io.to("front-desk"));
            emitLapTrackerState(io.to("lap-line-tracker"));
            emitNextRaceState(io.to("next-race"));
            emitRaceCountdownState(io.to("race-countdown"));
            emitLeaderboardState(io.to("leaderboard"));
            io.to("race-flags").emit("race-flags:state", { raceMode: state.raceControl.raceMode });
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });
};