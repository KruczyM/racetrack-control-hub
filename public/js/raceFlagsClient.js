const flagSelect = document.querySelector("#flag-select");
const flagDisplay = document.querySelector("#flag-display");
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

// if flag safe - don't display a flag (set hidden to true)
function renderFlag(flagKey) {
  const resolvedFlagKey = ["hazard", "danger", "finish"].includes(flagKey)
    ? flagKey
    : "safe";

  // Safe means no flag should be shown at all.
  flagDisplay.hidden = resolvedFlagKey === "safe";
  flagDisplay.dataset.flag = resolvedFlagKey;
}

flagSelect.addEventListener("change", (event) => {
  renderFlag(event.target.value);
});

renderFlag(flagSelect.value);
