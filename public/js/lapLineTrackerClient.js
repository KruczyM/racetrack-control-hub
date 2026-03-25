const lapLineTrackerClient = {
    currentSession: null,
    isDomBound: false,
    activeSocket: null,

    init() {
        this.bindDomListeners();
        this.bindSocketListeners(window.socket);
    },

    bindDomListeners() {
        if (this.isDomBound) {
            return;
        }

        // One delegated listener is enough for the whole grid. ?.addEventListener only adds the event listener if element is found, otherwise it ignores it.
        document.getElementById("car-grid")?.addEventListener("click", (event) => {
            const button = event.target.closest(".car-button");
            if (!button || button.disabled || !this.currentSession?.id) {
                return;
            }

            window.socket?.emit("lap:crossing", {
                sessionId: this.currentSession.id,
                carNumber: Number(button.dataset.carNumber),
                driverId: button.dataset.driverId || null,
            });

            this.highlightActiveButton(button);
        });

        this.isDomBound = true;
    },

    bindSocketListeners(socket) {
        if (!socket) {
            return;
        }

        if (this.activeSocket && this.activeSocket !== socket) {
            this.activeSocket.off("lap-line-tracker:state", this.handleTrackerState);
            this.activeSocket.off("disconnect", this.handleDisconnect);
        }

        // Re-bind cleanly if init runs again.
        socket.off("lap-line-tracker:state", this.handleTrackerState);
        socket.on("lap-line-tracker:state", this.handleTrackerState);

        socket.off("disconnect", this.handleDisconnect);
        socket.on("disconnect", this.handleDisconnect);

        this.activeSocket = socket;
    },

    handleTrackerState: (state) => {
        lapLineTrackerClient.currentSession = state?.currentSession ?? null;
        lapLineTrackerClient.render(state);
    },

    handleDisconnect: () => {
        lapLineTrackerClient.render({
            currentSession: lapLineTrackerClient.currentSession,
            showSessionEnded: false,
        });

        const displayView = document.getElementById("display-view");
        const statusBadge = document.getElementById("session-status-badge");

        if (displayView) {
            displayView.dataset.sessionState = "disabled";
        }

        if (statusBadge) {
            statusBadge.textContent = "Disconnected";
        }
    },

    render(state) {
        const displayView = document.getElementById("display-view");
        const statusBadge = document.getElementById("session-status-badge");
        const trackerMessage = document.getElementById("tracker-message");
        const drivers = Array.isArray(state?.currentSession?.drivers) ? state.currentSession.drivers : [];

        let sessionState = "disabled";
        let statusText = "Waiting for session";
        let messageText = "";

        if (state?.showSessionEnded) {
            sessionState = "ended";
            statusText = "Session ended";
            messageText = "Race session ended.";
        } else if (state?.currentSession?.phase === "running" || state?.currentSession?.phase === "finish") {
            sessionState = "active";
            statusText = state.currentSession.phase === "finish"
                ? "Finish mode"
                : state.currentSession.name ? `${state.currentSession.name} live` : "Session live";
        } else if (state?.currentSession) {
            statusText = state.currentSession.name || "Session ready";
        }

        if (displayView) {
            displayView.dataset.sessionState = sessionState;
        }

        if (statusBadge) {
            statusBadge.textContent = statusText;
        }

        if (trackerMessage) {
            trackerMessage.hidden = !messageText;
            trackerMessage.textContent = messageText;
        }

        this.renderCarButtons(drivers, sessionState);
    },

    renderCarButtons(drivers, sessionState) {
        const grid = document.getElementById("car-grid");
        if (!grid) {
            return;
        }

        const fragment = document.createDocumentFragment();
        const sortedDrivers = drivers
            .filter((driver) => Number.isInteger(driver.carNumber))
            .sort((a, b) => a.carNumber - b.carNumber);

        sortedDrivers.forEach((driver) => {
            const button = document.createElement("button");
            const canCross = sessionState === "active";

            button.className = "car-button";
            button.type = "button";
            button.disabled = !canCross;
            button.dataset.carNumber = String(driver.carNumber);
            button.dataset.driverId = driver.id ?? "";

            button.appendChild(this.createTextSpan("car-number", String(driver.carNumber)));

            fragment.appendChild(button);
        });

        grid.replaceChildren(fragment);
    },

    createTextSpan(className, text) {
        const element = document.createElement("span");
        element.className = className;
        element.textContent = text;
        return element;
    },

    highlightActiveButton(button) {
        if (!button) {
            return;
        }

        // Brief feedback for the observer after a tap.
        button.classList.add("is-active");
        window.setTimeout(() => {
            button.classList.remove("is-active");
        }, 250);
    },
};
