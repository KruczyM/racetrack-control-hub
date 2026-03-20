const showStart = (event) => {
    if (event) event.preventDefault();
    document.getElementById("top-bar").classList.remove("hidden");
    document.getElementById("driver-form-section").classList.remove("hidden");
    document.getElementById("details-panel").classList.remove("hidden");
    document.getElementById("race-ongoing").classList.add("hidden");
    document.getElementById("end-session").classList.add("hidden");
    document.getElementById("logout-btn").classList.remove("hidden");
}

const showRace = (event) => {
    if (event) event.preventDefault();
    document.getElementById("top-bar").classList.add("hidden");
    document.getElementById("driver-form-section").classList.add("hidden");
    document.getElementById("details-panel").classList.add("hidden");
    document.getElementById("race-ongoing").classList.remove("hidden");
    document.getElementById("end-session").classList.add("hidden");
}

const showEndSession = (event) => {
    if (event) event.preventDefault();
    document.getElementById("top-bar").classList.remove("hidden");
    document.getElementById("driver-form-section").classList.add("hidden");
    document.getElementById("details-panel").classList.add("hidden");
    document.getElementById("race-ongoing").classList.add("hidden");
    document.getElementById("end-session").classList.remove("hidden");
    document.getElementById("logout-btn").classList.add("hidden")
}