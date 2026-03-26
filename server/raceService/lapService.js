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
    const previousCrossingAt = driver.lastCrossingAt;

    driver.lapCount += 1;
    driver.lastCrossingAt = crossingAt;

    if (!previousCrossingAt) {
        return {
            success: true,
            session: currentSession,
            driver,
            crossingAt,
            isFirstCrossing: true,
        };
    }

    const lastLapTime = crossingAt - previousCrossingAt;
    driver.lastLapTime = lastLapTime;

    if (driver.bestLapTime === null || lastLapTime < driver.bestLapTime) {
        driver.bestLapTime = lastLapTime;
    }

    return {
        success: true,
        session: currentSession,
        driver,
        crossingAt,
        isFirstCrossing: false,
    };
};
