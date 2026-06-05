# MQTT Control Center & IoT Emulator 📡⚡

A full-stack, monorepo application featuring a built-in **MQTT Broker**, a secure **User Account Management System**, a modern **Glassmorphic Web Dashboard**, and an **interactive visual terminal CLI emulator** representing 2 light bulbs. 

Built entirely in TypeScript (backend + frontend) and Python (terminal GUI).

---

## 1. System Architecture Overview

```mermaid
graph TD
    subgraph "Clients"
        UI["Web Dashboard (Vite + TypeScript)"]
        CLI["Python Terminal GUI Emulator"]
        ESP["ESP32 / Arduino Hardware"]
        FLUTTER["Flutter Mobile App"]
    end

    subgraph "Backend Server (Node.js)"
        API["Express API Server (Port 3000)"]
        DB["JSON Database (users.json)"]
        AEDES["Aedes MQTT Broker (TCP 1883 / WS 8080)"]
    end

    UI -- "HTTP REST (API)" --> API
    API -- "CRUD Operations" --> DB
    
    CLI -- "MQTT (Auth via Secret Code)" --> AEDES
    ESP -- "MQTT (Auth via Secret Code)" --> AEDES
    FLUTTER -- "MQTT (Auth via Secret Code)" --> AEDES
```

---

## 2. Core System Components

### 🖥️ Express Backend API & DB (`/server`)
* **REST API:** Handles user authentication (register, login, user sessions via JWT).
* **Database:** Utilizes a lightweight, zero-dependency JSON database (`data/users.json`) to store user records, hashed passwords, and credentials.
* **Account Management:** Exposes protected endpoints to list, create, and delete accounts directly from the admin dashboard, as well as regenerate credentials.

### 🔌 Built-in MQTT Broker (`/server/src/broker.ts`)
* Uses **Aedes** to run a local broker.
* Listeners:
  * **TCP Port 1883:** For native hardware/device connections (ESP32, Python emulator).
  * **WebSocket Port 8080:** For browser-based or web clients.
* **Security & Authentication:** Connections are validated against the backend database using the client's **Username** and unique **Secret Code** (used as the MQTT password). 

### ▦ Modern Web Dashboard (`/client`)
A single-page application styled with a premium dark theme, glassmorphism, and responsive CSS grids:
* **Credentials Panel:** Reveals/hides and copies the account's unique MQTT **Secret Code**, with instructions for client configurations.
* **Connected Clients Panel:** Polls the broker status endpoint every 3 seconds to display a real-time table of active MQTT device connections.
* **Account Administration Panel:** Enables administrators to manage accounts (create new clients or delete old accounts) dynamically.

### 💡 Visual Terminal CLI Emulator (`device_emulator.py`)
* A visual console client that draws two light bulbs side-by-side using ANSI color codes.
* Displays a golden glow when **ON** and grey dim when **OFF**.
* Toggles states by publishing to `home/bulbs/+/set` topics and updates its UI upon receiving confirmations from the broker.

---

## 3. Credentials & Security Model

To prevent exposing raw account passwords across your IoT fleet, the system uses a **Secret Code** authorization model:
1. Users register and log into the Web Dashboard using their **Username** and **Password**.
2. Inside the dashboard, each account has an automatically generated **Secret Code** (e.g. `sc_8a2f...`).
3. External MQTT clients (your Python emulator, ESP32, or Flutter app) connect to the broker using:
   * **Username:** The account username.
   * **Password:** The account's unique **Secret Code**.
4. You can regenerate the Secret Code at any time from the dashboard, which immediately disconnects any active clients using the old code.

---

## 4. How to Run Locally

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [Python 3](https://www.python.org/) + `paho-mqtt` library (`pip install paho-mqtt`)

### Setup & Installation
1. Install all root, server, and client dependencies:
   ```bash
   npm run install:all
   ```
2. Start both the backend and frontend dev servers concurrently:
   ```bash
   npm run dev
   ```
3. Open your browser to:
   * **Web UI:** http://localhost:5173
   * **Express API:** http://localhost:3000

### Running the Python Emulator
1. Start the script:
   ```bash
   python device_emulator.py
   ```
2. Enter `localhost` as host, your username, and paste your **Secret Code** as the password.
3. Toggle the lightbulbs using keys `1` and `2`.

---

## 5. How to Run in the Cloud

### One-Click Launch: GitHub Codespaces
This repository is configured with a `.devcontainer` configuration. You can run the entire system in the cloud:
1. Go to your repository page on GitHub.
2. Click the green **`<> Code`** button, select the **Codespaces** tab, and click **Create codespace on main**.
3. In the terminal that loads, start the server:
   ```bash
   npm run dev
   ```
4. Expose the ports (like `1883` and `8080`) to **Public** in the Ports tab to connect your local clients/devices to the cloud broker!

### 24/7 Deployment: Render / Railway
To deploy the backend server publicly so that your ESP32 or mobile app can connect to it 24/7:
1. Create a **Web Service** on Render or Railway and link your repository.
2. Set the configuration options:
   * **Build Command:** `npm run install:all && npm run build`
   * **Start Command:** `npm start`
3. Configure an uptime monitor (like **UptimeRobot**) to ping your server's health URL (`https://your-app.onrender.com/api/auth/me`) every 5 minutes to keep it awake on free tiers.

---

## 6. Client Code Integration Guides
For step-by-step instructions, API endpoint structures, and code boilerplates for:
* **ESP32 Arduino C++ (using `PubSubClient`)**
* **Flutter Mobile App (using `mqtt_client`)**

Please refer to the detailed integration guide in your workspace:
👉 **[integration_guide.md](file:///c:/Users/ivan/mustafa/integration_guide.md)**
