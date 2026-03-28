const view = document.body.dataset.view;
const fullscreenToggle = document.querySelector("#fullscreen-btn");
const flagText = document.getElementById("leaderboard-flag");
const flagColor = document.getElementById("flag-color");
const timer = document.getElementById("leaderboard-timer");
const rows = document.getElementById("leaderboard-rows");
const emptyState = document.getElementById("leaderboard-empty-state");
const sessionName = document.getElementById("leaderboard-session-name");


const socket = io({
  auth: {
    publicView: view,
  },
});


socket.on("connect", () => {
  console.log("leaderboard connected");
});

socket.on("leaderboard:state", (state) => {
  let raceMode = state.raceMode;
  renderFlag(raceMode);
  console.log(state);
  let currentTimer = state.timer;
  if (currentTimer.remainingTime) {
    timer.textContent = formatTime(currentTimer.remainingTime);
  } else if (currentTimer.isRunning) {
    timer.textContent = formatTime(currentTimer.endsAt - Date.now());
  } else {
    timer.textContent = "00:00";
  }

  const sessionToRender = state.currentSession ?? state.lastEndedSession;

  if (!sessionToRender) {
    if (sessionName) {
      sessionName.textContent = "Waiting for session";
    }
    rows.replaceChildren();
    emptyState?.classList.remove("hidden");
    return;
  }

  if (sessionName) {
    sessionName.textContent = sessionToRender.name || "Unnamed session";
  }

  emptyState?.classList.add("hidden");
  rows.replaceChildren();

  sessionToRender.drivers.forEach((driver) => {
    const row = createRow(driver.name, driver.carNumber, driver.lapCount, driver.bestLapTime);
    rows.appendChild(row);
  });

});


function renderFlag(flagKey) {
  const resolvedFlagKey = ["safe", "hazard", "danger", "finish"].includes(flagKey)
    ? flagKey
    : "safe";

  flagText.textContent = resolvedFlagKey;
  flagColor.dataset.flag = resolvedFlagKey;
}


async function toggleFullscreen() {
  if (document.fullscreenElement === document.documentElement) {
    await document.exitFullscreen();
    return;
  }

  await document.documentElement.requestFullscreen();
}


if (fullscreenToggle) {
  fullscreenToggle.addEventListener("click", async () => {
    try {
      await toggleFullscreen();
    } catch (error) {
      console.error("Unable to toggle fullscreen", error);
    }
  });
}


function formatTime(timeMs) {
  const totalSeconds = Math.max(0, Math.floor(timeMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function formatLapTime(timeMs) {
  if (timeMs == null) {
    return "--:--.---";
  }

  const totalMs = Math.max(0, Math.floor(timeMs));
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const milliseconds = totalMs % 1000;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${milliseconds.toString().padStart(3, "0")}`;
}

function createRow(driver, car, laps, bestLap) {
  const row = document.createElement("div");
  row.classList.add("leaderboard-row");

  const driverCell = document.createElement("span");
  driverCell.classList.add("leaderboard-col-driver");
  driverCell.textContent = driver;
  row.appendChild(driverCell);

  const carCell = document.createElement("span");
  carCell.classList.add("leaderboard-col-car");
  carCell.textContent = car;
  row.appendChild(carCell);

  const lapsCell = document.createElement("span");
  lapsCell.classList.add("leaderboard-col-laps");
  lapsCell.textContent = laps;
  row.appendChild(lapsCell);

  const bestLapCell = document.createElement("span");
  bestLapCell.classList.add("leaderboard-col-best-lap");
  bestLapCell.textContent = formatLapTime(bestLap);
  row.appendChild(bestLapCell);

  return row;
}
