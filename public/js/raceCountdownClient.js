const view = document.body.dataset.view;

const socket = io({
  auth: {
    publicView: view,
  },
});

socket.on("connect", () => {
    console.log("race countdown connected");
});

socket.on("state:update", (state) => {
    console.log(state);
    // render countdown screen
});