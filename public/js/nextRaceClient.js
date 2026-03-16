const socket = io();

socket.on("connect", () => {
    console.log("next race connected");
});

socket.on("state:update", (state) => {
    console.log(state);
    // next race screen
});