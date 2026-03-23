import { emitRaceControlState, emitFrontDeskState } from "./serverEvents.js";
import { startNewRace, endSession, finishRace, updateRaceMode } from '../raceService/raceService.js';

export const registerRaceControlEvents = (io, socket) => {

    socket.on("race:start", (payload) => {
        console.log("race:start", payload);
        const result = startNewRace();

        if (result.success) {
            emitRaceControlState(io);
            emitFrontDeskState(io.to("front-desk"));
            console.log(`Race started: ${result.session.name}`);
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });

    socket.on("race:mode-change", (payload) => {
        console.log("race:mode-change", payload);
        const { mode } = payload; // safe, hazard, danger, finish

        if (mode === 'finish') {
            finishRace();
        } else {
            updateRaceMode(mode);
        }
        emitRaceControlState(io);
    });

    socket.on("race:end-session", (payload) => {
        console.log("race:end-session", payload);
        const result = endSession();
        if (result.success) {
            emitRaceControlState(io);
            emitFrontDeskState(io.to("front-desk"));
        } else {
            socket.emit("race:error", { message: result.error });
        }
    });
};