// Check if environmetal variables exists
const path = require('path');
const { loadEnvFile } = require('node:process');

const pathEnv = path.join(__dirname, '..', '.env')
loadEnvFile(pathEnv);

const requiredKeys = ['FRONT_DESK_KEY', 'RACE_CONTROL_KEY', 'TRACKER_KEY'];
const missingKeys = requiredKeys.filter(key => !process.env[key]);

if (missingKeys.length > 0) {
    console.error("Missing environment variables:");
    missingKeys.forEach(key => console.error(`   - ${key}`));
    console.error("The server cannot start without these keys.");
    process.exit(1);
}

//start express
const express = require("express");
const pagesRouter = require("./routes/pages");
const {verifyAccessKey} = require('./security/accessKeys');


const app = express();
const PORT = 3030;

// Middleware to parse JSON bodies from incoming requests
app.use(express.json());

// serve static files from /public
app.use(express.static(path.join(__dirname, '..', 'public')));

// page routes
app.use("/", pagesRouter);

// get password from client side
app.post('/verify-key', async(req, res) => {
    const userKey = req.body.key;
    const result = await verifyAccessKey(userKey)

    if (result != null) {
        return res.json({url: result});
    }
    res.status(401).json({ message: 'Wrong key, try again' });
})

// start the server
const server = app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`)

})