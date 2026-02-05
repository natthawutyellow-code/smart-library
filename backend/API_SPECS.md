# Smart Library API Specifications

## Base URL
```
http://localhost:3000
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### POST /auth/register
Create a new user account.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123",
  "role": "member"
}
```

**Successful Response (201):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "role": "member"
  }
}
```

**Error Response (400):**
```json
{
  "error": "Username already exists."
}
```

---

### POST /auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123"
}
```

**Successful Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "role": "member"
  }
}
```

**Error Response (401):**
```json
{
  "error": "Invalid username or password."
}
```

---

## Books Endpoints

### GET /books
List all books (Public).

**Successful Response (200):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "status": "available",
    "borrower_id": null,
    "cover_image": "https://example.com/cover.jpg",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

---

### GET /books/:id
Get a single book by ID.

**Successful Response (200):**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "status": "borrowed",
  "borrower_id": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe"
  },
  "cover_image": "https://example.com/cover.jpg",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-16T14:00:00.000Z"
}
```

---

### POST /books (Admin Only)
Add a new book.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "title": "1984",
  "author": "George Orwell",
  "cover_image": "https://example.com/1984-cover.jpg"
}
```

**Successful Response (201):**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "title": "1984",
  "author": "George Orwell",
  "status": "available",
  "borrower_id": null,
  "cover_image": "https://example.com/1984-cover.jpg",
  "createdAt": "2024-01-17T09:00:00.000Z",
  "updatedAt": "2024-01-17T09:00:00.000Z"
}
```

**Error Response (403):**
```json
{
  "error": "Access denied. Admin privileges required."
}
```

---

### PUT /books/:id (Admin Only)
Update a book.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "title": "1984 (Updated Edition)",
  "author": "George Orwell",
  "cover_image": "https://example.com/new-cover.jpg"
}
```

**Successful Response (200):**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "title": "1984 (Updated Edition)",
  "author": "George Orwell",
  "status": "available",
  "borrower_id": null,
  "cover_image": "https://example.com/new-cover.jpg",
  "createdAt": "2024-01-17T09:00:00.000Z",
  "updatedAt": "2024-01-17T10:30:00.000Z"
}
```

---

### DELETE /books/:id (Admin Only)
Delete a book.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Successful Response (200):**
```json
{
  "message": "Book deleted successfully"
}
```

**Error Response (400):**
```json
{
  "error": "Cannot delete a borrowed book. Please wait for it to be returned."
}
```

---

## Transaction Endpoints

### POST /borrow (Member)
Borrow a book.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "bookId": "507f1f77bcf86cd799439012",
  "userId": "507f1f77bcf86cd799439011"
}
```

**Successful Response (200):**
```json
{
  "message": "Book borrowed successfully",
  "book": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "status": "borrowed",
    "borrower_id": "507f1f77bcf86cd799439011"
  },
  "transaction": {
    "_id": "507f1f77bcf86cd799439014",
    "user_id": {
      "_id": "507f1f77bcf86cd799439011",
      "username": "john_doe",
      "role": "member"
    },
    "book_id": {
      "_id": "507f1f77bcf86cd799439012",
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald"
    },
    "action": "borrow",
    "timestamp": "2024-01-18T11:00:00.000Z"
  }
}
```

**Error Response (400):**
```json
{
  "error": "Book is already borrowed"
}
```

---

### POST /return (Member)
Return a borrowed book.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "bookId": "507f1f77bcf86cd799439012"
}
```

**Successful Response (200):**
```json
{
  "message": "Book returned successfully",
  "book": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "status": "available",
    "borrower_id": null
  },
  "transaction": {
    "_id": "507f1f77bcf86cd799439015",
    "user_id": {
      "_id": "507f1f77bcf86cd799439011",
      "username": "john_doe",
      "role": "member"
    },
    "book_id": {
      "_id": "507f1f77bcf86cd799439012",
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald"
    },
    "action": "return",
    "timestamp": "2024-01-19T15:00:00.000Z"
  }
}
```

---

### GET /history/:userId
Get user's transaction history.

**Headers:**
```
Authorization: Bearer <token>
```

**Successful Response (200):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439014",
    "user_id": {
      "_id": "507f1f77bcf86cd799439011",
      "username": "john_doe",
      "role": "member"
    },
    "book_id": {
      "_id": "507f1f77bcf86cd799439012",
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald"
    },
    "action": "borrow",
    "timestamp": "2024-01-18T11:00:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439015",
    "user_id": {
      "_id": "507f1f77bcf86cd799439011",
      "username": "john_doe",
      "role": "member"
    },
    "book_id": {
      "_id": "507f1f77bcf86cd799439012",
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald"
    },
    "action": "return",
    "timestamp": "2024-01-19T15:00:00.000Z"
  }
]
```

---

### GET /dashboard (Admin Only)
Get list of currently borrowed books.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Successful Response (200):**
```json
{
  "total": 2,
  "books": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "status": "borrowed",
      "borrower_id": {
        "_id": "507f1f77bcf86cd799439011",
        "username": "john_doe",
        "role": "member",
        "created_at": "2024-01-10T08:00:00.000Z"
      },
      "cover_image": "https://example.com/cover.jpg"
    }
  ]
}
```

---

## Users Endpoints

### GET /users (Admin Only)
List all registered users.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Successful Response (200):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "role": "member",
    "created_at": "2024-01-10T08:00:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439010",
    "username": "admin_user",
    "role": "admin",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### GET /users/:id
Get a single user by ID.

**Headers:**
```
Authorization: Bearer <token>
```

**Successful Response (200):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "john_doe",
  "role": "member",
  "created_at": "2024-01-10T08:00:00.000Z"
}
```

---

### GET /users/me/borrowed
Get books currently borrowed by logged-in user.

**Headers:**
```
Authorization: Bearer <token>
```

**Successful Response (200):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "status": "borrowed",
    "borrower_id": "507f1f77bcf86cd799439011",
    "cover_image": "https://example.com/cover.jpg"
  }
]
```

---

## Health & Info Endpoints

### GET /health
Health check endpoint.

**Successful Response (200):**
```json
{
  "status": "OK",
  "timestamp": "2024-01-20T12:00:00.000Z"
}
```

---

### GET /
API information endpoint.

**Successful Response (200):**
```json
{
  "message": "Welcome to Smart Library API",
  "version": "1.0.0",
  "endpoints": {
    "auth": { ... },
    "books": { ... },
    "transactions": { ... },
    "users": { ... }
  }
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Server Error |

---

## Notes

1. All timestamps are in ISO 8601 format (UTC).
2. JWT tokens expire after 24 hours.
3. Password must be at least 6 characters.
4. Username must be at least 3 characters.
5. Role can be either "admin" or "member" (default: "member").
