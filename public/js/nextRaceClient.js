const view = document.body.dataset.view;

const socket = io({
  auth: {
    publicView: view,
  },
});


socket.on("connect", () => {
    console.log("next race connected");
});

socket.on("state:update", (state) => {
    console.log(state);
    // next race screen
});