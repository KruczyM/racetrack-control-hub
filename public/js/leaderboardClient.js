const view = document.body.dataset.view;

const socket = io({
  auth: {
    publicView: view,
  },
});


socket.on("connect", () => {
    console.log("leaderboard connected");
});

socket.on("leaderboard:state", (state) => {
    console.log(state);
    // render leaderboard screen
});