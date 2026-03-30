const view = document.body.dataset.view;

const socket = io({
  auth: {
    publicView: view,
  },
});

const nextRaceClient = {
  init: () => {
    console.log("next race connected");
    setSocketListenerNextRace();
    setupFullscreen();

  }
}

function setSocketListenerNextRace(){
  
    socket.off("race-control:state"); 
    
    socket.on("next-race:state", (data) => {
    console.log("Next race received new data", data);
    if (!data) return;

    if (data.showProceedToPaddock && data.nextSession) {
      updateUINextRace('PADDOCK', data);
    } 
    else if (data.nextSession) {
      updateUINextRace('NEXT', data);
    } 
    else {
      updateUINextRace('EMPTY', data);
    }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    nextRaceClient.init();
});

function updateUINextRace(state, data){

  const elements = {
    paddock: document.getElementById("go-to-paddock"),
    noNext: document.getElementById("no-next-race")
  };

  Object.values(elements).forEach(el => el?.classList.add("hidden"))

  if (state === 'NEXT' ) {
    renderDrivers(data.nextSession);
  }
  else if (state === 'PADDOCK') {
    elements.paddock?.classList.remove("hidden");
    elements.paddock.innerHTML = "Drivers please proceed to the paddock";
    renderDrivers(data.nextSession);
  }
  else if (state === 'EMPTY') {
    elements.noNext?.classList.remove("hidden");
    elements.noNext.innerHTML = "No upcoming races.";
    document.getElementById("next-drivers-list")?.replaceChildren(); 
  }

}

function setupFullscreen() {
    const btn = document.getElementById("fullscreen-btn");
    if (!btn) return;

    btn.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
          btn.classList.add("is-fullscreen"); 
        } else {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
            btn.classList.remove("is-fullscreen");
          }
        }
      } catch (err) {
        console.error("Fullscreen virhe:", err);
      }
    });
}

function renderDrivers(nextRace){
  
  const grid = document.getElementById("next-drivers-list");
  const nameEl = document.getElementById("next-session-name");
  const statusEl = document.getElementById("next-session-status");

    // 1. session details update
  if (nameEl) nameEl.innerText = nextRace.name || "-";
  if (statusEl) statusEl.innerText = nextRace.phase || "-";
  

    // 2. drivers + cars
  grid.innerHTML = nextRace.drivers.map(driver => `
      <div class="compact-driver-item">
          <span class="compact-driver-name">${driver.name}</span>
          <span class="compact-driver-car">${driver.carNumber}</span>
      </div>
  `).join('');

}
