# QR Code Based Smart Vehicle Parking Management System

## Step 1: Install
Node.js 20.6 or newer, MySQL Server 8, VS Code. Check with `node -v` and `mysql --version`.

## Step 2: Configure
Open this folder in VS Code. Copy `.env.example` to `.env`. Set DB_PASSWORD, SECRET and new staff/admin passwords.

## Step 3: Install packages and create the database
    npm install
    npm run setup

## Step 4: Run
    npm start
Open http://localhost:3000

## Step 5: Demo (use two browsers, or one normal and one private window)
1. Driver: register, log in, choose a slot, book. A QR code appears and the slot turns amber (Reserved).
2. Staff (staff@park.com): choose Entry gate, scan the QR (or type the code under it). The slot turns red.
3. Choose Exit gate and scan again. The fee is recorded and the slot turns green. Press "Mark paid".
4. Admin (admin@park.com): view history and users, add slots.
Passwords for staff and admin are the ones in `.env` at the time of setup.

## Folder structure
| Folder or file | Technology | What it does |
|---|---|---|
| frontend/html | HTML | Login, driver, staff and admin screen |
| frontend/css | CSS | Dark theme and slot colours |
| frontend/js | JavaScript | Calls the APIs, scans QR, refreshes every 3 seconds |
| backend/server.js | Node.js + Express | Starts the server and connects the routes |
| backend/routes | Express | authRoutes, bookingRoutes, gateRoutes, adminRoutes |
| backend/middleware | Node.js | Checks login token and role |
| backend/utils | Node.js | Shared query, expiry and errors |
| backend/config | MySQL | Database connection and transactions |
| database | MySQL | schema.sql (5 tables) and setup.js |

## Data flow
Browser -> Express route -> login check -> MySQL -> JSON reply -> screen updates.
A booking creates a random code shown as a QR. The staff scan sends it to /api/scan, which records entry or exit and the fee.

## Errors
| Message | Fix |
|---|---|
| Could not read package.json | cd into the QR-Smart-Parking folder |
| Wrong DB_USER or DB_PASSWORD | Fix .env. Put quotes around a password containing # |
| MySQL is not running | Start MySQL in services.msc |
| Run: npm run setup | Run it, then npm start |
| EADDRINUSE | Stop the old server with Ctrl+C, or change PORT |
