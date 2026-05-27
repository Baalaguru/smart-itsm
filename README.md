# Smart ITSM

Smart ITSM is a Flask + React service management portal with JWT auth, ticket intake, smart routing, knowledge base search, technician queues, and admin analytics.

## Quick Start

### Backend

```bash
cd backend
pip install -r requirements.txt
flask init-db        # creates DB + seeds demo data
python app.py        # starts at http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev          # starts at http://localhost:5173
```

## Demo Accounts

| Role      | Email            | Password |
|-----------|------------------|----------|
| Admin     | admin@itsm.com   | admin123 |
| Tech 1    | tech1@itsm.com   | tech123  |
| End User  | (register new)   | any      |

## API Endpoints

All API endpoints are served under the `/api` prefix.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register an end user or specified role with full name, email, password, and department. |
| POST | `/api/auth/login` | Authenticate a user and return a JWT token plus user profile. |
| GET | `/api/auth/me` | Return the authenticated user's profile. Requires JWT. |
| POST | `/api/tickets` | Create a ticket, auto-route by category keywords, calculate priority, and assign a technician. Requires JWT. |
| GET | `/api/tickets` | List tickets visible to the current role. Supports `?status=Open`. Requires JWT. |
| GET | `/api/tickets/<id>` | Return a ticket with full details and comments. Requires JWT. |
| PATCH | `/api/tickets/<id>/status` | Update ticket status. Allowed for assigned technician or admin. Requires JWT. |
| POST | `/api/tickets/<id>/comments` | Add a comment to a ticket. Requires JWT. |
| GET | `/api/knowledge` | List knowledge base articles. Supports `?q=search_term`. |
| GET | `/api/knowledge/<id>` | Return a full knowledge base article. |
| POST | `/api/knowledge` | Create a knowledge base article. Admin only. Requires JWT. |
| GET | `/api/analytics/summary` | Return admin dashboard counts, status/priority breakdowns, and recent tickets. Admin only. Requires JWT. |
| GET | `/api/analytics/technicians` | Return technician assignment, resolved, and pending ticket counts. Admin only. Requires JWT. |

## Project Structure

```text
smart-itsm/
├── backend/
│   ├── app.py              # Flask app setup, blueprint registration, init-db CLI
│   ├── config.py           # Flask, database, and JWT config
│   ├── models.py           # SQLAlchemy models and seed_db()
│   ├── requirements.txt    # Python dependencies
│   └── routes/
│       ├── auth.py         # Register, login, current user
│       ├── tickets.py      # Ticket CRUD, comments, routing, priority
│       ├── knowledge.py    # Knowledge base search/detail/create
│       └── analytics.py    # Admin analytics endpoints
├── frontend/
│   ├── package.json        # React/Vite dependencies and scripts
│   ├── vite.config.js      # Vite config and API proxy
│   ├── tailwind.config.js  # Tailwind content and theme config
│   └── src/
│       ├── api/            # Axios client and API helpers
│       ├── components/     # Shared UI components
│       └── pages/          # Login, tickets, queue, admin, knowledge pages
└── README.md
```

## Testing the Smart Routing

After starting the backend and frontend, register or log in as an end user and create these tickets:

| Ticket title | Expected route |
|--------------|----------------|
| `My laptop screen is broken` | Hardware |
| `Cannot connect to wifi` | Network |
| `Software keeps crashing` | Software |

The routing checks each category's comma-separated keywords against the combined ticket title and description. If no keyword matches, the ticket falls back to `General`.
