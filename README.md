# COMP 3123 Assignment 2 – Employee Management (MERN)

**Student:** Nicholas Lee – 101303788

A full stack employee management app. Users sign up, log in, and manage **their own** employees
(list, add, view, update, delete, search by department/position, profile pictures).

- **Backend:** my Assignment 1 secure REST API (Node.js, Express, MongoDB/Mongoose), updated with a
  search API, profile picture upload (Multer) and CORS.
- **Frontend:** React (Vite), React Router, Axios, TanStack Query, React-Bootstrap.
- **Deployment:** Docker Compose (MongoDB, mongo-express, backend, frontend).

## Architecture

```
 Browser (React app, http://localhost:3000)
    │  Axios + "Authorization: Bearer <jwt>"   (CORS: only http://localhost:3000 is allowed)
    ▼
 Backend – Express REST API (http://localhost:5000)
    │  Mongoose, using the Compose service name: mongodb://mongo:27017/comp3123_assignment2
    ▼
 MongoDB (container "mongo", not published to the host)  ◄── mongo-express UI (http://localhost:8081)
```

The frontend never connects to MongoDB. It only calls the REST API. Only the backend holds the
database connection string.

## Project structure

```
101303788_comp3123_assignment2_reactjs/
├── docker-compose.yml
├── .env.example            # variables for docker compose (copy to .env)
├── backend/
│   ├── Dockerfile
│   ├── .env.example        # variables for running without Docker
│   ├── server.js           # connects to MongoDB, starts the server
│   ├── postman/            # Postman collection + sample upload files
│   ├── uploads/            # stored profile pictures (not committed)
│   ├── logs/               # app.log (not committed)
│   └── src/
│       ├── app.js          # Express app: Helmet, CORS, JSON, logging, /uploads, routes, errors
│       ├── config/         # env.js (environment variables), db.js (MongoDB connection)
│       ├── controllers/    # userController.js, employeeController.js
│       ├── middleware/     # auth (JWT), upload (Multer), rate limiters, validation, logging, errors
│       ├── models/         # User.js, Employee.js
│       ├── routes/         # userRoutes.js, employeeRoutes.js
│       ├── utils/          # logger.js, AppError.js
│       └── validators/     # express-validator rules
└── frontend/
    ├── Dockerfile          # builds the app, serves it with nginx
    ├── nginx.conf
    ├── .env.example
    └── src/
        ├── main.jsx        # React root: QueryClient, Router, AuthProvider
        ├── App.jsx         # all routes
        ├── api/            # client.js (Axios instance + interceptors), auth.js, employees.js
        ├── context/        # AuthContext.jsx (session state)
        ├── components/     # NavBar, Layout, ProtectedRoute, PublicOnlyRoute, EmployeeForm, ...
        ├── pages/          # Login, Signup, EmployeeList, AddEmployee, EmployeeDetails, EditEmployee, NotFound
        ├── hooks/          # useDebounce.js
        └── utils/          # session, validation, errors, format helpers
```

## Installation and running

### Option 1: Docker Compose (recommended)

1. Clone the repository
   ```
   git clone https://github.com/nlee0703/101303788_comp3123_assignment2_reactjs.git
   cd 101303788_comp3123_assignment2_reactjs
   ```
2. Create the environment file and set a real `JWT_SECRET` and `ME_PASSWORD`
   ```
   cp .env.example .env
   ```
3. Start everything
   ```
   docker compose up --build
   ```
4. Open the app
   - React app: http://localhost:3000
   - Backend API: http://localhost:5000 (health check: http://localhost:5000/health)
   - mongo-express: http://localhost:8081 (log in with `ME_USERNAME` / `ME_PASSWORD` from `.env`)
5. Run the API tests: import `backend/postman/101303788_COMP3123_Assignment2.postman_collection.json`
   into Postman and use **Run collection** (see [Testing](#testing)).

Stop with `docker compose down` (add `-v` to also delete the database and uploaded pictures).

### Option 2: Run locally without Docker

Needs Node.js 22+ and a MongoDB server (local or Atlas).

```
cd backend
cp .env.example .env        # set MONGODB_URI and JWT_SECRET
npm install
npm start                   # http://localhost:5000

cd ../frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # http://localhost:3000
```

The frontend was created with **Vite** (instead of create-react-app). `npm run dev` starts the dev
server on port 3000 and `npm run build` creates the production build in `dist/`.

## Configuration

Root `.env` (used by `docker-compose.yml`):

| Variable | Purpose | Example |
| --- | --- | --- |
| `JWT_SECRET` | Secret used to sign JWTs. Use a long random string. | *(random)* |
| `JWT_EXPIRES_IN` | How long a login token is valid | `1h` |
| `CORS_ORIGIN` | The only browser origin allowed to call the API | `http://localhost:3000` |
| `VITE_API_URL` | Backend URL used by the browser (built into the React app) | `http://localhost:5000` |
| `ME_USERNAME` / `ME_PASSWORD` | Login for mongo-express | `admin` / *(random)* |

Backend (`backend/.env` when running without Docker; set by Compose otherwise):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string. The database is always `comp3123_assignment2`. In Docker: `mongodb://mongo:27017/comp3123_assignment2` |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | As above |
| `PORT` | Backend port (default `5000`) |
| `CORS_ORIGIN` | As above (default `http://localhost:3000`) |

Frontend (`frontend/.env`): `VITE_API_URL`. Frontend variables are visible in the browser, so no
secrets are stored there.

`.env` files are in `.gitignore`. Only the `.env.example` files are committed.

## API

Base URL: `http://localhost:5000`. All `/api/v1/emp` routes need `Authorization: Bearer <jwt>`.

| # | Method | Endpoint | Success | Purpose |
| - | --- | --- | --- | --- |
| 1 | POST | `/api/v1/user/signup` | 201 | Register (`username`, `email`, `password`) |
| 2 | POST | `/api/v1/user/login` | 200 | Log in with `username` + `password` **or** `email` + `password`. Returns `jwt_token` |
| 3 | GET | `/api/v1/emp/employees` | 200 | List the logged-in user's employees |
| 4 | POST | `/api/v1/emp/employees` | 201 | Create an employee (JSON or `multipart/form-data` with `profile_picture`) |
| 5 | GET | `/api/v1/emp/employees/{eid}` | 200 | Get one of the user's employees |
| 6 | PUT | `/api/v1/emp/employees/{eid}` | 200 | Update an employee (JSON or `multipart/form-data`; any subset of fields and/or a new picture) |
| 7 | DELETE | `/api/v1/emp/employees?eid=xxx` | 204 | Delete an employee (and its picture file) |
| 8 | GET | `/api/v1/emp/employees/search?department=&position=` | 200 | **New:** search the user's employees |
| – | GET | `/health` | 200 | Health check (503 if the database is disconnected) |
| – | GET | `/uploads/<file>` | 200 | Stored profile pictures |

Employee fields: `first_name`, `last_name`, `email`, `position`, `salary` (> 0), `date_of_joining`
(`YYYY-MM-DD`), `department`, and `profile_picture` (set by the server, e.g. `/uploads/<uuid>.png`).

Errors are always JSON: `{ "status": false, "message": "...", "errors": [{ "field", "message" }] }`
with status codes 400, 401, 403, 404, 409, 429 or 500.

### Search

`GET /api/v1/emp/employees/search?department=Engineering&position=Developer`

- Accepts `department`, `position`, or both (at least one is required, other parameters are rejected with 400).
- Case-insensitive, partial match. The search text is regex-escaped first, so `.*` is matched literally.
- Always filtered by the logged-in user, so it never returns another user's employees.
- Returns `200` with an empty array when nothing matches.
- The route is defined **before** `/employees/:eid` so `search` is not treated as an id.

### Profile picture upload

- `POST` and `PUT` accept `multipart/form-data` with an optional file field named `profile_picture`
  plus the normal employee fields.
- Only JPEG, PNG and WebP are accepted, max **2 MB**. Otherwise `400` with a clear message.
- Files get a random UUID name with an extension chosen from the MIME type; the original file name is never
  used, so there is no path traversal and no executable upload.
- Files are stored on disk in `backend/uploads` (a Docker volume) and served with `express.static`.
  Only the path is stored in MongoDB, not the image bytes.
- When a picture is replaced or the employee is deleted, the old file is removed. If a request
  fails (validation, 403, 404), the file uploaded with it is removed too.
- Ownership rules apply: user B gets `403` when trying to replace user A's picture.

## Authentication and authorization

1. **Signup:** the password is hashed with bcrypt before it is saved. It is never returned.
2. **Login:** if the password matches, the server signs a JWT (`sub` = user id) with `JWT_SECRET`.
3. **Frontend:** the token (and username) is saved in `localStorage`, so the session survives a page
   refresh. An Axios **request interceptor** adds `Authorization: Bearer <jwt>` to every request.
4. **Backend:** the `authenticate` middleware verifies the token and sets `req.user.id`.
5. **Ownership:** every employee query filters on `{ _id: eid, user: req.user.id }`. The owner is
   always taken from the token, never from the request body. Another user's employee gives `403`.
6. **401 handling:** an Axios **response interceptor** clears the session and redirects to
   `/login?expired=1` when a protected request returns 401 (missing, invalid or expired token).
   The frontend also reads the token's expiry time and treats an expired token as logged out.

**localStorage trade-off:** it is simple and survives refreshes, but any JavaScript running on the page
(e.g. through an XSS bug) could read the token. An `httpOnly`, `SameSite` cookie would hide the token
from JavaScript but needs CSRF protection. React escapes output by default, and the token expires after 1 hour.

## Security

- **Passwords:** bcrypt hashing; `select: false` so hashes are never returned.
- **JWT:** signed with `JWT_SECRET`, 1 hour expiry, checked on every employee route.
- **Helmet:** security headers. `crossOriginResourcePolicy` is set to `cross-origin` so the React app
  (port 3000) can display images from the API (port 5000).
- **CORS:** only `CORS_ORIGIN` is allowed (no wildcard), with methods GET/POST/PUT/DELETE and the
  `Content-Type` and `Authorization` headers. CORS is needed because the frontend and backend run on
  different origins (ports), and browsers block cross-origin requests unless the server allows them.
- **Rate limiting:** login (5 failed attempts / 15 min), signup (10 / 15 min), whole API (300 / 15 min).
  The UI shows the `429` message from the server.
- **Validation:** express-validator on every body, param and query; unknown fields are rejected;
  the frontend also validates before sending.
- **Uploads:** type and size limits, random file names, files outside `uploads/` cannot be reached.
- **Secrets:** only in `.env` files that are not committed.
- **MongoDB:** not published to the host in Docker; only the backend and mongo-express can reach it.

## Frontend

| Route | Screen | Access |
| --- | --- | --- |
| `/login` | Login (username or email + password) | Public (logged-in users go to `/employees`) |
| `/signup` | Signup | Public |
| `/employees` | Employee table + search by department/position | Protected |
| `/employees/add` | Add employee with picture preview | Protected |
| `/employees/:id` | Employee details | Protected |
| `/employees/:id/edit` | Update employee (pre-filled, can replace picture) | Protected |
| `*` | Not Found page | Public |

- **Protected routes:** `ProtectedRoute` redirects to `/login` when there is no valid token.
- **Session:** `AuthContext` holds the token and user; `utils/session.js` reads/writes `localStorage`.
  **Logout** clears both, clears the TanStack Query cache and redirects to `/login` with `replace`,
  so the Back button cannot show protected pages.
- **Axios:** one instance in `src/api/client.js` with `baseURL` from `VITE_API_URL` and the two interceptors.
  All API calls are in `src/api/`.
- **TanStack Query:** `useQuery` loads the list, search results and details, giving loading and error
  states and caching. After add/update/delete the list is refreshed with `invalidateQueries`.
- **Search:** controlled inputs, debounced by 400 ms (`useDebounce`), call the backend search API.
  "Clear search" returns to the full list.
- **Forms:** controlled components with client-side validation matching the backend rules; the submit
  button is disabled while a request is running; backend field errors are shown next to the inputs.
- **Pictures:** file type/size are checked before upload, a preview is shown, and a placeholder image is
  used when an employee has no picture.
- **Errors:** friendly messages for 400, 401, 403, 404, 409, 429, network failure and rejected files.
  Raw error objects are never shown.
- **Formatting:** salaries as CAD currency, dates like "March 15, 2024".
- **UI:** React-Bootstrap, responsive (collapsing navbar, scrollable table on mobile), labelled forms.

## Logging and health check

- Logs are JSON lines in `backend/logs/app.log` (in Docker this folder is mounted to the host), and
  are also printed to the console (`docker compose logs backend`).
- Logged: every request (method, path, status, duration, user id), signups, logins, failed logins,
  validation failures, authorization failures, rate-limit hits, uploads/rejected uploads, server errors.
- Never logged: passwords, tokens, the JWT secret, the MongoDB URI, request bodies or headers
  (a redaction list removes these keys as a safety net).
- Health check: `GET http://localhost:5000/health`
  ```json
  { "status": true, "message": "Server is healthy", "database": "connected", "uptime_seconds": 56, "timestamp": "..." }
  ```
  Docker Compose uses it as the backend health check, and the frontend container starts only after
  the backend is healthy.

## Testing

**Postman:** `backend/postman/101303788_COMP3123_Assignment2.postman_collection.json` covers signup,
login, CRUD, the two-user ownership tests, the new **search** folder and the new **profile picture
upload** folder (success, wrong file type, file too large, other user's employee), plus rate limiting.
The upload requests use `sample-picture.png`, `not-an-image.txt` and `too-large-picture.png` from the same
folder: in Postman set *Settings → General → Working directory* to the `postman` folder (or re-select the
files in each request). Restart the backend before re-running so the rate-limit counters reset.

**Two-user test through the UI:** log in as `usera`, add employees, then log in as `userb`. Each user only
sees and finds their own employees, and opening `/employees/<other user's id>` or `/edit` shows
"You do not have permission to access this employee".

### Sample test credentials (test data only)

| User | Username | Email | Password |
| --- | --- | --- | --- |
| User A | `usera` | `usera@example.com` | `Password123` |
| User B | `userb` | `userb@example.com` | `Password123` |

These accounts exist only in a local database. Create them with the Signup page on a fresh install.

## Known limitations

- The image type check uses the MIME type sent by the client; file contents are not inspected.
- Rate-limit counters are kept in memory, so they reset when the backend restarts.
- The JWT is stored in `localStorage` (see the trade-off above) and there is no refresh token: after
  1 hour the user must log in again.
- `VITE_API_URL` is built into the frontend image, so changing it needs `docker compose up --build`.
