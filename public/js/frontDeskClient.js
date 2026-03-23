class FrontDeskClient {
    sessionList = [];
    currentActiveSessionId = null;
    editingDriverId = null;
    errorAddSession = false;

    // localStorage keys used to restore the selected session and edited driver after refresh
    selectedSessionStorageKey = 'frontDeskSelectedSessionId';
    editingDriverStorageKey = 'frontDeskEditingDriverId';

    init = () => {
        socket.on('front-desk:state', (state) => {
            this.sessionList = Array.isArray(state.upcomingSessions) ? state.upcomingSessions : [];
            this.syncSelectedSession();
            this.syncEditingDriver();
            this.renderSessions();
            this.renderSessionDetails();
        });
        document.getElementById('add-session-btn').addEventListener('click', () => {
            this.clearMessages();
            const sessionName = document.getElementById('session-name-input').value;

            window.socket.emit('session:create', { name: sessionName.trim() }, (result) => {
                if (!result.success) {
                    this.errorAddSession = true;
                    let errorMessage = document.getElementById('add-session-error');
                    errorMessage.innerText = result.error || 'An error occurred';
                    errorMessage.classList.remove('hidden');
                    return;
                }

                let successMessage = document.getElementById('add-session-success');
                successMessage.innerText = result.message || 'Session created successfully';
                successMessage.classList.remove('hidden');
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
                let errorMessage = document.getElementById('sessions-list-error');
                errorMessage.innerText = 'Please select a session first';
                errorMessage.classList.remove('hidden');
                return;
            }
            const sessionId = this.currentActiveSessionId;

            window.socket.emit('driver:add', { sessionId, name: driverName.trim(), carNumber: driverCarNumber }, (result) => {
                if (!result.success) {
                    let errorMessage = document.getElementById('add-driver-error');
                    errorMessage.innerText = result.error || 'An error occurred';
                    errorMessage.classList.remove('hidden');
                    return;
                }
                let successMessage = document.getElementById('add-driver-success');
                successMessage.innerText = result.message || 'Driver added successfully';
                successMessage.classList.remove('hidden');
                driverNameInput.value = '';
                driverCarInput.value = '';
            });

        });

    };

    getStoredSessionId = () => {
        return window.localStorage.getItem(this.selectedSessionStorageKey);
    };

    saveSelectedSession = (sessionId) => {
        if (!sessionId) {
            window.localStorage.removeItem(this.selectedSessionStorageKey);
            return;
        }

        window.localStorage.setItem(this.selectedSessionStorageKey, sessionId);
    };

    getStoredEditingDriverId = () => {
        return window.localStorage.getItem(this.editingDriverStorageKey);
    };

    saveEditingDriver = (driverId) => {
        if (!driverId) {
            window.localStorage.removeItem(this.editingDriverStorageKey);
            return;
        }

        window.localStorage.setItem(this.editingDriverStorageKey, driverId);
    };

    syncSelectedSession = () => {
        // Keep the selected session only if it still exists in the current state.
        // Otherwise restore it from localStorage or clear the selection.
        const sessionIds = new Set(this.sessionList.map((session) => session.id));
        const storedSessionId = this.getStoredSessionId();

        if (this.currentActiveSessionId && sessionIds.has(this.currentActiveSessionId)) {
            this.saveSelectedSession(this.currentActiveSessionId);
            return;
        }

        if (storedSessionId && sessionIds.has(storedSessionId)) {
            this.currentActiveSessionId = storedSessionId;
            return;
        }

        this.currentActiveSessionId = null;
        this.saveSelectedSession(null);
    };

    syncEditingDriver = () => {
        const activeSession = this.getActiveSession();

        // Editing can only be restored for drivers that still belong to the active session.
        // Clear it when there is no active session or the driver list is unavailable.
        if (!activeSession || !Array.isArray(activeSession.drivers)) {
            this.editingDriverId = null;
            this.saveEditingDriver(null);
            return;
        }

        const driverIds = new Set(activeSession.drivers.map((driver) => driver.id));
        const storedEditingDriverId = this.getStoredEditingDriverId();

        if (this.editingDriverId && driverIds.has(this.editingDriverId)) {
            this.saveEditingDriver(this.editingDriverId);
            return;
        }

        if (storedEditingDriverId && driverIds.has(storedEditingDriverId)) {
            this.editingDriverId = storedEditingDriverId;
            return;
        }

        this.editingDriverId = null;
        this.saveEditingDriver(null);
    };

    getActiveSession = () => {
        return this.sessionList.find(
            (session) => session.id === this.currentActiveSessionId
        ) ?? null;
    };

    renderSessions = () => {
        const emptyState = document.getElementById('sessions-empty-state');
        const ulSession = document.getElementById('session-list');
        const isEmpty = this.sessionList.length === 0;

        emptyState.classList.toggle('hidden', !isEmpty);
        ulSession.replaceChildren();

        if (isEmpty) {
            return;
        }

        this.sessionList.forEach((session) => {
            let li = document.createElement('li');
            li.className = 'session-list-item';
            li.id = session.id;
            ulSession.appendChild(li);

            let button = document.createElement('button');
            button.classList.add('session-card');
            button.classList.toggle('session-card--active', session.id === this.currentActiveSessionId);
            button.type = 'button';

            button.addEventListener('click', () => {
                this.clearMessages();
                if (session.id === this.currentActiveSessionId) {
                    return;
                }

                this.currentActiveSessionId = session.id;
                this.saveSelectedSession(session.id);
                this.syncEditingDriver();
                this.renderSessions();
                this.renderSessionDetails();
            });

            li.appendChild(button);

            let spanName = document.createElement('span');
            spanName.className = 'session-card-name';
            spanName.innerText = session.name;
            button.appendChild(spanName);

            let spanAmount = document.createElement('span');
            spanAmount.className = 'session-card-meta';
            spanAmount.innerText = Array.isArray(session.drivers) ? session.drivers.length : 0;
            button.appendChild(spanAmount);

            let buttonRemove = document.createElement('button');
            buttonRemove.className = 'session-remove-btn';
            buttonRemove.type = 'button';
            buttonRemove.innerText = 'Delete';

            buttonRemove.addEventListener('click', () => {
                this.clearMessages();
                socket.timeout(100).emit('session:remove', session.id, (err, result) => {
                    if (err) {
                        let errorMessage = document.getElementById('sessions-list-error');
                        errorMessage.innerText = "Server didn't responded. Please try again.";
                        errorMessage.classList.remove('hidden');
                        return;
                    } else {
                        if (!result.success) {
                            let errorMessage = document.getElementById('sessions-list-error');
                            errorMessage.innerText = result.error || 'An error occurred while removing the session';
                            errorMessage.classList.remove('hidden');
                            return;
                        }

                        let successMessage = document.getElementById('sessions-list-success');
                        successMessage.innerText = result.message || 'Session removed successfully';
                        successMessage.classList.remove('hidden');
                    }


                });
            });

            li.appendChild(buttonRemove);
        });
    };

    renderSessionDetails = () => {
        const emptyDetails = document.getElementById('no-session-selected');
        const detailsContainer = document.getElementById('session-detail-content');
        const detailSessionName = document.getElementById('detail-session-name');
        const detailSessionStatus = document.getElementById('detail-session-status');
        const activeSession = this.getActiveSession();
        const hasActiveSession = activeSession !== null;

        emptyDetails.classList.toggle('hidden', hasActiveSession);
        detailsContainer.classList.toggle('hidden', !hasActiveSession);

        if (!hasActiveSession) {
            detailSessionName.innerText = '-';
            detailSessionStatus.innerText = '-';
            return;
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
        activeSession.drivers.sort((a,b) => a.carNumber - b.carNumber)
        activeSession.drivers.forEach((driver) => {
            if (driver.id === this.editingDriverId) {
                this.createDriverEditRow(driver);
            } else {
                this.createDriverViewRow(driver);
            }
        });


    }

    createDriverViewRow = (driver) => {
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

        let actionsCell = document.createElement('div');
        actionsCell.className = 'driver-cell driver-actions';

        let editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'edit-driver-btn';
        editButton.innerText = 'Edit';
        editButton.addEventListener('click', () => {
            this.clearMessages();
            this.editingDriverId = driver.id;
            this.saveEditingDriver(driver.id);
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
                    let errorMessage = document.getElementById('drivers-section-error');
                    errorMessage.innerText = "Server didn't responded. Please try again.";
                    errorMessage.classList.remove('hidden');
                    return;
                }
                if (!result.success) {
                    let errorMessage = document.getElementById('drivers-section-error');
                    errorMessage.innerText = result.error || 'An error occurred while removing the driver';
                    errorMessage.classList.remove('hidden');
                    return;
                }
                let successMessage = document.getElementById('drivers-section-success');
                successMessage.innerText = result.message || 'Driver removed successfully';
                successMessage.classList.remove('hidden');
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
                    let errorMessage = document.getElementById(`driver-edit-error-${driver.id}`);
                    errorMessage.innerText = "Server didn't responded. Please try again.";
                    errorMessage.classList.remove('hidden');
                    return;
                }
                if (!result.success) {
                    let errorMessage = document.getElementById(`driver-edit-error-${driver.id}`);
                    errorMessage.innerText = result.error || 'An error occurred while updating the driver';
                    errorMessage.classList.remove('hidden');
                    return;
                }
                let successMessage = document.getElementById(`drivers-section-success`);
                successMessage.innerText = result.message || 'Driver updated successfully';
                successMessage.classList.remove('hidden');
                this.editingDriverId = null;
                this.saveEditingDriver(null);
                this.renderSessionDetails();
                return;

            });

        })

        actionsCell.appendChild(saveButton);

        let cancelButton = document.createElement('button');
        cancelButton.type = 'button';
        cancelButton.className = 'cancel-driver-btn';
        cancelButton.innerText = 'Cancel';
        cancelButton.addEventListener('click', () => {
            this.clearMessages();
            this.editingDriverId = null;
            this.saveEditingDriver(null);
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
            const element = document.getElementById(id);

            if (!element) {
                return;
            }

            element.textContent = '';
            element.classList.add('hidden');
        });
        this.editingDriverId = null;
        this.editedDriverId = null;
    };

}

const frontDeskClient = new FrontDeskClient();

document.getElementById('login-btn').addEventListener('click', () => {
    loginHandler('front-desk', () => frontDeskClient.init());
});

document.getElementById('logout-btn').addEventListener('click', () => {
    logout();
});
