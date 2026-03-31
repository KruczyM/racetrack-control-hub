import { state } from "./raceState.js";

export const recordLapCrossing = (payload) => {
    const currentSession = state.currentSession;

    if (!currentSession) {
        return { success: false, error: "No active session", code: "NO_ACTIVE_SESSION" };
    }

    const carNumber = Number(payload?.carNumber);
    if (!Number.isInteger(carNumber)) {
        return { success: false, error: "Invalid car number", code: "INVALID_CAR_NUMBER" };
    }

    const driver = currentSession.drivers.find((entry) => entry.carNumber === carNumber);
    if (!driver) {
        return { success: false, error: "Car not found in current session", code: "UNKNOWN_CAR" };
    }

    const crossingAt = Date.now();

    if (!driver.lastCrossingAt) {
        driver.lastCrossingAt = crossingAt;

        return {
            success: true,
            session: currentSession,
            driver,
            crossingAt,
            isFirstCrossing: true,
        };
    }

    const isFinishPhase = currentSession.phase === "finish";

    if (isFinishPhase && driver.finishCrossingRecordedAt) {
        return {
            success: false,
            error: "Car already crossed the finish line after race finish",
            code: "FINISH_ALREADY_CROSSED",
        };
    }

    const lapTime = Math.max(0,crossingAt - driver.lastCrossingAt);

    driver.lapCount += 1;
    driver.lastCrossingAt = crossingAt;
    driver.lastLapTime = lapTime;

    if (driver.bestLapTime === null || lapTime < driver.bestLapTime) {
        driver.bestLapTime = lapTime;
    }

    if (isFinishPhase){
        driver.finishCrossingRecordedAt = crossingAt;
    }


    return {
        success: true,
        session: currentSession,
        driver,
        crossingAt,
        isFirstCrossing: false,
    };
};
