import { emitFrontDeskState } from "./serverEvents.js";
import { sessionCreate, sessionRemove } from "../raceService/sessionService.js";

export const registerSessionEvents = (io, socket) => {


    socket.on("session:create", (payload, ack) => {

        const result = sessionCreate(payload.name);

        if (!result.success) {
            ack?.({
                success: false,
                source: "session:create",
                error: result.error,
            })

            return
        }

        ack?.({
            success: true,
            source: "session:create",
            message: `Session "${result.session.name}" created`,
            sessionId: result.session.id,
        });

        emitFrontDeskState(io.to("front-desk"));

    });

    socket.on("session:update", (payload) => {
        console.log("session:update", payload);
        //whole logic for session creation but from sessionService
        emitFrontDeskState(socket);
    });

    socket.on("session:remove", (payload, ack) => {
        const result = sessionRemove(payload);

        if (!result.success) {
            ack?.({
                success: false,
                source: "session:remove",
                error: result.error,
            })

            return
        }

        ack?.({
            success: true,
            source: "session:remove",
            message: `Session "${result.name}" removed`,
            sessionId: result.id,
        });
        
        emitFrontDeskState(io.to("front-desk"));
    });

    socket.on("session:error", (payload) => {
        console.log("session:error", payload);
        //whole logic for session creation but from sessionService
        emitFrontDeskError(socket, { error: "error" });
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