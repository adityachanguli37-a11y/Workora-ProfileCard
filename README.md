# User Profile Card Generator

A full-stack, production-ready web application built as part of the **Workora Full-Stack Development Internship Task**.

The application provides a form where users submit their profile details. The Node.js/Express server validates the input, performs server-side string manipulation, generates a custom initials avatar, persists the profile to MongoDB Atlas, and dynamically renders a profile card using EJS templates.

---

## 🌟 Key Features

* **Server-Side Form Processing**: Validates, sanitizes, and processes all form submissions on the Node.js server.
* **Server-Side String Manipulation**:
  * **Name Formatting**: Normalizes names by trimming whitespace and converting to proper Title Case (e.g., `  aditya c s  ` → `Aditya C S`).
  * **Skill Tag Processing**: Converts comma-separated strings into a cleaned array, removing extra whitespace, empty entries, and duplicate skills (e.g., `JavaScript, Node.js, MongoDB, JavaScript, HTML, CSS` → `["JavaScript", "Node.js", "MongoDB", "HTML", "CSS"]`).
  * **Social URL Sanitization**: Validates HTTP/HTTPS links for GitHub, LinkedIn, and Portfolio.
* **Dynamic Avatar Generation**: Computes circular avatar initials directly from the user's name on the server (e.g., `Aditya C S` → `ACS`, `John Doe` → `JD`, `Aditya` → `A`) paired with a deterministic color gradient.
* **Database Storage**: Integrates with MongoDB Atlas via Mongoose models with timestamps.
* **Dynamic Server-Side HTML Rendering**: Uses EJS templates for responsive page generation without frontend framework dependencies.
* **Robust Error Handling**: Gracefully handles missing database credentials and invalid input without exposing internal stack traces.

---

## 🛠️ Technology Stack

* **Runtime**: Node.js
* **Backend Framework**: Express.js
* **Database & ORM**: MongoDB Atlas, Mongoose
* **Template Engine**: EJS (Embedded JavaScript)
* **Input Validation**: `express-validator`
* **Configuration**: `dotenv`
* **Frontend**: HTML5, Vanilla CSS3 (Custom Glassmorphism Design), Vanilla JavaScript

---

## 📂 Project Structure

```text
user-profile-card-generator/
│
├── models/
│   └── Profile.js           # Mongoose Profile Schema & Model
│
├── routes/
│   └── profiles.js          # Express route handlers & server-side processing
│
├── views/
│   ├── index.ejs            # Profile creation form template
│   ├── profile.ejs          # Individual profile card view template
│   └── profiles.ejs         # Profile gallery grid view template
│
├── public/
│   ├── css/
│   │   └── style.css        # Production Vanilla CSS stylesheet
│   └── js/
│       └── script.js        # Client-side progressive enhancement
│
├── server.js                # Express app initialization & MongoDB setup
├── package.json             # Node.js project dependencies & scripts
├── .env.example             # Environment variable template
├── .gitignore               # Git untracked files pattern
└── README.md                # Comprehensive project documentation
```

---

## 🔄 System Architecture Flow

```text
User Form Input
       ↓
POST /profiles (Form Submission)
       ↓
Express Server & Router
       ↓
Validation & Server-Side String Processing
  • Name Normalization (Title Case)
  • Initials Avatar Generation
  • Skills Deduplication & Parsing
  • Social Link URL Sanitation
       ↓
Mongoose Schema & Validation
       ↓
MongoDB Atlas Cluster Storage
       ↓
EJS Dynamic Template Engine
       ↓
Generated Responsive Profile Card Page
```

---

## 🚀 Installation & Local Setup

### 1. Clone Repository & Install Dependencies

```bash
git clone https://github.com/YOUR_USERNAME/user-profile-card-generator.git
cd user-profile-card-generator
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to create `.env`:

```bash
cp .env.example .env
```

Edit `.env` and set your configuration:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/workora_profiles?retryWrites=true&w=majority
```

---

## 🗄️ MongoDB Atlas Setup Guide

To persist profile data permanently in MongoDB Atlas:

1. **Create Account**: Register or log into [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Create Cluster**: Build a free M0 Shared Cluster.
3. **Database User**: Navigate to **Database Access** → **Add New Database User** (choose password authentication).
4. **Network Access**: Navigate to **Network Access** → **Add IP Address** → Allow access from anywhere (`0.0.0.0/0`) for development/deployment.
5. **Connection String**: Click **Database** → **Connect** → **Drivers** (Node.js) and copy the connection string.
6. **Update `.env`**: Replace `<username>` and `<password>` with your database user credentials and paste into `MONGODB_URI` inside `.env`.

*Note: If `MONGODB_URI` is omitted or unconfigured, the application runs gracefully in live preview mode.*

---

## 💻 Running the Application

### Development Mode (with nodemon auto-reload):

```bash
npm run dev
```

### Production Mode:

```bash
npm start
```

Open your browser and visit:
`http://localhost:5000`

---

## 🛣️ Application Routes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | Displays the single-page profile creation form. |
| **POST** | `/profiles` | Processes form input, normalizes strings, generates avatar, saves to MongoDB, and renders generated profile card. |
| **GET** | `/profiles` | Retrieves all stored profiles from MongoDB (sorted newest first) and displays them in a gallery grid. |
| **GET** | `/profiles/:id` | Displays a detailed view of a specific profile card by ID. |
| **POST** | `/profiles/:id/delete` | Deletes a profile card permanently from MongoDB Atlas and redirects to gallery. |
| **GET** | `/health` | Returns JSON status response `{"status": "OK", "message": "User Profile Card Generator is running"}`. |


---

## 🌐 Render Deployment Guide

Follow these steps to deploy live on [Render](https://render.com/):

1. Push your repository to GitHub.
2. Log into Render and click **New +** → **Web Service**.
3. Connect your GitHub repository.
4. Configure service settings:
   * **Name**: `workora-profile-card-generator`
   * **Environment**: `Node`
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
5. Under **Environment Variables**, add:
   * `MONGODB_URI`: `your_mongodb_atlas_connection_string`
   * `PORT`: `5000`
6. Click **Create Web Service** and wait for deployment to finish.
7. Access your live application URL provided by Render.

---

## 📝 Submission Links

* **GitHub Repository**: [https://github.com/adityachanguli37-a11y/Workora-ProfileCard.git](https://github.com/adityachanguli37-a11y/Workora-ProfileCard.git)
* **Live Demo**: [https://workora-profilecard-1.onrender.com](https://workora-profilecard-1.onrender.com)



---

## 📄 License

This project is licensed under the MIT License - built for the Workora Full-Stack Development Internship Evaluation.
