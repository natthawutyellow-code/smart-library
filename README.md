# Smart Library System 📚

A complete Full Stack Library Management System built with Node.js, Express, MongoDB, and Expo (React Native).

## 🚀 Features

### Backend (Node.js + Express)
- **Authentication**: JWT-based login and registration with password hashing.
- **Role-based Access**: Separate permissions for `admin` and `member`.
- **Books Management**: CRUD operations for books (Admin only).
- **Transactions**: Borrow and return books with automated status updates.
- **History**: Track all borrow/return actions for users.
- **Admin Dashboard**: Real-time view of currently borrowed books.
- **Dockerized**: Easy deployment using Docker and Docker Compose.
- **Unit Tested**: Comprehensive tests using Jest and Supertest.

### Frontend (Expo / React Native)
- **Modern UI**: Sleek dark-themed design with premium aesthetics.
- **Auth Flow**: Persistent session management using SecureStore.
- **Member View**: Browse books, borrow available ones, and return currently held books.
- **Admin View**: Manage book collection, view all users, and see system-wide borrowing activity.
- **Cross-Platform**: Works on iOS, Android, and Web.

---

## 🛠️ Tech Stack

- **Frontend**: React Native, Expo, Axios, React Navigation.
- **Backend**: Node.js, Express, MongoDB (Mongoose).
- **DevOps**: Docker, Docker Compose.
- **Testing**: Jest, Supertest.

---

## 🏁 Getting Started

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose (for backend)
- Expo Go app on your phone (for mobile testing) or a web browser.

### 1. Backend Setup (Docker)

The easiest way to run the backend is via Docker Compose:

```bash
# Navigate to the root directory
docker-compose up --build
```

The backend server will be running at `http://localhost:3000`.

**Database Connection:**
The system uses a pre-configured MongoDB instance at `202.29.231.188`. Ensure your network allows connections to this IP.

---

### 2. Frontend Setup (Expo)

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start Expo
npm start
```

- **For Web**: Press `w` to open in browser.
- **For Mobile**: Scan the QR code using the Expo Go app.

---

## 📖 API Documentation

The full API specification is available in `backend/API_SPECS.md`.

### Key Endpoints:
- `POST /auth/register` - Create account
- `POST /auth/login` - Get access token
- `GET /books` - List all books
- `POST /borrow` - Borrow a book
- `POST /return` - Return a book
- `GET /dashboard` - Admin view of borrowed books

---

## 🧪 Testing

To run the backend unit tests:

```bash
cd backend
npm test
```

---

## 👤 Default Roles

- **Member**: Default role for new registrations. Can browse, borrow, and return books.
- **Admin**: Has full access to manage books and view user activity. (To create an admin, use the register endpoint with `"role": "admin"` in the request body).

---

## 🎨 Design System
- **Colors**: Deep Midnight (#0f0f1a), Royal Blue (#6C63FF), Success Green (#2ed573), Warning Orange (#ff9f43).
- **Typography**: Responsive font scales with semi-bold weights for headings.
- **Feel**: Glassmorphism, subtle shadows, and smooth transitions.

---

Created with ❤️ by Antigravity.
