//Main controller object for Race Control. 
//Initializes socket listeners, action handlers, and sets the default UI state.
const raceControlClient = {
    init: () => {
        console.log("Race Control Client init");
        setSocketListeners();
        setActionListeners();
        updateUI();
       
    }
};


//Manages event listeners for authentication and persists the session on page reload.
//Connects UI buttons to login/logout handlers and triggers an immediate session check.
document.addEventListener("DOMContentLoaded", () => {
    const role = document.body.dataset.role;

    document.getElementById("login-btn")?.addEventListener("click", () => {
        if (typeof loginHandler === 'function') {
            loginHandler(role, raceControlClient.init);
        }
    });

    document.getElementById("logout-btn")?.addEventListener("click", () => {
        if (typeof logout === 'function') logout();
    });

    if (typeof checkSession === 'function') {
        checkSession(role, raceControlClient.init);
    }
});


//Technical functions

//user interface setup
function updateUI(state, data){

    //Get elements
    const elements = {
        statusBadge: document.getElementById("session-status-badge"),
        startSession: document.getElementById("start-session"),
        ongoing: document.getElementById("race-ongoing"),
        endSession: document.getElementById("end-session"),
        startBtn: document.getElementById("start-race-btn"),
        finishOverlay: document.getElementById("finish-race-overlay"),
        noNext: document.getElementById("no-next-race"),
        errorMsg: document.getElementById("error-message")
    };

    setStatusBadge(state, data)
    
    // Hide all elements in object but statusBadge
   Object.entries(elements).forEach(([key, el]) => {
        if (!el) return; 
        
        if (key !== "statusBadge") {
            el.classList.add("hidden");
        }
    });

    //Show only needed ones = remove hidden
    if (state === 'PRE') {
        elements.startSession?.classList.remove("hidden");
        elements.startBtn?.classList.remove("hidden");
    } 
    else if (state === 'RACE') {
        elements.ongoing?.classList.remove("hidden");
        if (data?.raceMode) {
            updateControlButtons(data.raceMode);
        }
    } 
    else if (state === 'MODAL'){
        elements.ongoing?.classList.remove("hidden"); 
        elements.finishOverlay?.classList.remove("hidden");
    }
    else if (state === 'END') {
        elements.endSession?.classList.remove("hidden");
    }
    else if (state === 'EMPTY') {
        elements.startSession?.classList.remove("hidden");
        
        if (elements.noNext) {
            elements.noNext.classList.remove("hidden");
            elements.noNext.innerHTML = "No upcoming races.";
        }
        
        const nameEl = document.getElementById("detail-session-name");
        if (nameEl) nameEl.innerText = "-";

        const statusEl = document.getElementById("detail-session-status");
        if (statusEl) statusEl.innerText = "-";

        document.getElementById("rc-drivers-list")?.replaceChildren(); 
    }
}

//helper that makes listenerst for socket events
function setSocketListeners(){
    socket.off("race-control:state"); 
    socket.off("race:error");
    
    socket.on("race-control:state", (data) => {
    console.log("RaceControlClient received new data", data);
    if (!data) return;

    if (data.currentSession) {
        if (data.currentSession.phase === "running") {
            updateUI('RACE', data);
        } else if (data.currentSession.phase === "finish") {
            updateUI('END', data);
        }
    } 
    else if (data.nextSession) {
        updateUI('PRE', data);
        renderPreRace(data.nextSession);
    } 
    else {
        updateUI('EMPTY', data);
    }
    });

    socket.on("race:error", (data) => {
        console.error("Server error:", data.message);
        const errorMsg = document.getElementById("error-message");
        if (errorMsg) {
            errorMsg.innerText = data.message;
            errorMsg.classList.remove("hidden");
        }
    });
}

//helper that makes listeners that listens all licks from whole html 
function setActionListeners(){

    document.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-action]");
        if (!btn) return;

        event.preventDefault();
        
        const action = btn.dataset.action; //get button
        const mode = btn.dataset.mode; //get mode if there is one

        if (action === "race:mode-change") {
            socket.emit(action, { mode: mode });
         } // object to payload
        else if (action === "race:mode-modal") {
            if (mode === "finish") {
                updateUI('MODAL');
            } else {
                updateUI('RACE');
            }
        } else {
            socket.emit(action);
        }
    });
}


//helper that adds data into correct places in frontend
function renderPreRace(session) {
    const grid = document.getElementById("rc-drivers-list");
    const nameEl = document.getElementById("detail-session-name");
    const statusEl = document.getElementById("detail-session-status");

    // 1. session details update
    if (nameEl) nameEl.innerText = session.name;
    if (statusEl) statusEl.innerText = session.phase;

    // 2. drivers + cars
    grid.innerHTML = session.drivers.map(driver => `
        <div class="compact-driver-item">
            <span class="compact-driver-name">${driver.name}</span>
            <span class="compact-driver-car">${driver.carNumber}</span>
        </div>
    `).join('');
}

//helper that adds active class to flags
function updateControlButtons(raceMode) {
    const buttons = document.querySelectorAll('.btn-control');
    buttons.forEach(btn => {
        btn.classList.remove('active');
    });

    if (raceMode === 'safe') {
        document.getElementById('safe-btn').classList.add('active');
    } else if (raceMode === 'hazard') {
        document.getElementById('hazard-btn').classList.add('active');
    } else if (raceMode === 'danger' || raceMode === 'finish') {
        document.getElementById('danger-btn').classList.add('active');
    }
}


 //Updates the visual state of the UI, including the top bar status badge and the global theme via data-attributes.
function setStatusBadge(state, data){
    const displayView = document.getElementById("display-view");
    const badge = document.getElementById("session-status-badge");
    if (!displayView || !badge) return;

    let sessionState = "disabled"; 
    if (state === 'RACE' || state === 'MODAL') sessionState = "active";
    else if (state === 'END') sessionState = "ended";
    
    displayView.dataset.sessionState = sessionState;

    let statusText = "Waiting for session";
    badge.classList.remove("status-live", "status-upcoming", "status-finished");

    if (state === 'PRE' && data.nextSession) {
        statusText = `Next session: ${data.nextSession.name}`;
        badge.classList.add("status-upcoming");
    }
    else if (state === 'RACE' || state === 'MODAL') {
        const phase = data?.currentSession?.phase;
        statusText = phase === "finish"
        ? "Finish mode"
        : `Session: ${data?.currentSession?.name} live`;
        badge.classList.add("status-live");
    }
    else if (state === 'END') {
        statusText = `Session ${data.currentSession.name} finished`;
        badge.classList.add("status-finished");
    }
    else if (state === 'EMPTY') {
        statusText = "NO UPCOMING RACES";
        badge.classList.add("status-upcoming");
    }

    badge.textContent = statusText;
}
