import { state } from "./raceState.js";
import { emitRaceCountdownState, emitLeaderboardState, emitRaceControlState, emitLapTrackerState, emitNextRaceState, emitRaceFlagsState } from "../socket/serverEvents.js";
import { finishRace } from "./raceService.js";

export function startRaceTimer() {
    const now = Date.now();
    const durationMs = state.config.raceDurationMs

    state.timer = {
        isRunning: true,
        startedAt: now,
        endsAt: now + durationMs,
        remainingTime: null,
        durationMsAtStart: durationMs,
    };

}


let raceTimerInterval = null;

export function startRaceTimerInterval(io) {
    stopRaceTimer();

    emitRaceCountdownState(io.to("race-countdown"));
    emitLeaderboardState(io.to("leaderboard"));

    raceTimerInterval = setInterval(() => {
        const timeLeft = Math.max(0, state.timer.endsAt - Date.now());

        emitRaceCountdownState(io.to("race-countdown"));
        emitLeaderboardState(io.to("leaderboard"));

        if (timeLeft <= 0) {
            stopRaceTimer();
            state.timer.remainingTime = null;

            const result = finishRace();
            if (result.success) {
                emitRaceControlState(io.to("race-control"));
                emitLapTrackerState(io.to("lap-line-tracker"));
                emitNextRaceState(io.to("next-race"));
                emitRaceCountdownState(io.to("race-countdown"));
                emitLeaderboardState(io.to("leaderboard"));
                emitRaceFlagsState(io.to("race-flags"));
            }
        }
    }, 1000);
}

export function stopRaceTimer() {
    if (raceTimerInterval) {
        clearInterval(raceTimerInterval);
        raceTimerInterval = null;
    }
}

export function resumeRaceTimer(io) {
    if (!state.timer.isRunning || !state.currentSession) {
        return;
    }

    const timeLeft = Math.max(0, state.timer.endsAt - Date.now());

    if (timeLeft <= 0) {
        const result = finishRace();

        if (result.success) {
            emitRaceControlState(io.to("race-control"));
            emitLapTrackerState(io.to("lap-line-tracker"));
            emitNextRaceState(io.to("next-race"));
            emitRaceCountdownState(io.to("race-countdown"));
            emitLeaderboardState(io.to("leaderboard"));
            emitRaceFlagsState(io.to("race-flags"));
        }

        return;
    }

    startRaceTimerInterval(io);
}
