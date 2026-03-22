import { emitFrontDeskState } from "./serverEvents.js";
import { sessionCreate, sessionRemove, driverAdd, driverAssignCar, driverRemove, driverUpdate } from "../raceService/sessionService.js";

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

    socket.on("driver:add", (payload, ack) => {
        const resultDriverAdd = driverAdd(payload.sessionId, payload.name);
        if (!resultDriverAdd.success) {
            ack?.({
                success: false,
                source: "driver:add",
                error: resultDriverAdd.error,
            })
            return
        }

        const resultAssignCar = driverAssignCar(payload.sessionId, resultDriverAdd.driver.id, payload.carNumber);

        if (!resultAssignCar.success) {
            ack?.({
                success: false,
                source: "driver:add",
                error: resultAssignCar.error,
            })
            return
        }

        switch (resultAssignCar.option) {
            case "nextFree":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultAssignCar.name}" added with next free car number  ${resultAssignCar.carNumber} `,
                })
                break;

            case "assigned":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultAssignCar.driver.name}" added with assigned car number  ${resultAssignCar.driver.carNumber} `,
                })
                break;
            case "swap":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultAssignCar.driver.name}" added with assigned car number ${resultAssignCar.driver.carNumber} and driver "${resultAssignCar.otherDriver.name}" moved to car number ${resultAssignCar.otherDriver.carNumber}`,
                })
                break;
            case "swapWithNextFree":
                ack?.({
                    success: true,
                    source: "driver:add",
                    message: `Driver "${resultAssignCar.driver.name}" added with assigned car number ${resultAssignCar.driver.carNumber} and driver "${resultAssignCar.otherDriver.name}" moved to car number ${resultAssignCar.nextFreeCarId}`,
                })
                break;

        }
        emitFrontDeskState(io.to("front-desk"));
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

        emitFrontDeskState(socket);
    });
};