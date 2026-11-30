# Hospital Management System

## 1. Project Overview

The **Hospital Management System (HMS)** is a web-based application
developed as an academic DBMS project. It provides an admin-facing
interface to manage essential hospital operations and stores application
data in a relational database.

The system brings patient records, doctor information, appointments and
billing details together in one place.

## 2. Main Features

-   **Dashboard:** View an overview of hospital operations.
-   **Patient Management:** Add, view, update and delete patient
    records.
-   **Doctor Management:** Add, view, update and delete doctor records.
-   **Appointment Management:** Create and manage appointments and their
    statuses.
-   **Billing Management:** Maintain patient billing records and payment
    statuses.
-   **Reports:** View useful information from the stored hospital data.

> The available actions depend on the functionality implemented in the
> current project version.

## 3. Technologies Used

  Layer                   Technology
  ----------------------- ------------------------
  Frontend                HTML, CSS, JavaScript
  Backend                 Node.js, Express.js
  Database                MySQL
  Database connectivity   mysql2
  API communication       HTTP requests and JSON

## 4. Project Structure

The project is organised into frontend and backend folders:

``` text
Hospital-Management-System/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
└── backend/
    ├── package.json
    ├── server.js
    ├── db.js
    └── .env
```

-   `index.html` contains the website structure.
-   `style.css` contains the website styling.
-   `script.js` handles frontend interactions and communicates with the
    backend API.
-   `server.js` runs the Express backend and defines API routes.
-   `db.js` handles the MySQL database connection.
-   `.env` stores local database configuration and other secret
    environment values.

**Important:** The `.env` file must not be uploaded to GitHub. Each
person or hosting service should configure their own environment
variables. The `.env` file should be excluded from version control.

## 5. Database

The project uses a database named `hospital_db`.

The database contains these main tables:

  -----------------------------------------------------------------------
  Table                               Purpose
  ----------------------------------- -----------------------------------
  `patients`                          Stores patient details

  `doctors`                           Stores doctor details

  `appointments`                      Stores appointment details and
                                      links patients with doctors

  `bills`                             Stores billing details and links
                                      bills with patients and
                                      appointments
  -----------------------------------------------------------------------

Primary keys uniquely identify records. Foreign keys establish
relationships between related tables and help maintain referential
integrity.

### Database setup

1.  Install and open MySQL Server and MySQL Workbench.
2.  Create the database if it does not already exist:

``` sql
CREATE DATABASE hospital_db;
USE hospital_db;
```

3.  Run the project's table-creation SQL script in MySQL Workbench.
4.  Insert the required sample records, if provided in the project SQL
    script.
5.  Check that the tables and records have been created successfully.

Use the actual SQL script supplied with the project as the source of
truth for table definitions, constraints and sample data. Do not create
duplicate tables if the database is already set up.

## 6. Prerequisites

For local development, install:

-   Node.js and npm
-   MySQL Server
-   MySQL Workbench (recommended for managing and viewing the database)
-   A code editor such as Visual Studio Code
-   A web browser

## 7. Running the Project Locally

### Step 1: Configure the database

Make sure MySQL Server is running and that the `hospital_db` database
and its tables have been created.

### Step 2: Configure backend environment variables

Open the `backend` folder. Create a file named `.env` there if it does
not exist.

Add your own local database settings, using the variable names expected
by `backend/db.js`. For example, if the backend uses these names:

``` env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=hospital_db
DB_PORT=3306
PORT=3000
```

Replace `your_mysql_password` with your own MySQL password. Confirm the
exact variable names against `db.js`; do not paste real passwords into
this README or commit them to GitHub.

### Step 3: Install backend dependencies

Open a terminal in the `backend` folder and run:

``` bash
npm install
```

On Windows PowerShell, if `npm` is blocked by the execution policy, try:

``` powershell
npm.cmd install
```

### Step 4: Start the backend

From the `backend` folder, run the start command defined in
`package.json`. If the start script is named `start`, use:

``` bash
npm start
```

On Windows PowerShell, you can use:

``` powershell
npm.cmd start
```

Keep this terminal running while using the application. Check the
backend's health or database connection message if the project provides
one.

### Step 5: Open the frontend

Open `frontend/index.html` using a local development server such as the
VS Code Live Server extension.

The frontend API address must point to the running backend. In local
development, the project may use:

``` text
http://localhost:3000/api
```

If the backend uses a different port or API path, use the value
configured in the project code.

## 8. Application Workflow

1.  The administrator opens the frontend in a browser.
2.  The administrator performs an action, such as adding a patient or
    creating an appointment.
3.  The frontend JavaScript sends an HTTP request to the Express
    backend.
4.  The backend processes the request and communicates with MySQL
    through the database connection module.
5.  MySQL stores or retrieves the requested data.
6.  The backend returns a response, and the frontend updates the
    displayed information.

**Architecture:**

``` text
Browser (HTML, CSS, JavaScript)
              |
              | HTTP request / JSON response
              v
       Node.js + Express
              |
              | mysql2 database connection
              v
         MySQL Database
```

## 9. DBMS Concepts

The project demonstrates database concepts including:

-   Relational database design
-   Tables, attributes and records
-   Primary keys and foreign keys
-   Relationships between entities
-   Referential integrity
-   SQL table creation and data manipulation
-   Joins, aggregate functions, subqueries and other project queries
-   Database normalisation, including the project's BCNF analysis

Refer to the project's SQL script and DBMS report for the exact queries,
functional dependencies and normalisation explanation.

## 10. Team Members

  Name                 USN
  -------------------- ------------
  Aman Kumar           1BM25CS036
  Aman Yadav           1BM25CS037
  Ambati Sai Santosh   1BM25CS038
  Amrutha T G          1BM25CS039

## 11. Deployment

**Deployment status:** Pending.

The project is being prepared for deployment using free hosting tiers.
Once deployment is completed, add the public website URL and any
relevant usage instructions here.

Do not add database passwords, API secrets, private connection strings
or other credentials to this section.

## 12. Limitations and Notes

-   This project is developed for academic demonstration and learning.
-   The current application should not be used with real patient or
    confidential medical information.
-   Before any real-world use, the system would need appropriate
    authentication, authorisation, security controls, data protection,
    backups and operational monitoring.
-   Free hosting services may have usage limits, sleep/idle behaviour or
    other restrictions. Check the hosting provider's current free-tier
    terms.

------------------------------------------------------------------------

**Project:** Hospital Management System\
**Project Area:** Database Management Systems (DBMS)
