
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