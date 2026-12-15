# DScribe Patient Admission Management App

A full-stack patient admission management application built for the DScribe Full Stack Developer Intern Round 1 task.

## Technology
- Frontend: React.js + Vite
- Backend: Python + Django + Django REST Framework
- Local database: SQLite
- Production database: PostgreSQL (recommended)
- HTTP client: Axios

## Features
- Add, list, edit and delete patients (delete confirmation included)
- Search patients by name
- Filter by ward, department and doctor
- Mark patients as discharged without deleting their record
- Frontend and backend validation
- Responsive desktop, tablet and mobile layout

## Patient fields and allowed values
- Name: letters and spaces only
- Age: whole number from 0 to 120
- Gender: Male, Female, Other
- Ward: General Ward, ICU, Private Ward, Emergency Ward
- Department: Cardiology, Neurology, Orthopedics, General Medicine, Pediatrics, Dermatology
- Doctor: Dr. Ravi, Dr. Priya, Dr. Kumar, Dr. Ananya
- Admission date: today or an earlier date
- Status: Admitted or Discharged

The task PDF does not prescribe the dropdown option lists; these are sensible sample options and can be changed consistently in `backend/patients/models.py` and `frontend/src/App.jsx`.

## Requirements
Install Python 3.10+ and Node.js LTS. Git is recommended.

## Run locally on Windows

### 1. Backend
Open PowerShell in the project root:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py makemigrations patients
python manage.py migrate
python manage.py runserver
```

Backend runs at `http://127.0.0.1:8000`.

If PowerShell blocks activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```
Then activate the environment again.

### 2. Frontend
Open a second terminal in the project root:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

The frontend `.env` file should contain:
```env
VITE_API_URL=http://127.0.0.1:8000
```

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/patients/` | List patients |
| POST | `/api/patients/` | Create patient |
| GET | `/api/patients/{id}/` | Retrieve one patient |
| PUT/PATCH | `/api/patients/{id}/` | Update patient |
| DELETE | `/api/patients/{id}/` | Delete patient |
| PATCH | `/api/patients/{id}/discharge/` | Mark discharged |

Query parameters:
- `search=rah` searches names (case-insensitive partial match)
- `ward=ICU`
- `department=Cardiology`
- `doctor=Dr.%20Ravi`

Filters can be combined.

## Backend admin
Create an admin account with `python manage.py createsuperuser`, then visit `http://127.0.0.1:8000/admin/`.

## Production deployment notes
1. Deploy the Django backend to a Python-compatible host.
2. Configure a managed PostgreSQL database and set `DATABASE_URL`.
3. Set `DJANGO_SECRET_KEY` to a secure random value.
4. Set `DJANGO_DEBUG=False`.
5. Set `DJANGO_ALLOWED_HOSTS` to your backend host.
6. Set `CORS_ALLOWED_ORIGINS` to your deployed frontend origin.
7. Build the frontend with `npm run build` and deploy the `frontend/dist` directory to a static frontend host.
8. Set the frontend environment variable `VITE_API_URL` to the deployed backend URL, then redeploy the frontend.
9. Run `python manage.py migrate` as a deployment/release command.
10. Test all features on the deployed website and verify records persist after a backend restart.

Do not commit `.env` files, secret keys, database credentials, or local database files.

## Live link
Add the deployed frontend URL here after deployment.

## Screenshots
Add screenshots of the dashboard, patient form, filters, and responsive mobile layout before submission.
