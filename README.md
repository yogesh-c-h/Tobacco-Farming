# Tobacco Farming Expense & Management System (MERN)

Farms, expenses (with bill uploads), labour, tobacco sales, dashboard charts and PDF/Excel reports. Every record is scoped to the logged-in user via JWT.

## Setup
Requirements: Node 18+, MongoDB (local or Atlas).

```bash
# 1. Backend
cd server
cp .env.example .env        # set MONGO_URI and a long random JWT_SECRET
npm install
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173  (proxies /api and /uploads to :5000)
```
Register an account on the login page, then add a farm first, then expenses, labour and sales.

## Structure
```
server/  server.js (auth, CRUD factory, dashboard) · models.js · reports.js · uploads/
client/  src/App.jsx · resources.js (field config for Farms/Expenses/Labour/Income)
         src/pages/{Auth,Dashboard,Resource,Reports}.jsx
```
## Notes
- Labour expense on the dashboard = Labour-category expenses + wages actually paid in Labour records. Pending wages are shown separately.
- Income = total sale amount of all recorded sales (any payment status).
- Receipts are stored in `server/uploads` under random filenames (jpg/png/pdf, 5 MB). For production, move to S3 or serve through an authenticated route.
- Production: build the client (`npm run build`), serve `client/dist` from nginx, set `CLIENT_ORIGIN` to your domain, and run the server behind HTTPS.
