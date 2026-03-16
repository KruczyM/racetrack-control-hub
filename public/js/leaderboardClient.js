const socket = io();

socket.on("connect", () => {
    console.log("leaderboard connected");
});

socket.on("state:update", (state) => {
    console.log(state);
    // render leaderboard screen
});