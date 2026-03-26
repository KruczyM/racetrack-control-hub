import { state } from "../raceService/raceState.js";
import { emitRaceControlState, emitFrontDeskState, emitLapTrackerState, emitNextRaceState } from "./serverEvents.js";
import { startNewRace, endSession, finishRace, updateRaceMode } from '../raceService/raceService.js';

export const registerRaceControlEvents = (io, socket) => {

    socket.on("race:start", (payload) => {
        console.log("race:start", payload);
        const result = startNewRace();

        if (result.success) {
            emitRaceControlState(io);
            emitFrontDeskState(io.to("front-desk"));
            emitLapTrackerState(io.to("lap-line-tracker"));
            emitNextRaceState(io.to("next-race"));
            io.to("race-flags").emit("race-flags:state", { raceMode: state.raceControl.raceMode });
            io.emit("race:started", { session: result.session });
            io.emit("timer:update", state.timer);
            console.log(`Race started: ${result.session.name}`);
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });

    socket.on("race:mode-change", (payload) => {
        console.log("race:mode-change", payload);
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
        io.to("race-flags").emit("race-flags:state", { raceMode: mode });
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });

    socket.on("race:end-session", (payload) => {
        console.log("race:end-session", payload);
        const result = endSession();
        if (result.success) {
            emitRaceControlState(io);
            emitFrontDeskState(io.to("front-desk"));
            emitLapTrackerState(io.to("lap-line-tracker"));
            emitNextRaceState(io.to("next-race"));
            io.to("race-flags").emit("race-flags:state", { raceMode: state.raceControl.raceMode });
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });
};