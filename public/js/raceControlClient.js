
const updateUI = (state) => {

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
    }
}

const raceControlClient = {
    // loginHandler calls this when it turns on
    init: () => {
        socket.on("race-control:state", (data) => {
            console.log("RaceControlClient received new data", data);

            if (data.currentSession) {
                updateUI('RACE');
            }
            else if (data.nextSession){
                updateUI('PRE');
                renderPreRace(data.nextSession);               
            }
            else{
                updateUI('EMPTY')
            }
        })
      
    }
};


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