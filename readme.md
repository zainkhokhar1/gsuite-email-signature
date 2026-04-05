# SignSync — Google Workspace Email Signature Manager

SignSync is a self-hosted web app for IT managers to centrally create, manage, and deploy branded HTML email signatures to every user in a Google Workspace organisation — without touching individual Gmail accounts.

---

## What it does

| Feature | Description |
|---|---|
| **User Directory** | Pulls all users from your Google Workspace domain automatically |
| **Signature Editor** | Write or paste custom HTML signatures per user with a live preview |
| **Template Library** | Build reusable signature templates with variable placeholders (`{{name}}`, `{{title}}`, etc.) |
| **Bulk Deploy** | Push a signature to every selected user in one click via the Gmail API |
| **Image Gallery** | Upload and manage images (logos, social icons) hosted on Cloudinary |
| **Audit Log** | Every deploy action is recorded with timestamp, status, and detail |
| **Dashboard** | At-a-glance coverage stats, deployment chart, and recent activity |

---

## Tech Stack

**Backend** — Node.js + Express (ES Modules), Google APIs, Cloudinary SDK  
**Frontend** — React 19, Vite, Tailwind CSS, DaisyUI, Recharts  
**Storage** — JSON flat files (templates, image metadata)  
**Auth** — Google Service Account with Domain-Wide Delegation

---

## Prerequisites

- Node.js 18 or later
- A **Google Workspace** account with admin access
- A **Google Cloud project** with the Gmail API enabled
- A **Cloudinary** account (free tier is enough)

---

## Google Cloud Setup

You need a Service Account with Domain-Wide Delegation so SignSync can write signatures on behalf of your users.

### 1. Create a Google Cloud Project

Go to [console.cloud.google.com](https://console.cloud.google.com) → New Project.

### 2. Enable the Gmail API

APIs & Services → Library → search **Gmail API** → Enable.

### 3. Create a Service Account

APIs & Services → Credentials → Create Credentials → Service Account.  
Give it any name, click Done.

### 4. Generate a JSON Key

Open the service account → Keys tab → Add Key → Create new key → JSON.  
Download the file — you will copy values from it into your `.env`.

### 5. Enable Domain-Wide Delegation

On the service account page, click **Edit** → check **Enable Google Workspace Domain-wide Delegation** → Save.

### 6. Authorise in Google Admin Console

Go to [admin.google.com](https://admin.google.com) → Security → API Controls → Domain-wide Delegation → Add new.

- **Client ID** — copy from the service account details page
- **OAuth Scopes** — paste this exactly:

```
https://www.googleapis.com/auth/gmail.settings.basic
```

Click Authorise.

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/signsync.git
cd signsync
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Install frontend dependencies

```bash
cd client
npm install
cd ..
```

### 4. Create your environment file

```bash
cp .env.example .env
```

Open `.env` and fill in every value:

```env
# From your downloaded service account JSON key file
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_PROJECT_ID=your-gcp-project-id

# The admin/super-admin email in your Google Workspace domain
ADMIN_EMAIL=admin@yourdomain.com

# From your Cloudinary dashboard → Settings → API Keys
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> **Important:** When copying `GOOGLE_PRIVATE_KEY` from the JSON file, keep the value wrapped in double quotes and make sure the newlines are `\n` (not actual line breaks).

---

## Running the App

Open **two terminals** — one for the backend, one for the frontend.

**Terminal 1 — Backend** (runs on port 3000)

```bash
# From the project root
npm run dev
```

**Terminal 2 — Frontend** (runs on port 5173)

```bash
cd client
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Project Structure

```
signsync/
├── server.js              # Express entry point
├── routes/                # API route definitions
│   ├── users.js
│   ├── signatures.js
│   ├── templates.js
│   ├── audit.js
│   ├── upload.js
│   └── gallery.js
├── controllers/           # Business logic
├── lib/
│   └── googleAuth.js      # Google API client setup
├── data/                  # JSON flat-file storage (gitignored)
│   ├── templates.json
│   └── images.json
└── client/                # React frontend (Vite)
    ├── src/
    │   ├── pages/         # Dashboard, Users, Templates, BulkDeploy, Gallery, Audit
    │   ├── components/    # Sidebar, Layout, SlideOver, SignaturePreview, etc.
    │   └── api/           # Fetch wrapper for backend API calls
    └── public/
```

---

## Environment Variables Reference

| Variable | Where to find it |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account JSON → `client_email` |
| `GOOGLE_PRIVATE_KEY` | Service account JSON → `private_key` |
| `GOOGLE_PROJECT_ID` | Service account JSON → `project_id` |
| `ADMIN_EMAIL` | Your Google Workspace super-admin email |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary dashboard → Settings |
| `CLOUDINARY_API_KEY` | Cloudinary dashboard → Settings → API Keys |
| `CLOUDINARY_API_SECRET` | Cloudinary dashboard → Settings → API Keys |

---

## License

MIT
