const socket = io();

socket.on("connect", () => {
    console.log("race flags connected");
});

socket.on("state:update", (state) => {
    console.log(state);
    // render flag screen
});