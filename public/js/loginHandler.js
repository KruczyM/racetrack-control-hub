const showLoggedOutState = (message = "") => {
    document.getElementById("login-container").style.display = "block";
    document.getElementById("display-view").style.display = "none";
    document.getElementById("error-message").textContent = message;
};

const showLoggedInState = () => {
    document.getElementById("login-container").style.display = "none";
    document.getElementById("display-view").style.display = "block";
    document.getElementById("error-message").textContent = "";
};


const checkSession = async (role) => {
    try {
        const response = await fetch(`/auth/${role}`);

        if (response.ok) {
            showLoggedInState();
            return;
        }

        const data = await response.json().catch(() => ({}));
        showLoggedOutState(data.message || "");
    } catch (error) {
        showLoggedOutState("Server unavailable.");
    }
};



const loginHandler = async (role) => {

    const keyInput = document.getElementById('access-key').value;

    //its good to use try and catch to handle http errors
    try {
        const response = await fetch('/auth/verify-key', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: role, key: keyInput })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            showLoggedOutState(data.message || "Login failed.");
            return;
        }
            await checkSession(role);

    } catch (error) {
        showLoggedOutState("Server unavailable.");
    }
};

async function logout() {
    try{
        const response = await fetch('/auth/logout', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ role: pageRole })
            });
        if (response.ok) {
            showLoggedOutState();
        }
    } catch (error) {
        showLoggedOutState("Server unavailable.");
    }
}

const pageRole = document.body.dataset.role;

if (pageRole) {
    checkSession(pageRole);
}
