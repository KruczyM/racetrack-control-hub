const view = document.body.dataset.view;

const socket = io({
  auth: {
    publicView: view,
  },
});

const elements = {
  timer: document.getElementById("timer"),
  stage: document.getElementById("countdown-stage"),
  status: document.getElementById("countdown-status"),
  note: document.getElementById("countdown-note"),
  fullscreen: document.getElementById("fullscreen-btn"),
};

socket.on("connect", () => {
  console.log("race countdown connected");
});

socket.on("race-countdown:state", (state) => {
  console.log("race countdown state", state);
  renderCountdownState(state);
});

document.addEventListener("DOMContentLoaded", () => {
  setupFullscreen();
  renderCountdownState({
    isRunning: false,
    endsAt: null,
    remainingTime: null,
  });
});

function renderCountdownState(state) {
  if (!elements.timer || !elements.stage || !elements.status || !elements.note) {
    return;
  }

  const hasStoredRemainingTime = state.remainingTime !== null && state.remainingTime !== undefined;

  if (state.isRunning && state.endsAt) {
    const timeLeft = Math.max(0, state.endsAt - Date.now());
    elements.timer.innerText = formatTime(timeLeft);
    elements.stage.dataset.state = "running";
    elements.status.innerText = "Race in progress";
    elements.note.innerText = "Live countdown from the active race session.";
    elements.note.classList.add("hidden");
    return;
  }

  if (hasStoredRemainingTime) {
    elements.timer.innerText = formatTime(state.remainingTime);
    elements.stage.dataset.state = "finished";
    elements.status.innerText = "Race finished";
    elements.note.innerText = "Timer stopped when the race moved into finish mode.";
    elements.note.classList.remove("hidden");
    return;
  }

  elements.timer.innerText = "00:00";
  elements.stage.dataset.state = "idle";
  elements.status.innerText = "Waiting for race";
  elements.note.innerText = "Countdown will appear when the next race starts.";
  elements.note.classList.remove("hidden");
}

function formatTime(timeMs) {
  const totalSeconds = Math.max(0, Math.floor(timeMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function setupFullscreen() {
  const button = elements.fullscreen;
  if (!button) {
    return;
  }

  button.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        return;
      }

      if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Unable to toggle fullscreen", error);
    }
  });
}
