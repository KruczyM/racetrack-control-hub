import { state, session, driver } from "../raceService/raceState.js";
import { emitStateUpdate } from "./serverEvents.js";


export const registerSessionEvents = (io, socket) => {

    //TEST EVENT REMOVE LATER
    socket.on("test:auth",() => {
        console.log(`Access ok. Role ${socket.userRole}, ID ${socket.id}`);
        socket.emit("test:success", {message: `welcome ${socket.userRole}`});
    })

    socket.on("session:create", (payload) => {
        console.log("session:create", payload);
        //whole logic for session creation but from sessionService
        io.emit("state:update");
    });

    socket.on("session:update", (payload) => {
        console.log("session:update", payload);
        //whole logic for session creation but from sessionService
        io.emit("state:update");
    });

    socket.on("session:remove", (payload) => {
        console.log("session:remove", payload);
        //whole logic for session creation but from sessionService 
        io.emit("state:update");
    });

    socket.on("session:error", (payload) => {
        console.log("session:error", payload);
        //whole logic for session creation but from sessionService
        socket.emit("state:update", { error: "" });
    });

    socket.on("driver:add", (payload) => {
        console.log("driver:add", payload);
        //whole logic for session creation but from sessionService
        io.emit("state:update");
    });

    socket.on("driver:update", (payload) => {
        console.log("driver:update", payload);
        //whole logic for session creation but from sessionService
        io.emit("state:update");
    });

    socket.on("driver:remove", (payload) => {
        console.log("driver:remove", payload);
        //whole logic for session creation but from sessionService
        io.emit("state:update");
    });
};