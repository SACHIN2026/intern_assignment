# API Documentation

## Base URL
`http://localhost:8000/api`

## Authentication
Most endpoints require a JSON Web Token (JWT). Pass the token in the `Authorization` header:
`Authorization: Bearer <YOUR_TOKEN>`

---

## 1. Authentication (`/auth`)

### Register a User
- **URL:** `/auth/register`
- **Method:** `POST`
- **Auth Required:** No
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe",
    "role": "VIEWER" 
  }
  ```
- **Success Response:** `201 Created`
  ```json
  { "message": "User registered successfully", "userId": "uuid-string" }
  ```

### Login
- **URL:** `/auth/login`
- **Method:** `POST`
- **Auth Required:** No
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Success Response:** `200 OK`
  ```json
  { "token": "jwt.token.here", "role": "VIEWER" }
  ```

---

## 2. Dashboard (`/dashboard`)

### Get Summary Analytics
- **URL:** `/dashboard/summary`
- **Method:** `GET`
- **Auth Required:** Yes (Roles: `VIEWER`, `ANALYST`, `ADMIN`)
- **Description:** Returns aggregated financial data and recent activity.
- **Success Response:** `200 OK`
  ```json
  {
    "overview": {
      "totalIncome": 5000,
      "totalExpense": 2000,
      "netBalance": 3000
    },
    "categoryTotals": [
      { "category": "Salary", "type": "INCOME", "total": 5000 }
    ],
    "recentActivity": [ /* Array of latest 5 records */ ]
  }
  ```

---

## 3. Financial Records (`/records`)

### Get All Records (with Pagination & Filters)
- **URL:** `/records`
- **Method:** `GET`
- **Auth Required:** Yes (Roles: `ANALYST`, `ADMIN`)
- **Query Parameters (Optional):**
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 10)
  - `type`: `INCOME` or `EXPENSE`
  - `category`: String (e.g., "Food")
  - `startDate` / `endDate`: YYYY-MM-DD
- **Success Response:** `200 OK`
  ```json
  {
    "data": [ /* Array of records */ ],
    "meta": { "total": 15, "page": 1, "limit": 10, "totalPages": 2 }
  }
  ```

### Create a Record
- **URL:** `/records`
- **Method:** `POST`
- **Auth Required:** Yes (Roles: `ADMIN`)
- **Body:**
  ```json
  {
    "amount": 150.50,
    "type": "EXPENSE",
    "category": "Utilities",
    "date": "2026-04-06T00:00:00.000Z",
    "notes": "Electric bill"
  }
  ```
- **Success Response:** `201 Created`

### Update a Record
- **URL:** `/records/:id`
- **Method:** `PUT`
- **Auth Required:** Yes (Roles: `ADMIN`)
- **Body:** *Any fields from Create Record to update*
- **Success Response:** `200 OK`

### Delete a Record
- **URL:** `/records/:id`
- **Method:** `DELETE`
- **Auth Required:** Yes (Roles: `ADMIN`)
- **Success Response:** `200 OK`

---

## 4. User Management (`/users`)

### Get All Users
- **URL:** `/users`
- **Method:** `GET`
- **Auth Required:** Yes (Roles: `ADMIN`)
- **Success Response:** `200 OK` (Array of users without passwords)

### Update User Role
- **URL:** `/users/:id/role`
- **Method:** `PUT`
- **Auth Required:** Yes (Roles: `ADMIN`)
- **Body:**
  ```json
  { "role": "ANALYST" }
  ```
- **Success Response:** `200 OK`

### Update User Status
- **URL:** `/users/:id/status`
- **Method:** `PUT`
- **Auth Required:** Yes (Roles: `ADMIN`)
- **Body:**
  ```json
  { "isActive": false }
  ```
- **Success Response:** `200 OK`

---

## Error Handling
The API handles errors gracefully using standard HTTP status codes:
- `400 Bad Request`: Validation errors (e.g., missing fields, wrong types). Returns a detailed list of invalid fields.
- `401 Unauthorized`: Missing or invalid JWT token.
- `403 Forbidden`: User does not have the required role to access the endpoint.
- `404 Not Found`: Resource (Record/User) does not exist.
- `500 Server Error`: Unexpected backend failure.