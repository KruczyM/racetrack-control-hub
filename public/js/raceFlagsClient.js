const view = document.body.dataset.view;

const socket = io({
  auth: {
    publicView: view,
  },
});

socket.on("connect", () => {
    console.log("race flags connected");
});

socket.on("race-flags:state", (state) => {
    console.log(state);
});