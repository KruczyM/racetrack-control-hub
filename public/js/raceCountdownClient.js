const view = document.body.dataset.view;

const socket = io({
  auth: {
    publicView: view,
  },
});

socket.on("connect", () => {
    console.log("race countdown connected");
});

socket.on("race-countdown:state", (state) => {
    console.log(state);
    // render countdown screen
});