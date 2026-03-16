import { state } from "../raceService/raceState.js";


export const emitStateUpdate = (io) => {
  io.emit("state:update", state);
};

export const emitTimerUpdate = (io) => {
  io.emit("timer:update", state.timer);
};