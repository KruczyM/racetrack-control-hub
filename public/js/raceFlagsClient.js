const flagSelect = document.querySelector("#flag-select");
const flagDisplay = document.querySelector("#flag-display");
const fullscreenToggle = document.querySelector("#fullscreen-toggle");
const view = document.body.dataset.view;

// let's keep the socket connection for testing purposes but not connect it to the flags yet
const socket = io({
  auth: {
    publicView: view,
  },
});

socket.on("connect", () => {
    console.log("race flags connected");
});

// connect the socket.io race-flag to the dropdown menu -> default option
socket.on("race-flags:state", (state) => {
    console.log(state);
    let value = state.raceMode;
    flagSelect.value = value;
    renderFlag(value);
});

function renderFlag(flagKey) {
  const resolvedFlagKey = ["safe", "hazard", "danger", "finish"].includes(flagKey)
    ? flagKey
    : "safe";

  // Keep the display visible and let CSS draw the active flag color.
  flagDisplay.hidden = false;
  flagDisplay.dataset.flag = resolvedFlagKey;
}

async function toggleFullscreen() {
  if (document.fullscreenElement === document.documentElement) {
    await document.exitFullscreen();
    return;
  }

  await document.documentElement.requestFullscreen();
}

flagSelect.addEventListener("change", (event) => {
  renderFlag(event.target.value);
});

if (fullscreenToggle) {
    fullscreenToggle.addEventListener("click", async () => {
      try {
        await toggleFullscreen();
      } catch (error) {
        console.error("Unable to toggle fullscreen", error);
      }
    });
}

renderFlag(flagSelect.value);
