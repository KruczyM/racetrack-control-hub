// create/delete races, add drivers, assign cars, front-desk
import { state } from "./raceState.js";

export function sessionCreate(sessionName) {

    if (sessionName.trim() === "") {
        return { success: false, error: "Session name can't be empty" };
    }
    if (typeof sessionName !== "string") {
        return { success: false, error: "Session name must be a string" };
    }
    if (sessionName.length > 20) {
        return { success: false, error: "Session name can't be longer than 20 characters" };
    }

    const newSession = {
        id: Date.now().toString(),
        name: sessionName,
        phase: "upcoming",
        drivers: [],
    };

    state.upcomingSessions.push(newSession);
    return { success: true, sessionList: state.upcomingSessions, session: newSession };
}

export function sessionRemove(sessionId) {
    const sessionIndex = state.upcomingSessions.findIndex(s => s.id === sessionId);
    const sessionName = state.upcomingSessions[sessionIndex]?.name;

    if (sessionIndex === -1) {
        return { success: false, error: "Session not found" };
    }

    state.upcomingSessions.splice(sessionIndex, 1);
    return { success: true, name: sessionName, id: sessionId };
};

export function sessionUpdate(sessionId, newName) {
    const session = state.upcomingSessions.find((s) => s.id === sessionId);

    if (!session) {
        return { success: false, error: "Session not found" };
    }

    if (typeof newName !== "string") {
        return { success: false, error: "Session name must be a string" };
    }

    const normalizedName = newName.trim();

    if (normalizedName === "") {
        return { success: false, error: "Session name can't be empty" };
    }

    if (normalizedName === session.name) {
        return { success: false, error: "No changes detected" };
    }

    if (normalizedName.length > 20) {
        return { success: false, error: "Session name can't be longer than 20 characters" };
    }

    const oldName = session.name;
    session.name = normalizedName;

    return {
        success: true,
        sessionId,
        oldName,
        newName: normalizedName,
        session,
    };
}

export function driverAdd(sessionId, driverName, carNumber) {
    const session = state.upcomingSessions.find(s => s.id === sessionId);
    if (!session) {
        return { success: false, error: "Session not found" };
    }

    if (driverName.trim() === "") {
        return { success: false, error: "Driver name can't be empty" };
    }
    if (typeof driverName !== "string") {
        return { success: false, error: "Driver name must be a string" };
    }
    if (driverName.length > 20) {
        return { success: false, error: "Driver name can't be longer than 20 characters" };
    }
    if (driverName.length < 3) {
        return { success: false, error: "Driver name must be at least 3 characters long" };
    }
    if (session.drivers.some(d => d.name.toLowerCase() === driverName.toLowerCase())) {
        return { success: false, error: "Driver name must be unique within the session" };
    }
    if (session.drivers.length >= 8) {
        return { success: false, error: "Session can't have more than 8 drivers" };
    }

    const newDriver = {
        id: Date.now().toString(),
        name: driverName,
        carNumber: null,
        lapCount: 0,
        lastLapTime: null,
        bestLapTime: null,
        lastCrossingAt: null,
    };

    let nextFreeCarId = null;
    for (const number of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const taken = session.drivers.some(driver => driver.carNumber === number);

        if (!taken) {
            nextFreeCarId = number;
            break;
        }
    }

    const requestedCarNumber = Number.isInteger(carNumber) ? carNumber : null;

    if (!requestedCarNumber) {
        if (nextFreeCarId === null) {
            return { success: false, error: 'No free car numbers available' };
        }

        newDriver.carNumber = nextFreeCarId;
        session.drivers.push(newDriver);
        return { success: true, session: session, driver: newDriver, carNumber: nextFreeCarId, option: "nextFree" };
    }

    if (requestedCarNumber < 1 || requestedCarNumber > 8) {
        return { success: false, error: "Car ID must be between 1 and 8" };
    }

    const otherDriver = session.drivers.find(d => d.carNumber === requestedCarNumber);

    if (!otherDriver) {
        newDriver.carNumber = requestedCarNumber;
        session.drivers.push(newDriver);
        return { success: true, session: session, driver: newDriver, option: "assigned" };
    }

    if (nextFreeCarId === null) {
        return { success: false, error: 'No free car numbers available' };
    }

    otherDriver.carNumber = nextFreeCarId;
    newDriver.carNumber = requestedCarNumber;
    session.drivers.push(newDriver);

    return {
        success: true,
        session: session,
        driver: newDriver,
        otherDriver: otherDriver,
        nextFreeCarId: nextFreeCarId,
        option: "swapWithNextFree",
    };

}

export function driverAssignCar(sessionId, driverId, carId) {
    const session = state.upcomingSessions.find(s => s.id === sessionId);
    const sessionIndex = state.upcomingSessions.findIndex(s => s.id === sessionId);
    if (!session) {
        return { success: false, error: "Session not found" };
    }
    const driver = session.drivers.find(d => d.id === driverId);
    const driverIndex = session.drivers.findIndex(d => d.id === driverId);
    if (!driver) {
        return { success: false, error: "Driver not found in session" };
    }


    let nextFreeCarId = null;
    for (const number of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const taken = session.drivers.some(driver => driver.carNumber === number);

        if (!taken) {
            nextFreeCarId = number;
            break;
        }
    }

    if (!carId) {

        if (nextFreeCarId === null) {
            return { success: false, error: 'No free car numbers available' };
        }

        state.upcomingSessions[sessionIndex].drivers[driverIndex].carNumber = nextFreeCarId;
        return { success: true, name: driver.name, carNumber: nextFreeCarId, option: "nextFree" };
    }



    if (carId < 1 || carId > 8) {
        return { success: false, error: "Car ID must be between 1 and 8" };
    }


    if (session.drivers.some(d => d.carNumber === carId)) {
        const otherDriver = session.drivers.find(d => d.carNumber === carId);
        const otherDriverIndex = session.drivers.findIndex(d => d.id === otherDriver.id);


        if (driver.carNumber !== null && otherDriver.carNumber !== null) {
            otherDriver.carNumber = driver.carNumber;

            driver.carNumber = carId;

            state.upcomingSessions[sessionIndex].drivers[otherDriverIndex] = otherDriver;
            state.upcomingSessions[sessionIndex].drivers[driverIndex] = driver;
            return { success: true, driver: driver, otherDriver: otherDriver, option: "swap" };
        }

        otherDriver.carNumber = nextFreeCarId;
        driver.carNumber = carId;
        state.upcomingSessions[sessionIndex].drivers[otherDriverIndex] = otherDriver;
        state.upcomingSessions[sessionIndex].drivers[driverIndex] = driver;
        return { success: true, driver: driver, otherDriver: otherDriver, nextFreeCarId: nextFreeCarId, option: "swapWithNextFree" };

    }

    driver.carNumber = carId;
    state.upcomingSessions[sessionIndex].drivers[driverIndex].carNumber = carId;
    return { success: true, driver: driver, option: "assigned" };
}

export function driverRemove(sessionId, driverId) {
    const session = state.upcomingSessions.find(s => s.id === sessionId);
    if (!session) {
        return { success: false, error: "Session not found" };
    }
    const driverIndex = session.drivers.findIndex(d => d.id === driverId);
    if (driverIndex === -1) {
        return { success: false, error: "Driver not found in session" };
    }
    const driverName = session.drivers[driverIndex].name;
    session.drivers.splice(driverIndex, 1);
    return { success: true, name: driverName, id: driverId };
}

export function driverUpdate(sessionId, driverId, newName, newNumber) {
    newName = String(newName).trim();

    const session = state.upcomingSessions.find(s => s.id === sessionId);
    const sessionIndex = state.upcomingSessions.findIndex(s => s.id === sessionId);
    if (!session) {
        return { success: false, error: "Session not found" };
    }
    const driver = session.drivers.find(d => d.id === driverId);
    const driverIndex = session.drivers.findIndex(d => d.id === driverId);

    if (!driver) {
        return { success: false, error: "Driver not found in session" };
    }

    const rawNewNumber = String(newNumber ?? "").trim();

    if (rawNewNumber === "") {
        newNumber = driver.carNumber;
    } else {
        newNumber = parseInt(rawNewNumber, 10);

        if (Number.isNaN(newNumber)) {
            return { success: false, error: "Car number must be a number" };
        }
    }

    if (newName === driver.name && newNumber === driver.carNumber) {
        return { success: false, error: "No changes detected" };
    }

    if (newName !== driver.name) {
        if (newName.trim() === "") {
            return { success: false, error: "Driver name can't be empty" };
        }
        if (typeof newName !== "string") {
            return { success: false, error: "Driver name must be a string" };
        }
        if (newName.length > 20) {
            return { success: false, error: "Driver name can't be longer than 20 characters" };
        }
        if (newName.length < 3) {
            return { success: false, error: "Driver name must be at least 3 characters long" };
        }
        if (session.drivers.some(d => d.id !== driver.id && d.name.toLowerCase() === newName.toLowerCase())) {
            return { success: false, error: "Driver name must be unique within the session" };
        }
    }

    if (newNumber === driver.carNumber || newNumber === null || newNumber === undefined) {
        state.upcomingSessions[sessionIndex].drivers[driverIndex].name = newName;
        return { success: true, oldName: driver.name, name: newName, carNumber: newNumber, option: "nameOnly" };
    }

    const result = driverAssignCar(sessionId, driverId, newNumber);

    if (result.success) {
        state.upcomingSessions[sessionIndex].drivers[driverIndex].name = newName;
    }

    return result;
}
