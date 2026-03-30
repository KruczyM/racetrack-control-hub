class FrontDeskClient {
    sessionList = [];
    // currentRunnungSession = null;
    currentActiveSessionId = null;
    editingDriverId = null;
    errorAddSession = false;
    shouldScrollToBottom = false;
    uiBound = false;

    // localStorage keys used to restore the selected session and edited driver after refresh
    selectedSessionStorageKey = 'frontDeskSelectedSessionId';
    editingDriverStorageKey = 'frontDeskEditingDriverId';

    init = () => {
        this.bindUi();

        socket.on('front-desk:state', (state) => {
            this.sessionList = Array.isArray(state.upcomingSessions) ? state.upcomingSessions : [];
            // this.currentRunnungSession = state.currentActiveSession;
            this.syncSelectedSession();
            this.syncEditingDriver();
            this.renderSessions();
            this.renderSessionDetails();
            if (this.shouldScrollToBottom) {
                const detailsContainer = document.getElementById('session-detail-content');
                if (detailsContainer) {
                    detailsContainer.scrollTop = detailsContainer.scrollHeight;
                }
                this.shouldScrollToBottom = false;
            }
        });

    };

    bindUi = () => {
        if (this.uiBound) {
            return;
        }

        document.getElementById('add-session-btn').addEventListener('click', () => {
            this.clearMessages();
            const sessionName = document.getElementById('session-name-input').value;

            window.socket.emit('session:create', { name: sessionName.trim() }, (result) => {
                if (!result.success) {
                    this.errorAddSession = true;
                    this.showMessage('add-session-error', result.error || 'An error occurred');
                    return;
                }

                this.showMessage('add-session-success', result.message || 'Session created successfully');
                let sessionNameInput = document.getElementById('session-name-input');
                sessionNameInput.value = '';
            });
        });

        document.getElementById('add-driver-btn').addEventListener('click', () => {
            this.clearMessages();
            const driverNameInput = document.getElementById('driver-name-input');
            const driverCarInput = document.getElementById('driver-car-input');
            const driverName = driverNameInput.value;
            const driverCarNumber = parseInt(driverCarInput.value, 10);

            if (!this.currentActiveSessionId) {
                this.showMessage('sessions-list-error', 'Please select a session first');
                return;
            }

            const sessionId = this.currentActiveSessionId;

            window.socket.emit('driver:add', { sessionId, name: driverName.trim(), carNumber: driverCarNumber }, (result) => {
                if (!result.success) {
                    this.showMessage('add-driver-error', result.error || 'An error occurred');
                    return;
                }

                this.showMessage('add-driver-success', result.message || 'Driver added successfully');
                driverNameInput.value = '';
                driverCarInput.value = '';
                this.shouldScrollToBottom = true;
            });
        });

        this.uiBound = true;
    };

    getStoredValue = (key) => {
        return window.localStorage.getItem(key);
    };

    saveStoredValue = (key, value) => {
        if (!value) {
            window.localStorage.removeItem(key);
            return;
        }

        window.localStorage.setItem(key, value);
    };

    resolveSelectedId = ({ currentId, storedId, validIds }) => {
        if (currentId && validIds.has(currentId)) {
            return currentId;
        }

        if (storedId && validIds.has(storedId)) {
            return storedId;
        }

        return null;
    };

    syncSelectedSession = () => {
        // Keep the selected session only if it still exists in the current state.
        // Otherwise restore it from localStorage or clear the selection.
        const sessionIds = new Set(this.sessionList.map((session) => session.id));
        // if (this.currentRunnungSession) {
        //     sessionIds.add(this.currentRunnungSession.id);
        // }
        this.currentActiveSessionId = this.resolveSelectedId({
            currentId: this.currentActiveSessionId,
            storedId: this.getStoredValue(this.selectedSessionStorageKey),
            validIds: sessionIds,
        });
        this.saveStoredValue(this.selectedSessionStorageKey, this.currentActiveSessionId);
    };

    syncEditingDriver = () => {
        const activeSession = this.getActiveSession();

        // Editing can only be restored for drivers that still belong to the active session.
        // Clear it when there is no active session or the driver list is unavailable.
        if (!activeSession || !Array.isArray(activeSession.drivers)) {
            this.editingDriverId = null;
            this.saveStoredValue(this.editingDriverStorageKey, null);
            return;
        }

        const driverIds = new Set(activeSession.drivers.map((driver) => driver.id));
        this.editingDriverId = this.resolveSelectedId({
            currentId: this.editingDriverId,
            storedId: this.getStoredValue(this.editingDriverStorageKey),
            validIds: driverIds,
        });
        this.saveStoredValue(this.editingDriverStorageKey, this.editingDriverId);
    };

    getActiveSession = () => {
        // if (this.currentRunnungSession?.id === this.currentActiveSessionId && this.currentActiveSessionId !== null) {
        //     return this.currentRunnungSession;
        // }

        return this.sessionList.find(
            (session) => session.id === this.currentActiveSessionId
        ) ?? null;
    };

    selectSession = (sessionId) => {
        this.clearMessages();

        if (sessionId === this.currentActiveSessionId) {
            return;
        }

        this.currentActiveSessionId = sessionId;
        this.saveStoredValue(this.selectedSessionStorageKey, sessionId);
        this.syncEditingDriver();
        this.renderSessions();
        this.renderSessionDetails();
    };

    showMessage = (id, text) => {
        const element = document.getElementById(id);

        if (!element) {
            return;
        }

        element.innerText = text;
        element.classList.remove('hidden');
    };

    hideMessage = (id) => {
        const element = document.getElementById(id);

        if (!element) {
            return;
        }

        element.textContent = '';
        element.classList.add('hidden');
    };

    renderSessionCard = (session, { removable = false } = {}) => {
        const ulSession = document.getElementById('session-list');
        let li = document.createElement('li');
        li.className = 'session-list-item';
        li.id = session.id;
        ulSession.appendChild(li);

        let button = document.createElement('button');
        button.classList.add('session-card');
        button.classList.toggle('session-card--active', session.id === this.currentActiveSessionId);
        button.type = 'button';
        button.addEventListener('click', () => {
            this.selectSession(session.id);
        });
        li.appendChild(button);

        let spanName = document.createElement('span');
        spanName.className = 'session-card-name';
        spanName.innerText = session.name;
        spanName.title = session.name;
        button.title = session.name;
        button.appendChild(spanName);

        let spanAmount = document.createElement('span');
        spanAmount.className = 'session-card-meta';
        spanAmount.innerText = "drivers: " + (Array.isArray(session.drivers) ? session.drivers.length : 0);
        button.appendChild(spanAmount);

        if (!removable) {
            return;
        }

        let buttonEdit = document.createElement('button');
        buttonEdit.className = 'session-edit-btn';
        buttonEdit.type = 'button';
        buttonEdit.innerText = 'Edit';

        buttonEdit.addEventListener('click', () => {
            this.clearMessages();
            this.selectSession(session.id);
            const currentLi = document.getElementById(session.id);
            if (!currentLi) {
                return;
            }

            this.renderSessionNameEditor(currentLi, session);
        });

        let buttonRemove = document.createElement('button');
        buttonRemove.className = 'session-remove-btn';
        buttonRemove.type = 'button';
        buttonRemove.innerText = 'Delete';

        buttonRemove.addEventListener('click', () => {
            this.clearMessages();
            socket.timeout(100).emit('session:remove', session.id, (err, result) => {
                if (err) {
                    this.showMessage('sessions-list-error', "Server didn't responded. Please try again.");
                    return;
                }

                if (!result.success) {
                    this.showMessage('sessions-list-error', result.error || 'An error occurred while removing the session');
                    return;
                }

                this.showMessage('sessions-list-success', result.message || 'Session removed successfully');
            });
        });

        li.appendChild(buttonEdit);
        li.appendChild(buttonRemove);
    };

    renderSessionNameEditor = (li, session) => {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = session.name;
        input.className = 'session-edit-input';

        const saveButton = document.createElement('button');
        saveButton.type = 'button';
        saveButton.className = 'session-save-btn';
        saveButton.innerText = 'Save';

        const cancelButton = document.createElement('button');
        cancelButton.type = 'button';
        cancelButton.className = 'session-cancel-btn';
        cancelButton.innerText = 'Cancel';

        saveButton.addEventListener('click', () => {
            this.clearMessages();
            socket.timeout(100).emit('session:update', {
                sessionId: session.id,
                newName: input.value.trim(),
            }, (error, result) => {
                if (error) {
                    this.showMessage('sessions-list-error', "Server didn't responded. Please try again.");
                    return;
                }

                if (!result.success) {
                    this.showMessage('sessions-list-error', result.error || 'An error occurred while updating the session');
                    return;
                }

                this.showMessage('sessions-list-success', result.message || 'Session updated successfully');
            });
        });

        cancelButton.addEventListener('click', () => {
            this.clearMessages();
            this.renderSessions();
        });

        li.replaceChildren(input, saveButton, cancelButton);
        input.focus();
        input.select();
    };

    renderSessions = () => {
        const emptyState = document.getElementById('sessions-empty-state');
        const ulSession = document.getElementById('session-list');
        const isEmpty = this.sessionList.length === 0 // && this.currentRunnungSession === null;

        emptyState.classList.toggle('hidden', !isEmpty);
        ulSession.replaceChildren();

        if (isEmpty) {
            return;
        }

        // if (this.currentRunnungSession) {
        //     this.renderSessionCard(this.currentRunnungSession);
        // }

        this.sessionList.forEach((session) => {
            this.renderSessionCard(session, { removable: true });
        });
    };

    renderSessionDetails = () => {
        const emptyDetails = document.getElementById('no-session-selected');
        const detailsContainer = document.getElementById('session-detail-content');
        const detailSessionName = document.getElementById('detail-session-name');
        const detailSessionStatus = document.getElementById('detail-session-status');
        const activeSession = this.getActiveSession();
        const hasActiveSession = activeSession !== null;
        const addDriverSection = document.getElementById('driver-entry-section');
        const isReadOnly = activeSession?.phase === 'running';

        emptyDetails.classList.toggle('hidden', hasActiveSession);
        detailsContainer.classList.toggle('hidden', !hasActiveSession);

        if (!hasActiveSession) {
            detailSessionName.innerText = '-';
            detailSessionStatus.innerText = '-';
            return;
        }

        if (addDriverSection) {
            addDriverSection.classList.toggle('hidden', isReadOnly);
        }

        detailSessionName.innerText = activeSession.name;
        detailSessionStatus.innerText = activeSession.phase;

        this.renderDrivers();
    };

    renderDrivers = () => {
        const activeSession = this.getActiveSession();
        const hasActiveSession = activeSession !== null;
        const hasDrivers = hasActiveSession && Array.isArray(activeSession.drivers) && activeSession.drivers.length > 0;
        const emptyDriverState = document.getElementById('drivers-empty-state');
        const driversList = document.getElementById('drivers-list');

        emptyDriverState.classList.toggle('hidden', hasDrivers);
        driversList.replaceChildren();

        if (!hasActiveSession) {
            return;
        }

        activeSession.drivers.sort((a, b) => a.carNumber - b.carNumber);
        activeSession.drivers.forEach((driver) => {
            if (driver.id === this.editingDriverId) {
                this.createDriverEditRow(driver);
            } else {
                this.createDriverViewRow(driver, activeSession.phase);
            }
        });
    };

    createDriverViewRow = (driver, sessionPhase) => {
        const driversList = document.getElementById('drivers-list');
        let row = document.createElement('div');
        row.className = 'driver-row';
        row.dataset.driverId = driver.id;

        driversList.appendChild(row);

        let nameCell = document.createElement('div');
        nameCell.className = 'driver-cell driver-name';
        nameCell.innerText = driver.name;
        row.appendChild(nameCell);

        let carCell = document.createElement('div');
        carCell.className = 'driver-cell driver-car';
        carCell.innerText = driver.carNumber;
        row.appendChild(carCell);

        if (sessionPhase !== 'upcoming') {
            return;
        }

        let actionsCell = document.createElement('div');
        actionsCell.className = 'driver-cell driver-actions';

        let editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'edit-driver-btn';
        editButton.innerText = 'Edit';
        editButton.addEventListener('click', () => {
            this.clearMessages();
            this.editingDriverId = driver.id;
            this.saveStoredValue(this.editingDriverStorageKey, driver.id);
            this.renderSessionDetails();
        });

        actionsCell.appendChild(editButton);

        let removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'remove-driver-btn';
        removeButton.innerText = 'Remove';
        removeButton.addEventListener('click', () => {
            this.clearMessages();
            socket.timeout(100).emit('driver:remove', {
                sessionId: this.currentActiveSessionId,
                driverId: driver.id,
            }, (error, result) => {
                if (error) {
                    this.showMessage('drivers-section-error', "Server didn't responded. Please try again.");
                    return;
                }

                if (!result.success) {
                    this.showMessage('drivers-section-error', result.error || 'An error occurred while removing the driver');
                    return;
                }

                this.showMessage('drivers-section-success', result.message || 'Driver removed successfully');
            });
        });

        actionsCell.appendChild(removeButton);
        row.appendChild(actionsCell);
    };

    createDriverEditRow = (driver) => {
        const driversList = document.getElementById('drivers-list');
        let row = document.createElement('div');
        row.className = 'driver-row driver-row--editing';
        row.dataset.driverId = driver.id;

        driversList.appendChild(row);

        let nameCell = document.createElement('div');
        nameCell.className = 'driver-cell';
        let nameInput = document.createElement('input');
        nameInput.className = 'driver-edit-name';
        nameInput.type = 'text';
        nameInput.value = driver.name;
        nameCell.appendChild(nameInput);
        row.appendChild(nameCell);

        let carCell = document.createElement('div');
        carCell.className = 'driver-cell';
        let carInput = document.createElement('input');
        carInput.className = 'driver-edit-car';
        carInput.type = 'number';
        carInput.value = driver.carNumber;
        carInput.min = 1;
        carInput.max = 8;
        carCell.appendChild(carInput);
        row.appendChild(carCell);

        let actionsCell = document.createElement('div');
        actionsCell.className = 'driver-cell driver-actions';

        let saveButton = document.createElement('button');
        saveButton.type = 'button';
        saveButton.className = 'save-driver-btn';
        saveButton.innerText = 'Save';

        saveButton.addEventListener('click', () => {
            const newName = nameInput.value.trim();
            const newCarNumber = carInput.value;

            socket.timeout(100).emit('driver:update', {
                sessionId: this.currentActiveSessionId,
                driverId: driver.id,
                newName: newName,
                newCarNumber: newCarNumber,
            }, (error, result) => {
                if (error) {
                    this.showMessage(`driver-edit-error-${driver.id}`, "Server didn't responded. Please try again.");
                    return;
                }

                if (!result.success) {
                    this.showMessage(`driver-edit-error-${driver.id}`, result.error || 'An error occurred while updating the driver');
                    return;
                }

                this.showMessage('drivers-section-success', result.message || 'Driver updated successfully');
                this.editingDriverId = null;
                this.saveStoredValue(this.editingDriverStorageKey, null);
                this.renderSessionDetails();
            });
        });

        actionsCell.appendChild(saveButton);

        let cancelButton = document.createElement('button');
        cancelButton.type = 'button';
        cancelButton.className = 'cancel-driver-btn';
        cancelButton.innerText = 'Cancel';
        cancelButton.addEventListener('click', () => {
            this.clearMessages();
            this.editingDriverId = null;
            this.saveStoredValue(this.editingDriverStorageKey, null);
            this.renderSessionDetails();
        });
        actionsCell.appendChild(cancelButton);

        row.appendChild(actionsCell);

        let errorMessage = document.createElement('p');
        errorMessage.id = `driver-edit-error-${driver.id}`;
        errorMessage.className = 'error-message error-message--inline hidden';
        row.appendChild(errorMessage);
    };

    clearMessages = () => {
        const messageIds = [
            'add-session-error',
            'add-session-success',
            'add-driver-error',
            'add-driver-success',
            'drivers-section-error',
            'drivers-section-success',
            'sessions-list-error',
            'sessions-list-success',
        ];

        messageIds.forEach((id) => {
            this.hideMessage(id);
        });

        this.editingDriverId = null;
    };
}

const frontDeskClient = new FrontDeskClient();

document.getElementById('login-btn').addEventListener('click', () => {
    loginHandler('front-desk', () => frontDeskClient.init());
});

document.getElementById('logout-btn').addEventListener('click', () => {
    logout();
});
