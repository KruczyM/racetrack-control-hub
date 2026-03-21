import { emitFrontDeskState, emitFrontDeskError } from "./serverEvents.js";
import { sessionCreate } from "../raceService/sessionService.js";

export const registerSessionEvents = (socket) => {


    socket.on("session:create", (payload) => {
        console.log("session:create", payload);
        const result = sessionCreate(payload.name);

        if (result.success) {
            emitFrontDeskState(socket);
        } else {
            emitFrontDeskError(socket, { error: result.error });
        }

    });

    socket.on("session:update", (payload) => {
        console.log("session:update", payload);
        //whole logic for session creation but from sessionService
        emitFrontDeskState(socket);
    });

    socket.on("session:remove", (payload) => {
        console.log("session:remove", payload);
        //whole logic for session creation but from sessionService 
        emitFrontDeskState(socket);
    });

    socket.on("session:error", (payload) => {
        console.log("session:error", payload);
        //whole logic for session creation but from sessionService
        emitFrontDeskError(socket, { error: "error"});
    });

    socket.on("driver:add", (payload) => {
        console.log("driver:add", payload);
        //whole logic for session creation but from sessionService
        emitFrontDeskState(socket);
    });

    socket.on("driver:update", (payload) => {
        console.log("driver:update", payload);
        //whole logic for session creation but from sessionService
        emitFrontDeskState(socket);
    });

    socket.on("driver:remove", (payload) => {
        console.log("driver:remove", payload);
        //whole logic for session creation but from sessionService
        emitFrontDeskState(socket);
    });
};