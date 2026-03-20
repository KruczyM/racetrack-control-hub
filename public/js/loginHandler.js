const showLoggedOutState = (message = "") => {
    document.getElementById("login-container").style.display = "flex";
    document.getElementById("display-view").style.display = "none";
    document.getElementById("error-message").textContent = message;
};

const showLoggedInState = () => {
    document.getElementById("login-container").style.display = "none";
    document.getElementById("display-view").style.display = "flex";
    document.getElementById("error-message").textContent = "";
};

const initializeSocket = () => {
    //take role we are dealing with from html with this modern way not with getAttribute
    const clientRole = document.body.dataset.role;

    window.socket = io({ //open socket
        auth: {
            requestedRole: clientRole //role we need in middleware
        },
        forceNew: true,      //forces to open new socket connection
        reconnection: false //don't allow re-connecting
    });

    //Test purpose it can be deleted
    socket.on("connect", () => {
        console.log(`${clientRole} CONNECTED: ${window.socket.id}`);
    });
    //

    socket.on(`${clientRole}:state`, (state) => {
        console.log(state);
    });

}

const logoutSocket = () => {
    window.socket.disconnect();
    window.socket = null;
}

const checkSession = async (role, initFunction) => {
    try {
        const response = await fetch(`/auth/${role}`);

        if (response.ok) {
            showLoggedInState();
            initializeSocket();
            if (typeof initFunction === "function") {
                initFunction();
            }
            return;
        }

        const data = await response.json().catch(() => ({}));
        showLoggedOutState(data.message || "");


    } catch (error) {
        console.log(error);
        showLoggedOutState("Server unavailable.");
    }
};


const loginHandler = async (role, initFunction) => {

    const keyInput = document.getElementById('access-key').value;

    //its good to use try and catch to handle http errors
    try {
        const response = await fetch('/auth/verify-key', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: role, key: keyInput })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            showLoggedOutState(data.message || "Login failed.");
            return;
        }
        await checkSession(role, initFunction);

    } catch (error) {
        console.log(error);
        showLoggedOutState("Server unavailable.");
    }
};

async function logout() {

    logoutSocket();

    if (pageRole === 'front-desk') {
        window.localStorage.removeItem('frontDeskSelectedSessionId');
        window.localStorage.removeItem('frontDeskEditingDriverId');
    }

    try {
        const response = await fetch('/auth/logout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: pageRole })
        });
        if (response.ok) {
            showLoggedOutState();
        }
    } catch (error) {
        showLoggedOutState("Server unavailable.");
    }
}

const pageRole = document.body.dataset.role;

const roleInitializers = {
    "front-desk": () => frontDeskClient.init(),
    "race-control": () => raceControlClient.init(),
    "lap-line-tracker": () => lapLineTrackerClient.init()
};

const pageInitializer = roleInitializers[pageRole];


if (pageRole) {
    checkSession(pageRole, pageInitializer);
}
