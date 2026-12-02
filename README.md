# COMP3123 Assignment 2 - Employee Management System

A full-stack web application for managing employees with secure authentication, file uploads, and comprehensive API endpoints.

---

## Project

### Application Purpose
A React-based Employee Management System that allows users to:
- Register and authenticate securely
- Create, read, update, and delete employee records
- Upload and manage employee profile pictures
- Search employees by department or position
- Access only their own employee records with JWT authorization

### Technologies Used
**Backend:**
- Node.js with Express.js
- MongoDB (NoSQL database)
- JWT for authentication
- bcryptjs for password hashing
- Helmet for security headers
- express-rate-limit for rate limiting
- Multer for file uploads
- Mongoose for data modeling

**Frontend:**
- React with React Router
- Axios for HTTP requests
- Local Storage for token management
- CSS3 for styling

**DevOps:**
- Docker & Docker Compose
- MongoDB Express for database UI

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Browser                            │
├─────────────────────────────────────────────────────────────────┤
│                      React Frontend (3000)                       │
│  ├─ Login/Signup Pages                                          │
│  ├─ Employee List/Detail/Edit/Add                               │
│  └─ Axios API Client with JWT headers                           │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                    HTTP/HTTPS (port 3001)
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                   Express.js Backend (3001)                      │
│  ├─ /api/v1/user (login, signup)                                │
│  ├─ /api/v1/emp (CRUD operations)                               │
│  ├─ Rate limiting, JWT verification                             │
│  └─ File upload handling                                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                      MongoDB (27017)
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│              MongoDB Database (comp3123_assignment2)             │
│  ├─ users collection (username, email, hashed password)         │
│  └─ employees collection (name, email, position, file refs)     │
└─────────────────────────────────────────────────────────────────┘
```

### Project Structure
```
101544778_comp3123_assignment2_reactjs/
├── backend/
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Auth, rate limit, file upload
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API endpoints
│   ├── utils/              # Logger, helpers
│   ├── uploads/            # User-uploaded files
│   ├── Dockerfile          # Container setup
│   ├── package.json        # Dependencies
│   └── server.js           # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── pages/          # Login, Signup, Employee pages
│   │   ├── components/     # Reusable components
│   │   ├── styles/         # CSS files
│   │   ├── api/            # Axios configuration
│   │   ├── hooks/          # Custom React hooks
│   │   └── App.js          # Main app component
│   ├── Dockerfile          # Container setup
│   ├── package.json        # Dependencies
│   └── .env.example        # Environment template
├── docker-compose.yml      # Multi-container orchestration
└── README.md               # This file
```

---

## Installation and Running

### Prerequisites
- Docker & Docker Compose installed
- Or Node.js 16+ and MongoDB running locally

### Quick Start with Docker Compose

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd 101544778_comp3123_assignment2_reactjs
   ```

2. **Configure environment variables**
   Create a `.env` file in the project root:
   ```bash
   # Backend Configuration
   NODE_ENV=development
   BACKEND_PORT=3001
   JWT_SECRET=your_very_secure_jwt_secret_key_min_32_chars
   CORS_ORIGIN=http://localhost:3000
   
   # MongoDB Configuration
   MONGO_USERNAME=admin
   MONGO_PASSWORD=your_secure_password
   MONGODB_URI=mongodb://admin:your_secure_password@mongo:27017/comp3123_assignment2?authSource=admin
   
   # Frontend Configuration
   FRONTEND_PORT=3000
   REACT_APP_API_URL=http://localhost:3001
   REACT_APP_JWT_KEY=jwt_token
   REACT_APP_API_TIMEOUT=10000
   
   # MongoDB Express (UI)
   MONGO_EXPRESS_USERNAME=admin
   MONGO_EXPRESS_PASSWORD=admin
   MONGO_EXPRESS_BASIC_AUTH=true
   ```

3. **Run with Docker Compose**
   ```bash
   docker compose up --build
   ```

4. **Access the application**
   - **Frontend:** http://localhost:3000
   - **Backend API:** http://localhost:3001
   - **MongoDB Express:** http://localhost:8081

5. **Run API tests**
   Use Postman or curl to test endpoints (see **API** section below)

### Local Development (Without Docker)

**Backend:**
```bash
cd backend
npm install
npm run dev  # Uses nodemon for auto-reload
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

---

## Configuration

### Backend Environment Variables
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | Yes | `development` | Environment mode (development/production) |
| `PORT` | Yes | `3001` | Backend server port |
| `MONGODB_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Secret key for JWT signing (min 32 chars) |
| `JWT_EXPIRES_IN` | No | `1d` | JWT expiration time |
| `CORS_ORIGIN` | Yes | `http://localhost:3000` | Frontend URL for CORS |
| `LOG_LEVEL` | No | `info` | Winston logger level |

### Frontend Environment Variables
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `REACT_APP_API_URL` | Yes | `http://localhost:3001` | Backend API URL |
| `REACT_APP_JWT_KEY` | No | `jwt_token` | LocalStorage key for JWT |
| `REACT_APP_API_TIMEOUT` | No | `10000` | Axios timeout in ms |

### Database Configuration
- **Database Name:** `comp3123_assignment2`
- **Port:** 27017 (27018 exposed on host)
- **Username:** Configured via `MONGO_USERNAME`
- **Password:** Configured via `MONGO_PASSWORD`

---

## API

### Authentication Endpoints

#### POST `/api/v1/user/signup`
Register a new user.

**Request:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (201):**
```json
{
  "message": "User created successfully.",
  "user_id": "507f1f77bcf86cd799439011",
  "user": { "username": "john_doe", "email": "john@example.com" }
}
```

**Error Responses:**
- `400` - Validation failed (invalid format, missing fields)
- `409` - Username or email already exists
- `500` - Server error

#### POST `/api/v1/user/login`
Authenticate and get JWT token.

**Request:**
```json
{
  "username": "john_doe",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "message": "Login successful.",
  "jwt_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400` - Validation failed
- `401` - Invalid credentials
- `429` - Rate limit exceeded (5 attempts per 15 minutes)
- `500` - Server error

---

### Employee Endpoints

**All employee endpoints require JWT token in Authorization header:**
```
Authorization: Bearer <jwt_token>
```

#### GET `/api/v1/emp/employees`
Get all employees for authenticated user.

**Response (200):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@company.com",
    "position": "Manager",
    "salary": 75000,
    "date_of_joining": "2024-01-15",
    "department": "Engineering",
    "profile_picture": "/uploads/507f1f77bcf86cd799439011.jpg"
  }
]
```

#### POST `/api/v1/emp/employees`
Create a new employee (with optional profile picture).

**Request:** (Form Data)
```
first_name: "John"
last_name: "Doe"
email: "john@company.com"
position: "Manager"
salary: "75000"
date_of_joining: "2024-01-15"
department: "Engineering"
profile_picture: <file>  (optional, max 5MB, PNG/JPG/JPEG/GIF)
```

**Response (201):**
```json
{
  "message": "Employee created successfully.",
  "employee_id": "507f1f77bcf86cd799439011",
  "employee": { /* employee object */ }
}
```

**Error Responses:**
- `400` - Validation failed or invalid file type
- `401` - Unauthorized (missing/invalid token)
- `500` - Server error

#### GET `/api/v1/emp/employees/:eid`
Get employee by ID.

**Response (200):** Employee object

**Error Responses:**
- `400` - Invalid employee ID format
- `401` - Unauthorized
- `404` - Employee not found or no permission
- `500` - Server error

#### PUT `/api/v1/emp/employees/:eid`
Update employee (with optional profile picture).

**Request:** Same as POST

**Response (200):**
```json
{
  "message": "Employee details updated successfully.",
  "employee": { /* updated employee object */ }
}
```

**Error Responses:**
- `400` - Validation failed or invalid ID
- `401` - Unauthorized
- `404` - Employee not found or no permission
- `500` - Server error

#### DELETE `/api/v1/emp/employees?eid=<id>`
Delete employee.

**Response (204):** No content

**Error Responses:**
- `400` - Invalid employee ID
- `401` - Unauthorized
- `404` - Employee not found or no permission
- `500` - Server error

#### GET `/api/v1/emp/employees/search?department=<dept>&position=<pos>`
Search employees by department and/or position.

**Query Parameters:**
- `department` (optional): Department name (case-insensitive)
- `position` (optional): Position title (case-insensitive)

**Response (200):** Array of matching employees

**Error Responses:**
- `400` - Invalid parameters
- `401` - Unauthorized
- `500` - Server error

---

### Health Check Endpoints

#### GET `/health`
Basic health check.

**Response (200):**
```json
{
  "status": true,
  "message": "OK",
  "timestamp": "2024-12-02T10:30:00.000Z",
  "database": "connected"
}
```

#### GET `/health/detailed`
Detailed system health check.

**Response (200):**
```json
{
  "status": true,
  "message": "Server is healthy",
  "timestamp": "2024-12-02T10:30:00.000Z",
  "checks": {
    "server": "OK",
    "database": "connected",
    "rateLimiting": "enabled",
    "cors": "enabled"
  },
  "environment": "development"
}
```

#### GET `/health/status-codes`
API status code reference.

**Response (200):** Complete HTTP status code documentation

---

## Authentication and Authorization

### How Signup and Login Work

1. **Signup:**
   - User submits username, email, password
   - Backend validates input (regex, length checks)
   - Checks if username/email already exists (409 Conflict if yes)
   - Password hashed using bcryptjs (10 rounds)
   - User stored in MongoDB
   - Redirect to login page

2. **Login:**
   - User submits username/email and password
   - Backend queries MongoDB for user
   - Password compared with hashed password using bcryptjs
   - JWT generated with user ID, username, email (expires in 1 day)
   - Frontend stores JWT in localStorage
   - User redirected to employee list

### JWT Implementation

**Token Generation:**
```javascript
jwt.sign(
  { id: user._id, username: user.username, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '1d' }
)
```

**Token Storage (Frontend):**
- Key: `jwt_token` (configurable via `REACT_APP_JWT_KEY`)
- Storage: Browser's localStorage
- Persistent across browser sessions
- Cleared on logout

**Token Validation (Backend):**
- Extracted from `Authorization: Bearer <token>` header
- Verified with `jwt.verify()` using JWT_SECRET
- Returns decoded payload: `{ id, username, email }`
- Invalid/expired tokens return 401 Unauthorized

### Authorization: User Data Isolation

**Employee Ownership Check:**
```javascript
// All employee queries include user ID filter
const employee = await Employee.findOne({
  _id: employeeId,
  user: req.user.id  // Ensures user can only access their own employees
});
```

**Example:**
- User A cannot access User B's employees (filtered in database query)
- Attempting to access another user's employee returns 404
- Frontend checks authorization header before making requests

---

## Security

### Password Hashing
- **Algorithm:** bcryptjs with salt rounds = 10
- **Timing:** Expensive operation (~100ms per hash)
- **Storage:** Hashed password stored in MongoDB
- **Comparison:** `bcryptjs.compare()` for constant-time comparison

### JWT Security
- **Secret:** Minimum 32 characters (configured via `JWT_SECRET`)
- **Algorithm:** HS256 (HMAC-SHA256)
- **Expiration:** 1 day
- **Payload:** User ID, username, email (no sensitive data)
- **Verification:** Checked on every protected route

### Helmet Security Headers
```
Strict-Transport-Security: Prevents man-in-the-middle attacks
X-Content-Type-Options: Prevents MIME type sniffing
X-Frame-Options: Prevents clickjacking
X-XSS-Protection: Legacy XSS protection
Referrer-Policy: Controls referrer information
```

### Rate Limiting
- **Endpoints:** `/api/v1/user/signup`, `/api/v1/user/login`
- **Limit:** 5 requests per 15 minutes per IP
- **Response:** 429 Too Many Requests
- **Frontend Handling:** Countdown timer, disabled form
- **Purpose:** Prevent brute force attacks

### Input Validation
- **Signup/Login:** express-validator middleware
- **Username:** 3-30 characters, alphanumeric + underscore
- **Email:** Valid email regex format
- **Password:** Minimum 8 characters with uppercase, lowercase, number, special char
- **Employee Fields:** Sanitized regex to prevent ReDoS attacks

### CORS Configuration
```javascript
cors({
  origin: process.env.CORS_ORIGIN,  // Only allow frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
})
```

### File Upload Security
- **Allowed Types:** PNG, JPG, JPEG, GIF (MIME type check)
- **Max Size:** 5MB per file
- **Storage:** Server `uploads/` directory with unique names
- **Path Traversal Protection:** Multer filename sanitization
- **Deletion:** Old profile pictures deleted when updating
- **Validation:** File type and size checked before upload

### Environment Variables
- **Never commit `.env` files** (included in `.gitignore`)
- **Secrets:** JWT_SECRET, MONGO_PASSWORD never hardcoded
- **Development vs Production:** Different keys for each environment
- **Docker Compose:** Variables passed via `.env` file

---

## Frontend

### Routes
| Route | Component | Auth Required | Description |
|-------|-----------|---|-------------|
| `/` | Home | No | Redirects to employees if logged in |
| `/login` | Login | No | User authentication |
| `/signup` | Signup | No | User registration |
| `/employees` | EmployeeList | Yes | List all employees |
| `/employees/add` | AddEmployee | Yes | Create new employee |
| `/employees/:id` | EmployeeDetail | Yes | View employee details |
| `/employees/:id/edit` | EditEmployee | Yes | Update employee |
| `*` | NotFound | No | 404 page |

### Main Components
- **ProtectedRoute:** Redirects unauthenticated users to login
- **PublicRoute:** Redirects authenticated users away from auth pages
- **Navigation:** Header with logout button, only shown when authenticated
- **EmployeeForm:** Reusable form for create/update with file upload
- **Toast:** Global notifications for errors and success messages

### State Management
- **LocalStorage:** Stores JWT token and user data
- **React State:** Component-level form state, loading flags
- **Custom Hooks:** `useToast()` for notifications
- **No Redux:** Simplified with local state and localStorage

### Axios Configuration
```javascript
// frontend/src/api/axiosInstance.js
const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: process.env.REACT_APP_API_TIMEOUT
});

// Add JWT token to every request
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses by redirecting to login
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

## Logging and Health Check

### Logger Configuration
**Location:** `backend/utils/logger.js` (Winston logger)

**Log Levels:**
- `info` - General application events
- `warn` - Warning conditions
- `error` - Error conditions

**What is Logged:**
- User signup/login attempts (username/email, not passwords)
- Employee CRUD operations (IDs, timestamps)
- Rate limit events
- Validation failures (field names)
- Server startup/shutdown
- Database connection status

**What is NOT Logged:**
- Passwords (hashed before storage)
- Full request bodies with sensitive data
- Personal identifiable information (PII)
- JWT tokens

**Log Output:**
- Console (all levels in development)
- File: `backend/logs/app.log` (all levels)
- File: `backend/logs/error.log` (errors only)

### Health Check Endpoints

**Basic Health:**
```
GET /health
Response: 200 OK with { status: true, message: 'OK', database: 'connected' }
```

**Detailed Health:**
```
GET /health/detailed
Response: 200 OK with server, database, rate limiting, CORS status
```

**Status Code Reference:**
```
GET /health/status-codes
Response: 200 OK with all API endpoint status codes and descriptions
```

---

## Known Limitations

### Not Implemented
- **User Profile Management:** No user profile edit page
- **Admin Dashboard:** No admin view for all users' employees
- **Pagination:** Employee list doesn't paginate (loads all at once)
- **Filtering:** No advanced filtering besides search
- **Notifications:** No email notifications on employee changes
- **API Documentation:** No Swagger/OpenAPI docs
- **Testing:** No automated unit/integration tests
- **Caching:** No Redis or HTTP caching layer

### Incomplete Features
- **Profile Picture:** Only supports single image, no cropping
- **Audit Logs:** No change history for employee records
- **Batch Operations:** Cannot delete multiple employees at once
- **Export:** No CSV/PDF export of employee data
- **Soft Delete:** No soft-delete for data recovery

### Performance Considerations
- **Large Datasets:** Search/list may be slow with 10,000+ employees
- **Image Storage:** No CDN, images served from local server
- **Database Indexing:** Only indexed on `user` and `email` fields
- **Connection Pooling:** Default Mongoose connection pool may need tuning

### Browser Support
- **Minimum:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **IE 11:** Not supported (ES6+ features used)

### Docker Limitations
- **Volume Mounts:** File uploads not persisted across container restarts
- **Multi-container:** No support for scaling to multiple backend instances
- **Network:** Docker network not accessible from host (use localhost:PORT)

---

## Testing

### Manual API Testing
Use Postman, curl, or the included Postman collection:

**Rate Limiting Test (429):**
```bash
for i in {1..6}; do
  curl -X POST http://localhost:3001/api/v1/user/login \
    -H "Content-Type: application/json" \
    -d '{"username":"test","password":"Pass123!"}' \
    -w "\nStatus: %{http_code}\n\n"
  sleep 1
done
# 6th request returns 429
```

**Health Check:**
```bash
curl http://localhost:3001/health
curl http://localhost:3001/health/detailed
curl http://localhost:3001/health/status-codes
```

---

## Support and Troubleshooting

### Common Issues

**Docker Compose fails to start:**
- Ensure ports 3000, 3001, 27017, 8081 are available
- Run `docker compose down` to clean up
- Check `.env` file has all required variables

**Frontend can't connect to backend:**
- Verify `REACT_APP_API_URL=http://localhost:3001`
- Check backend is running on correct port
- Clear browser cache and localStorage

**MongoDB connection fails:**
- Verify MongoDB container is healthy: `docker ps`
- Check `MONGODB_URI` matches container setup
- Ensure `MONGO_USERNAME` and `MONGO_PASSWORD` are set

**Rate limit always triggered:**
- Clear browser storage: DevTools → Application → Clear site data
- Or wait 15 minutes for rate limit window to reset

---

## License
ISC

## Author
O'Neal Jean (101544778)
