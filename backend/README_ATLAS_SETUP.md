# Setting up MongoDB Atlas

1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Create a Free Cluster (M0 Sandbox).
3. Under **Database Access**, create a Database User with a username and password.
4. Under **Network Access**, click `Add IP Address` and select `Allow Access from Anywhere` (0.0.0.0/0) for development.
5. Go to **Database**, click **Connect**, then **Connect your application**.
6. Copy the connection string.
7. Open the `/backend/.env` file in this project.
8. Replace `<username>` and `<db_password>` in the `MONGO_URI` field with your credentials!
9. Restart the backend server `node server.js`
