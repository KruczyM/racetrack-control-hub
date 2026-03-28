# Racetrack

A real-time Race Management System (MVP) designed to provide the right information to the right people, exactly when they need it.

It helps the staff prepare races, run them, and show live information to drivers and spectators. Instead of using paper, stopwatches, and people shouting updates around the track, everything is handled through a few connected screens.

The idea is simple: each staff role has its own view for its own job, and the public screens update automatically based on what is happening in the race.

---

## Features

7 different views for controlling and seeing race state. 

**Front Desk**
- used to prepare races
- you can create upcoming sessions here
- each new session goes into the queue
- the one at the top is the next one to start
- you can also manage drivers and assign cars

**Race Control**
- used by the safety official
- starts the next race
- changes race mode during the race
- ends the session after all cars are back

**Lap Line Tracker**
- used to record lap crossings
- the observer just taps the correct car number when a car passes the lap line

**LeaderBoard**
- live results screen
- shows the current session name, timer, flag status, laps, and best lap times

**Next Race**
- waiting-area screen for drivers
- shows which session is next, who is in it, and which car each driver should use

**Race Countdown**
- public timer screen
- shows how much time is left in the current race

**Race Flags**
- public safety screen
- shows the current race mode visually: safe, hazard, danger, or finish

**In simple terms**

- **Front Desk** prepares the races
- **Race Control** runs the race
- **Lap Line Tracker** records the crossings
- **LeaderBoard**, **Next Race**, **Race Countdown**, and **Race Flags** are the live information screens for drivers and spectators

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

**How the flow works**

The whole process starts in **Front Desk**.

This is where the receptionist creates race sessions and adds drivers to them. Every new session is added to the list of upcoming sessions. The session at the top of that list is the one that is next in line to start, so this view works like a queue of upcoming races.

Inside each session, the receptionist can add drivers, remove them, edit them, and assign them cars. So before the race even starts, the staff already know who is racing and which car each driver will use.

Then the **Next Race** screen shows the next session that is waiting to race. Drivers can look at that screen and see whether they are up next, and what car they have been assigned.

When everything is ready, the safety official goes to **Race Control** and starts the race. At that point, the first session from the upcoming list becomes the live race.

From there, the system moves into the live race phase:
- the leaderboard starts showing the current race
- the countdown starts running
- the next-race screen moves on to the following session
- the lap-line observer can start recording crossings
- the race-flags screen reflects the current race mode

During the race, the safety official uses **Race Control** to change the race mode if needed. If the track is clear, it stays safe. If something happens, it can switch to hazard or danger. When the race is over, it goes into finish mode so drivers know to return to the pit lane.

At the same time, the lap-line observer uses **Lap Line Tracker**. That screen is very simple on purpose. It shows large car buttons, and every time a car crosses the line, the observer presses the matching number. This updates the laps and lap times live.

Those live results are shown on the **LeaderBoard**. This is the screen for spectators and drivers who want to compare performance. It shows the session name, the race timer, the current flag status, and the driver standings ordered by best lap.

Once the race is finished and all cars are back, the safety official ends the session. After that, the system is ready for the next one, and the whole flow repeats.

---

## User Guide

### Accessing the System
When the server is running, open your browser at `localhost:3000` (or use the provided **ngrok** URL). You will see the main navigation page. We recommend opening all **seven views** in separate windows (or devices) to observe the real-time synchronization.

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