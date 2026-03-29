# Racetrack

A real-time Race Management System (MVP) designed to provide the right information to the right people, exactly when they need it.

---

## Features

7 different views for controlling and seeing race state. 

- **Front-desk:** Secure login required. User can add/remove/edit races. Front desk can add/remove/edit drivers and name their car.

- **Race-Control:** Secure login required.  User is taking control of the race. User can see drivers for next race, start race, control flags and in case needed finish race before timer. Also ending session is race-controlles duty.

- **Lap-Line-Tracker:** Secure login required. A touch-optimized interface for observers to record lap completions in real-time.

- **Leader Board:** A public screen displaying the live race state, current leaders, and the best lap time for each driver.

- **Next Race:** A screen showing upcoming session names, driver lists, and car numbers, including calls to the paddock.

- **Race Countdown:** A dedicated high-visibility timer for the active session.

- **Race Flag:** A visual signaling screen displaying current track conditions (Safe/Hazard/Dangerous/Finish).

---

## Project Stucture

```
data/               -> Persistent storage for race state recovery
public/css          -> Modular styling: main layout and view-specific CSS
public/js           -> Client-side logic and interface controllers
server/raceService  -> Core backend business logic
server/routes       -> Public and secured API/Page routing
server/security     -> Authentication and cookie management
server/socket       -> Real-time communication via WebSockets
server/server.js    -> Application entry point
views               -> HTML templates for each persona
```

---

## Setup 

1. Clone the repository:

```
git clone https://gitea.kood.tech/marttikoivisto/info-screens
```

2. Install dependencies:

```
npm install
```

3. Configurate Environment Variables:

Create a .env file in the root directory. Refer to .env.example for the required keys (Access Keys and Cookie Secrets).

4. Start the server:

- normal mode (10-minute sessions):
```
npm start
```
- developers mode (1-minute sessions):
```
npm run dev
```

[!IMPORTANT]
To test interfaces on external networks, we utilize ngrok. The active link will be shared during the review process.

---

## User Guide

### Accessing the System
When the server is running, open your browser at `localhost:3030` (or use the provided **ngrok** URL). You will see the main navigation page. We recommend opening all **seven views** in separate windows (or devices) to observe the real-time synchronization.

* **Optimization Note:** *Race Control* is designed for mobile use, while the *Lap-Line Tracker* is optimized for tablets.

---

### 1. Preparing the Sessions
* **Initial State:** Before any data is entered, the **Leaderboard** will remain empty as no races have been completed.
* **Registration:** Start by adding sessions and drivers via the **Front Desk**. 
* **Instant Updates:** Notice how the **Race Control** and **Session Status** interfaces update immediately as you add drivers.
* **Batch Testing:** Add at least **two sessions** to see how the "Proceed to Paddock" messaging functions between heats.

### 2. Starting the Race
Open the **Race Control** interface and press the **Start Race** button. Watch how the following updates happen simultaneously across all screens:
* The **Countdown Timer** begins.
* The **Flag Display** activates (defaulting to Green/Safe).
* The **Leaderboard** switches to active race mode.
* The **Lap-Line Tracker** generates tracking buttons for every registered car.

### 3. During the Race
* **Tracking Laps:** Use the **Lap-Line Tracker** to record crossings. Standings and lap times on the **Leaderboard** update the moment a button is pressed.
* **Safety Status:** Toggle race flags (**Safe / Hazard / Danger**) in **Race Control**. The **Flag Display** and **Leaderboard** will change instantly for all viewers.

### 4. Finishing the Race
* **Secure Finish:** To prevent accidental race terminations, clicking **Finish Race** in the Race Control interface will trigger a **confirmation pop-up**.
* **End Results:** Once confirmed, the timer stops and the **Flag Display** updates to the checkered flag. The **Lap-Line Tracker** remains active for any cars still on their final lap.
* **Paddock Transition:** Press **End Session** to send the "Proceed to Paddock" alert to the **Session Status** view. This clears the tracking buttons and prepares the system for the next heat.

### 5. Managing the Event Flow
* As you progress, the **Race Control** interface will automatically display details for the next upcoming session.
* Once the final session is underway, the system will update to show that there are **"No upcoming sessions"** remaining.


---

## Requirements

- Node.js: Version 18.x (LTS) or newer is required for ES Module (import) support.

- NPM: Version 9.x or newer. (comes with node)

- Browser: Modern browser with WebSocket support.
 
---

## Tech Stack

**Backend**
- Node.js (v18+ LTS): Built with native ES Modules ("type": "module") for modern and maintainable JavaScript.
- Express 5.x: Utilizing the latest version of Express for Web application framework for routing and middleware.
- Dotenv: Secure management of environment variables (.env).
- Cookie-parser: Implements Signed Cookies to ensure secure, role-based session managemen

**Frontend**
- HTML5 & CSS3: Semantic structures and responsive layouts using CSS Grid and Flexbox.
- Vanilla JavaScript (ES6+): Clean, framework-less implementation for high performance and deep DOM control.
- Socket.io-client: Real-time event handling to update interfaces instantly without page reloads.

**Real-Time Communication**
- Socket.io 4.x: Bi-directional, low-latency communication between the server and all connected persona dashboards.

**Development & Deployment**
- Ngrok: Secure tunneling for testing mobile/tablet interfaces on external networks.
- Gitea: Version control and collaboration.

---

## Created by

Martti Koivisto, Aleksander Kruk and Jenni Pihkanen as part of kood/Sisu studies, March 2026

## License

This project is licensed under the ISC License.