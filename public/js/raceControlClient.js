
const updateUI = (state, data) => {

    //Get elements
    const elements = {
        startSession: document.getElementById("start-session"),
        ongoing: document.getElementById("race-ongoing"),
        endSession: document.getElementById("end-session"),
        logoutBtn: document.getElementById("logout-btn"),
        startBtn: document.getElementById("start-race-btn"),
        noNext: document.getElementById("no-next-race")
    };

    // Hide all elements in object
    Object.values(elements).forEach(el => {
        if (el) el.classList.add("hidden");
    });

    //Show only needed ones = remove hidden
    if (state === 'PRE') {
        if (elements.startSession) elements.startSession.classList.remove("hidden");
        if (elements.logoutBtn) elements.logoutBtn.classList.remove("hidden");
        if (elements.startBtn) elements.startBtn.classList.remove("hidden");
    } 
    else if (state === 'RACE') {
        if (elements.ongoing) elements.ongoing.classList.remove("hidden");
        if (data && data.raceMode) {
            updateControlButtons(data.raceMode);
        }
    } 
    else if (state === 'END') {
        if (elements.endSession) elements.endSession.classList.remove("hidden");
    }
    else if (state === 'EMPTY') {
        if (elements.startSession) elements.startSession.classList.remove("hidden");
        if (elements.noNext) {
            elements.noNext.classList.remove("hidden");
            elements.noNext.innerHTML = "No upcoming races.";
        }

        const sessionName = document.getElementById("detail-session-name");
        if (sessionName) sessionName.innerText = "-";

        const sessionPhase = document.getElementById("detail-session-name");
        if (sessionPhase) sessionPhase.innerText = "-";

        const grid = document.getElementById("rc-drivers-list");
        if (grid) grid.innerHTML = "";

    }
}

const raceControlClient = {
    // loginHandler calls this when it turns on
    init: () => {
        console.log("Race Control Client init");
        
        // first we start socket-listeners
        setSocketListeners();

        // then we start buttons listeners
        setActionListeners();

        // use PRE as default
        updateUI('PRE');
      
    }
};

//helper that makes listenerst for socket events
function setSocketListeners(){
    socket.on("race-control:state", (data) => {
    console.log("RaceControlClient received new data", data);
    if (!data) return;

    if (data.currentSession) {
        if (data.currentSession.phase === "running") {
            updateUI('RACE', data);
        } else if (data.currentSession.phase === "finished") {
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
}

//helper that makes listeners that listens all licks from whole html 
function setActionListeners(){

    document.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-action]");
        if (!btn) return;
        
        const action = btn.dataset.action; //get button
        const mode = btn.dataset.mode; //get mode if there is one

        if (action === "race:mode-change") {
            socket.emit(action, { mode: mode }); // object to payload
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
        <div class="rc-driver-item">
            <span class="rc-driver-name">${driver.name}</span>
            <span class="rc-driver-car">${driver.carNumber}</span>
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