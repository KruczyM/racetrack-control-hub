const express = require("express");
const pagesRouter = require("./routes/pages");

const app = express();
const PORT = 3030;

// serve static files from /public
app.use(express.static("public"));

// page routes
app.use("/", pagesRouter);

// start the server
const server = app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`)
})