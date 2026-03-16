

const loginHandler = async ( role ) => {

    const keyInput = document.getElementById('access-key').value;

    const response = await fetch('/auth/verify-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: role, key: keyInput })
    });

    const data = await response.json();

    if (response.ok) {
        //If ok then we hide login field and change content to be visible
        document.getElementById('login-container').style.display = 'none';
        const content = document.getElementById('display-view');
        content.style.display = 'block'

        //This is the place where we open socket connection 

    } else {
        alert(data.message);
    }
};

