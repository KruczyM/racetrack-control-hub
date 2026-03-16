const socket = io();

socket.on("connect", () => {
    console.log("liderboard connected");
});

socket.on("state:update", (state) => {
    console.log(state);
    // render leaderboard screen
});