const socket = io();

socket.on("connect", () => {
    console.log("race countdown connected");
});

socket.on("state:update", (state) => {
    console.log(state);
    // render countdown screen
});