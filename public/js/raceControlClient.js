/*const showStart = (event) => {
    if (event) event.preventDefault();
    document.getElementById("start-session").classList.remove("hidden");
    document.getElementById("race-ongoing").classList.add("hidden");
    document.getElementById("end-session").classList.add("hidden");
    document.getElementById("logout-btn").classList.remove("hidden");
}

const showRace = (event) => {
    if (event) event.preventDefault();
    document.getElementById("start-session").classList.add("hidden");
    document.getElementById("race-ongoing").classList.remove("hidden");
    document.getElementById("end-session").classList.add("hidden");
    document.getElementById("logout-btn").classList.add("hidden")
}

const showEndSession = (event) => {
    if (event) event.preventDefault();
    document.getElementById("start-session").classList.add("hidden");
    document.getElementById("race-ongoing").classList.add("hidden");
    document.getElementById("end-session").classList.remove("hidden");
    document.getElementById("logout-btn").classList.add("hidden")
}*/

const updateUI = (state) => {
    // get elements for variables
    const startSession = document.getElementById("start-session");
    const ongoing = document.getElementById("race-ongoing");
    const endSession = document.getElementById("end-session");
    const logoutBtn = document.getElementById("logout-btn");

    //hide all
    [startSession, ongoing, endSession, logoutBtn].forEach(el =>  el.classList.add("hidden"));

    //show only wanted elements
    if (state === 'PRE') {
        startSession.classList.remove("hidden");
        logoutBtn.classList.remove("hidden");
    } 

    else if (state === 'RACE') {
        ongoing.classList.remove("hidden");
    } 

    else if (state === 'END') {
        endSession.classList.remove("hidden");
    }
}