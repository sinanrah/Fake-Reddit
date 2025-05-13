[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/2tEDYwzN)
# Term Project

Add design docs in *images/*

## Instructions to setup and run project
Clearly explain the steps required to install and configure necessary packages,
for both the server and the client, and the sequence of steps required to get
your application running.
- 1. Make sure the following are installed: Node.js, MongoDB, and Git!
- 2. Clone the repository: git clone https://github.com/your-username/phreddit.git
- 3. Once you cloned, we now install the dependencies.
- 3a. For backend (Express + MongoDB) you want to run "cd server" and then "npm install" after
- 3b. For frontend (React) you want to run "cd client" and then "npm install" after
- 4. Now in a command prompt/terminal, run "mongod" to ensure MongoDB is running on the default port (mongodb://127.0.0.1:27017)
- 5. Now we will create admin user (ONLY HAVE TO DO THIS THE FIRST TIME): node init.js admin@example.com AdminUser yourSecurePassword
- 6. Now to run the application, for the backend server (runs on http://localhost:8000): "cd server" and then "npm start"
- 7. Now to run the application, for the frontend server (runs on http://localhost:3000): "cd client" and then "npm start"
- 8. Finally, to access the app, open any browser and go to: http://localhost:3000 and you should be directed to the welcome page!
- 9. To run the unit tests, there is a MongoDB and Express test.
- 9a. Before running the unit tests, you need to do "cd server" and put "npm install --save-dev jest supertest mongoose"
- 9b. You also need to do "cd client" and put "npm install --save-dev @testing-library/react @testing-library/jest-dom"
- 10. After you installed, you can now run the test by doing "cd server" and "npm test"
In the sections below, list and describe each contribution briefly.

## Team Member 1 Contribution
### Sinan Rahman
- 6-10, 18-19, UML


## Team Member 2 contribution
### Adriel Velasquez
- Implemented secure password storage using bcrypt for hashing and verifying passwords in the database.
- Implemented cases 1-5 and cases 11-17