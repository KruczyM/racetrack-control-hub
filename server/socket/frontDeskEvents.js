import { emitFrontDeskState, emitRaceControlState, emitNextRaceState } from "./serverEvents.js";
import { sessionCreate, sessionRemove, sessionUpdate, driverAdd, driverRemove, driverUpdate } from "../raceService/sessionService.js";
import { state } from "../raceService/raceState.js";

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
        if (state.upcomingSessions[0].id === result.session.id) {
            emitRaceControlState(io.to("race-control"));
            emitNextRaceState(io.to("next-race"));
        }


    });

    socket.on("session:update", (payload, ack) => {
        const result = sessionUpdate(payload.sessionId, payload.newName);

        if (!result.success) {
            ack?.({
                success: false,
                source: "session:update",
                error: result.error,
            });
            return;
        }

        ack?.({
            success: true,
            source: "session:update",
            message: `Session "${result.oldName}" renamed to "${result.newName}"`,
            sessionId: result.sessionId,
        });

        emitFrontDeskState(io.to("front-desk"));
        if (state.upcomingSessions[0].id === result.sessionId) {
            emitRaceControlState(io.to("race-control"));
            emitNextRaceState(io.to("next-race"));
        }
    });

    socket.on("session:remove", (payload, ack) => {
        const isFirstSession = state.upcomingSessions[0]?.id === payload.sessionId;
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
        if (isFirstSession ) {
            emitRaceControlState(io.to("race-control"));
            emitNextRaceState(io.to("next-race"));
        }
    });

    socket.on("driver:add", (payload, ack) => {
        const resultDriverAdd = driverAdd(payload.sessionId, payload.name, payload.carNumber);
        if (!resultDriverAdd.success) {
            ack?.({
                success: false,
                source: "driver:add",
                error: resultDriverAdd.error,
            })
            return
        }

        switch (resultDriverAdd.option) {
            case "nextFree":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultDriverAdd.driver.name}" added with next free car number ${resultDriverAdd.carNumber}`,
                })
                break;

            case "assigned":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultDriverAdd.driver.name}" added with assigned car number ${resultDriverAdd.driver.carNumber}`,
                })
                break;
            case "swap":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultDriverAdd.driver.name}" added with assigned car number ${resultDriverAdd.driver.carNumber} and driver "${resultDriverAdd.otherDriver.name}" moved to car number ${resultDriverAdd.otherDriver.carNumber}`,
                })
                break;
            case "swapWithNextFree":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultDriverAdd.driver.name}" added with assigned car number ${resultDriverAdd.driver.carNumber} and driver "${resultDriverAdd.otherDriver.name}" moved to car number ${resultDriverAdd.nextFreeCarId}`,
                })
                break;

        }
        emitFrontDeskState(io.to("front-desk"));
        if (state.upcomingSessions[0].id === resultDriverAdd.session.id) {
            emitRaceControlState(io.to("race-control"));
            emitNextRaceState(io.to("next-race"));
        }

    });

    socket.on("driver:update", (payload, ack) => {
        const result = driverUpdate(payload.sessionId, payload.driverId, payload.newName, payload.newCarNumber);
        if (!result.success) {
            ack?.({
                success: false,
                source: "driver:update",
                error: result.error,
            })
            return;
        }
        switch (result.option) {
            case "assigned":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${result.driver.name}" added with assigned car number  ${result.driver.carNumber} `,
                })
                break;
            case "swap":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${result.driver.name}" added with assigned car number ${result.driver.carNumber} and driver "${result.otherDriver.name}" moved to car number ${result.otherDriver.carNumber}`,
                })
                break;
            case "swapWithNextFree":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${result.driver.name}" added with assigned car number ${result.driver.carNumber} and driver "${result.otherDriver.name}" moved to car number ${result.nextFreeCarId}`,
                })
                break;
            case "nameOnly":
                ack?.({
                    success: true,
                    source: "driver:update",
                    message: `Driver "${result.oldName}" updated with new name "${result.name}"`,
                })
                break;
            default:
                break;
        }

        emitFrontDeskState(io.to("front-desk"));
        if (state.upcomingSessions[0].id === payload.sessionId) {
            emitRaceControlState(io.to("race-control"));
            emitNextRaceState(io.to("next-race"));
        }
    });

    socket.on("driver:remove", (payload, ack) => {
        const result = driverRemove(payload.sessionId, payload.driverId);
        if (!result.success) {
            ack?.({
                success: false,
                source: "driver:remove",
                error: result.error,
            })
            return;
        }
        ack?.({
            success: true,
            source: "driver:remove",
            message: `Driver "${result.name}" removed from session`,
        });

        emitFrontDeskState(io.to("front-desk"));
        if (state.upcomingSessions[0].id === payload.sessionId) {
            emitRaceControlState(io.to("race-control"));
            emitNextRaceState(io.to("next-race"));
        }
    });
};
