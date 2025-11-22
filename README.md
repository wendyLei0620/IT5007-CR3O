# Project Title: CR3O

## Team Members
- **LEI SHUYANG** — Matric: A0314599N
- **LIU YAN** — Matric: A0314572H  
- **WU XINGXIA** — Matric: A0314595Y 

---

# 1. General
## 1.1 Problem Statement
**What problem are we solving?**  
3D printing workflows today are fragmented, where users often need separate tools for uploading, editing, slicing, and printing models. Existing platforms (e.g., Thingiverse, OctoPrint) typically handle only part of this workflow, leaving users to manually coordinate the rest. This results in a slow, error-prone, and manual process that is difficult for beginners and inefficient for experienced makers. Our platform, CR3O, solves this by providing a fully automated, end-to-end workflow where users can upload, edit, and print models seamlessly within a single platform.

**Why is it relevant in 2/5/10 years?**  
The relevance of CR3O’s automated platform is immediate and long-term. With the market projected to hit $35.79B by 2030 (CAGR 17.2%) [(source)](https://www.marketsandmarkets.com/Market-Reports/3d-printing-market-1276.html), fragmented manual workflows are a critical bottleneck for hobbyists and small shops. CR3O provides a single, seamless pipeline that enables reliable, accessible scaling today. Looking ahead, as the industry shifts to mass customization and functional parts, CR3O’s unified, automated data pipeline becomes the essential digital backbone required to future-proof users and support their inevitable transition to industrial-grade workflows over the next 5 to 10 years.


**Key challenges**
- End-to-End Automation: Creating a seamless pipeline for model upload, editing, slicing, queuing, and printing.

- API Integration: Coordinating back-end services, cloud storage, and printer interfaces reliably.

- Scalability & Concurrency: Handling multiple users and simultaneous print jobs efficiently.

- Error Handling: Preventing invalid or corrupted models from breaking the workflow.

- User-Friendly Design: Making automation accessible for both hobbyists and small businesses.

---

## 1.2 Solution Architecture
![System Architecture](./assets/architecture.PNG)
The system is designed as a **highly modular platform**, divided into three main layers: Frontend, Backend Services, and Asynchronous Execution.

### Modularization & Technology Stack

| Module      | Responsibility                                | Key Technologies |
|------------|-----------------------------------------------|----------------|
| Frontend   | UI, 3D Visualization, State Management       | Reat, Vite, three.js |
| Backend    | API control, Business Logic, Data Persistence | Node.js/Express, TypeScript, MongoDB |
| Execution  | Asynchronous task processing, slicing, printing | Redis, Cura Engine, OctoPrint |

### Deployment Environment

All backend and execution services are **containerized with Docker** and orchestrated using **Docker Compose** to ensure easy deployment and environment consistency across development and production. Cloud services (i.e., AWS S3) are used for large file storage.

### System Components

#### Frontend Module
* **Goal:** Provide a seamless and responsive User Experience (UX) for model management and print control.
* **Components:** 3D Display (three.js), Pages & UI Components, Global State Context (session, job status).

#### Backend Service Module
* **Goal:** Manage system logic, data integrity, and routing/authentication.
* **Components:** Routes & Middleware (API, auth), Controllers (data coordination), Service Layer (core business logic: user, file, job management).
* **Persistence:** MongoDB.

#### Asynchronous Execution Module
* **Goal:** Decouple time-consuming, resource-intensive processes (slicing, printing) from the core API thread.
* **Components:** Redis Queue (task brokerage), Worker Process (task consumption), Cura Engine (slicing execution), OctoPrint (remote printer control).

#### Information Architecture & Data Flow

| Step | Action & Components Involved | Description |
|------|-----------------------------|-------------|
| 1 | **Upload & Edit:** Frontend | User uploads 3D model, temporarily stored in **Frontend cache** for preview and editing. Metadata is prepared but not yet persisted to backend. |
| 2 | **Slicing Task (Queued):** Frontend → Service → Redis Queue | When requested by Frontend, Service pushes slicing job to the **Redis Queue**. Jobs are queued for **sequential processing** and load balancing. |
| 3 | **G-code Generation:** Worker → Cura Engine | **Worker** retrieves slicing task from the queue, executes **Cura Engine** to generate G-code. Output is stored loacally. |
| 4 | **Add to Cart / Create Product:** Service → AWS & MongoDB | User adds sliced model to cart. Local G-code file is now uploaded to **AWS**. Service creates product data (including AWS G-code path) and stores it in **MongoDB**, then deletes local G-code files. |
| 5 | **Checkout & Order:** Frontend → Backend → MongoDB | User completes checkout. Controller generates final order based on selected products and stores it in **MongoDB**. |
| 6 | **Print Command (Queued):** Service → Redis Queue | Service pushes print job (referencing product ID) to the **Redis Queue**. Queuing allows multiple print jobs to be managed **concurrently** without conflicts. |
| 7 | **Print Execution:** Worker → OctoPrint API | **Worker** picks up print job from the Redis queue and sends G-code to the 3D printer via **OctoPrint API** using **Axios**. This handles printer control, execution, and job management. |
| 8 | **Monitor & Real-Time Progress:** Worker → BullMQ + Redis → Frontend | Worker polls OctoPrint job status. Progress is published to **BullMQ** for backend tracking and to **Redis Pub/Sub** for real-time updates via **Socket.IO**. Updates are persisted in **MongoDB** and displayed live on the Frontend. |



---

## 1.3 Legal & Competition Analysis

### 1.3.1 Open Source & Licenses
**Frontend Libraries:**
| Library | License | Purpose |
|---------|---------|---------|
| React | MIT | UI framework |
| Vite | MIT | Build tool and dev server |
| TypeScript | Apache 2.0 | Type-safe development |
| Tailwind CSS | MIT | Utility-first styling |
| React Router DOM | MIT | Client-side routing |
| three.js | MIT | 3D model rendering |
| Framer Motion | MIT | Animation library |
| GSAP | Standard/Business | Animation library |
| Lucide React | ISC | Icon library |
| React Colorful | MIT | Color picker component |
| @react-three/fiber | MIT | React renderer for three.js |
| @react-three/drei | MIT | Useful helpers for react-three-fiber |

**Backend Libraries:**
| Library | License | Purpose |
|---------|---------|---------|
| Express | MIT | Web framework |
| TypeScript | Apache 2.0 | Type-safe development |
| Mongoose | MIT | MongoDB object modeling |
| MongoDB | SSPL | Database |
| Redis | BSD 3-Clause | In-memory data store |
| BullMQ | MIT | Job queue library |
| ioredis | MIT | Redis client |
| JWT (jsonwebtoken) | MIT | JSON Web Token creation |
| bcryptjs | MIT | Password hashing |
| Multer | MIT | File upload middleware |
| Axios | MIT | HTTP client |
| CORS | MIT | Cross-Origin Resource Sharing |
| Dotenv | BSD 2-Clause | Environment variable management |
| Stripe | MIT | Payment processing |
| Socket.IO | MIT | Real-time communication |
| Express Rate Limit | MIT | Rate limiting middleware |
| AWS SDK (S3) | Apache 2.0 | AWS S3 cloud storage |
| Nodemailer | MIT | Email sending |

**Third-Party Services & Engines:**
| Service | License | Purpose |
|---------|---------|---------|
| Cura Engine | AGPL v3 | 3D model slicing |
| OctoPrint API | AGPL v3 | Printer control & monitoring |
| SketchFab API | Proprietary | 3D model gallery |

### 1.3.2 Whether our project will be open sourced
**No.** Our project will not be open sourced because:
- It contains proprietary business logic and customer data management features
- Integration with third-party APIs (AWS, Stripe, OctoPrint) requires confidential credentials
- The platform is designed as a commercial product with potential monetization through printing services
- However, we acknowledge and respect all open-source dependencies and their respective licenses


### 1.3.3 Protection Against Copying
- **Proprietary Code:** Core business logic, user management, and order processing are proprietary
- **API Key Management:** All sensitive credentials stored in `.env` files and not committed to version control
- **Database Encryption:** Passwords hashed using bcryptjs before storage
- **JWT Authentication:** All endpoints protected with JWT token validation

### 1.3.4 Competition Analysis
**Competitors:**
- **Thingiverse**
  - Strengths:
    - Large community base and extensive model library
  - Weaknesses:
    - Limited printing integration and fragmented workflow

- **OctoPrint**
  - Strengths:
    - Powerful printer control capabilities
  - Weaknesses:
    - Only handles printing, no design/upload capabilities, and requires local network setup

- **Prusa Slicer**
  - Strengths:
    - Advanced slicing features and high-quality output
  - Weaknesses:
    - Desktop-only application; users must manually generate G-code, transfer files to printer storage, and initiate prints manually

- **Creality Print**
  - Strengths:
    - Cloud-based slicing, integrated with Creality printers, and user-friendly interface
  - Weaknesses:
    - Limited to Creality hardware, users must own specific Creality printer models, requires local network connection (LAN) setup, and proprietary ecosystem

**Our Advantages:**
- **Platform Strengths (Technical & Architecture):**
   - **Unified Platform:** All-in-one solution enabling seamless upload-to-print workflow with automated slicing, queuing, and printing without manual intervention or tool switching
   - **Cloud-Based:** Accessible anywhere, not limited to desktop applications
   - **Hardware Agnostic:** Works with any OctoPrint-enabled printer, not locked to specific manufacturers or models

- **User Benefits (Experience & Accessibility):**
   - **No Hardware Required:** Users only need model files to upload from anywhere; no need to own or manage a 3D printer
   - **User-Friendly Interface:** Intuitive 3D preview and drag-and-drop upload for beginners
   - **Abstracted Complexity:** Users don't need to understand printer configuration, network setup, or technical printing details—they focus only on model design and specifications


### 1.3.5 Borrowed Code Declaration

**Frontend:**  
We borrowed code from:
- [repo link] — what part + why  
- [repo link] — what part + why  
*Instructor approval obtained where necessary.*

**Backend:**  
We did **not borrow** significant code from external repositories. Some implementation was assisted by AI code generation tools to accelerate development, including:
- Authentication and JWT token handling
- Email verification workflows
- MongoDB query patterns and Mongoose schemas
- Error handling middleware
- API route structure and controller patterns

All AI-generated code was thoroughly reviewed, tested, and integrated to ensure code quality, security, and alignment with project requirements.

---

# 2. Implementation & Features

## 2.1 Front-end

Our frontend is built with **React**, **Vite**, and **TypeScript**, designed to provide a seamless, interactive user experience for 3D model management, visualization, and order processing.

---

### Architecture Overview

| Module | Responsibility | Key Technologies |
|--------|----------------|----------------|
| **Pages & Routing** | Main application routes and page layouts for upload, model customization, checkout, user profile, and job tracking | React Router, TypeScript |
| **Components** | Reusable UI components including 3D viewer, navigation, gallery, cart drawer, and form controls | React, Tailwind CSS |
| **State Management** | Global state for user authentication, shopping cart, and UI states | React Context API |
| **3D Visualization** | Real-time 3D model preview and interaction | three.js, STL file parsing |
| **Styling & Design** | Responsive, modern UI with animations and transitions | Tailwind CSS, custom CSS animations |
| **API Communication** | Async data fetching and real-time updates from backend | Fetch API, Socket.IO |

---

### Key Features & Components

**Authentication & User Management**
- User registration and login with JWT token storage
- Email verification workflow
- Protected routes with authentication middleware
- User profile page for managing saved addresses

**3D Model Management**
- Upload STL files with drag-and-drop support
- Real-time 3D model preview using three.js
- Interactive model manipulation (rotate, zoom, pan)
- Model estimation with dynamic pricing based on volume and material

**Shopping Cart & Checkout**
- Add/remove items from cart with persistent storage
- Cart drawer for quick item review
- Multi-step checkout process with address management
- Save and auto-populate user addresses from previous orders
- Order confirmation with success modal

**Gallery & Product Display**
- Interactive infinite menu gallery using WebGL
- Showcase of pre-designed models and services
- Responsive image gallery with loading states

**Real-time Features**
- Live job status tracking via Socket.IO
- Real-time print progress updates
- Loading animations and error handling
- Toast notifications for user feedback

**Responsive Design**
- Mobile-first approach with Tailwind CSS
- Adaptive layouts for desktop, tablet, and mobile
- Smooth animations and transitions
- Loading page with Sketchfab 3D model embed for first-time visitors

---

### Routes & Pages

| Route | Purpose | Key Features |
|-------|---------|-------------|
| `/` | Landing page | Hero section with 3D model, services overview, gallery, FAQ |
| `/upload` | Model upload & customization | STL upload, 3D preview, estimate pricing, add to cart |
| `/model-upload/:uid` | Print customization & order | 3D visualization, material/size selection, checkout option |
| `/checkout` | Order completion | Address management, order summary, payment confirmation |
| `/profile` | User dashboard | Saved addresses, order history, account settings |
| `/signup` / `/login` | Authentication | User registration and login forms |
| `/verify-email` | Email verification | Token validation and account activation |
| `/jobs/:jobId` | Job tracking | Real-time print job status and progress monitoring |

---

### State Management

**Authentication Context**
- Stores user information and JWT token
- Handles login/logout flow
- Protects routes based on authentication status

**Cart Context**
- Manages shopping cart items
- Handles add/remove/update operations
- Persists cart state to localStorage
- Integrates with checkout workflow

**UI Context**
- Controls modal and drawer visibility
- Manages loading states and notifications
- Handles form validation states

---

### Novel Features

- **WebGL Gallery with InfiniteMenu:** Custom infinite scrolling 3D menu system using WebGL for immersive product browsing
- **Real-time 3D Preview:** Instant STL file visualization with three.js for immediate feedback during model customization
- **Automatic Address Population:** Smart address management that auto-fills previous addresses and user registration email
- **Integrated Loading Experience:** First-time visitor Sketchfab 3D model embed for engaging onboarding
- **Seamless Upload-to-Checkout Flow:** One-click checkout from model upload page that automatically adds item to cart

---

### Technologies & Dependencies

- **React 18+** — UI framework
- **Vite** — Fast build tool and development server
- **TypeScript** — Type-safe development
- **Tailwind CSS** — Utility-first styling
- **React Router** — Client-side routing
- **three.js** — 3D model rendering
- **Socket.IO Client** — Real-time communication

---

## 2.2 Back-end

Our backend is built with **Node.js/Express** and **TypeScript**, designed to be modular, scalable, and maintainable. It handles API requests, business logic, database operations, asynchronous tasks, and printer control.

---

### Architecture Overview


| Module | Responsibility | Key Technologies |
|--------|----------------|----------------|
| **API / Routes** | Expose RESTful endpoints for users, auth, models, slicing, cart, orders, addresses, upload, and print. Includes **middlewares**: `auth` (JWT validation), `limiter` (rate limiting), and `upload` (file handling via multer) | Express, TypeScript, multer |
| **Service Layer** | Core business logic: validation, job creation, G-code management, order processing | TypeScript |
| **Database** | Persistent storage for users, models, G-code, orders, and job metadata | MongoDB |
| **Asynchronous Execution** | Task queue for slicing and print jobs, slice/print workers pick up from different queues and execute accordingly | Redis + BullMQ, Cura Engine, Docker |
| **Printer Control** | Handles actual printer communication and real-time status updates via **OctoPrint API** | Axios, Socket.IO |
| **Deployment** | Containerized environment | Docker Compose |


---

## Routes & Main Functionalities

**User Management (`/users`)**  
- `GET /users/` - Get all users in database
- `POST /users/` - Create a new user
- `POST /users/login` - User login

**Authentication (`/auth`)**
- `GET /auth/verify-email` - Email verification via secure token
- `POST /auth/resend-verification-email` - Re-send verification email to user

**3D Models (`/models`)**  
- `GET /models/` - List and view models from SketchFab API
- `GET /models/refesh` - Refresh models being displayed

**File Upload (`/upload`)**  
- `POST /upload/` - Fetch model files from frontend cache and save it locally before slicing

**Slicing (`/slice`)**  
- `POST /slice/` - Submit slicing jobs to the BullMQ queue
- `GET /slice/job/:jobId` - Track job progress and status

**Cart Management (`/cart`)**  
- `POST /cart/add` – Add items to cart (supports thumbnail upload)
- `GET /cart/` – View cart contents
- `POST /cart/remove` – Remove a specific item
- `POST /cart/clear` – Clear all items
- `POST /cart/select` – Select/deselect items for checkout

**Orders (`/orders`)**  
- `POST /orders/create` - Checkout and order creation  
- `POST /orders/pay` - Pay for an order
- `DELETE /orders/pay` - Cancel an order

**Address Management (`/addresses`)**  
- `POST /addresses/add` - Add address for an order
- `GET /addresses/` - Get all addresses
- `PUT /addresses/:addressId` - Edit an address by ID
- `DELETE /addresses/:addressId` - Delete an address by ID

**Print Jobs (`/print`)**  
- `POST /print/` - Submit printing jobs to the BullMQ queue
---

## Authentication & Security

- **Password Storage:** Hashed in MongoDB  
- **Email Verification:** Token generated, hashed, stored, and emailed  
- **Login & JWT:** Authenticated users receive signed JWT  
- **Protected Routes:** JWT validated for each request  

---

## Asynchronous Execution
**Slicing Queue:**  
1. Service pushes model to **Redis / BullMQ**  
2. Worker executes **Cura Engine** → generate G-code → store locally
3. Frontend polls job status via API (`GET /slice/:jobId`)  

**Print Queue:**  
1. Service pushes print job to **Redis / BullMQ** 
2. Worker retrieves job → sends G-code via **OctoPrint API** using Axios  
3. Worker monitors progress → Job progress published via Redis → Socket.IO → Frontend  
4. MongoDB updated with real-time status  

---

## Integration with Third-Party Services

- **AWS S3:** Store models & G-code  
- **MongoDB:** User, model, order, job metadata  
- **Redis + BullMQ:** Asynchronous task queues
- **Cura Engine**: Generate G-code from 3D models 
- **OctoPrint API:** Printer control & status monitoring
- **SketchFab API:** Fetch and display 3D models in the frontend

---

## Deployment & Automation

- **Docker Compose:** Manages all services including:  
  - `mongo` for database storage  
  - `redis` for task queue  
  - `api` as the backend server  
  - `slicer` service running Cura Engine to generate G-code  
  - `print-worker` service handling print jobs via OctoPrint API  
- Service dependencies ensure correct startup order (`api` depends on `mongo`, `redis`, `slicer`)  
- Mounted volumes persist uploads and definitions across containers  
- Environment variables configure JWT, database URIs, Redis URL, Email server, AWS config, printer API keys
- `docker compose up` to start all services

---

## Backend Features List

- User registration/login with JWT and email verification  
- CRUD for users, addresses, products, and orders
- File upload with frontend caching and S3 storage  
- Slicing pipeline with Redis queue and Cura Engine  
- Cart and order management integrated with G-code storage  
- Print job queue with OctoPrint API execution  
- Real-time job progress via Socket.IO and Redis Pub/Sub  
- Docker Compose deployment for reproducibility  
---

# 3. Quick Start

## 3.1 Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- Git
- MongoDB (Docker auto-initialize)
- Redis (Docker auto-initialize)

## 3.2 Clone the Repository
```bash
git clone <repository-url>
cd course-project-guthib
```

## 3.3 Configure Environment Variables

### Backend Environment (server/.env)
```bash
# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRY=7d

# Database
MONGO_URI=mongodb://localhost:27017/course_project_db

# Redis
REDIS_URL=redis://redis:6379


# Mailtrap Sandbox Configuration
BASE_URL=http://localhost:4000
NODE_ENV=development
EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_email_user
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@cr3oapp.com

# sketchfab API Key
SKETCHFAB_USER_ID=your_sketchfab-user_id
SKETCHFAB_TOKEN=your_sketchfab_token

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-southeast-1
AWS_S3_BUCKET=your-bucket-name

# OctoPrint API
OCTOPRINT_API_KEY=your_octoprint_api_key
OCTOPRINT_BASE_URL=http://octopi.local

# Server Port
PORT=4000

# Frontend URL (CORS)
CLIENT_ORIGIN=http://localhost:5173
```

## 3.4 Install Backend Dependencies
```bash
cd server
npm install
```

## 3.5 Install Frontend Dependencies
```bash
cd client
npm install
```

## 3.6 Initialize Docker Services
```bash
# From project root directory
docker compose up -d --build
```

**This will start:**
- MongoDB (port 27017)
- Redis (port 6379)
- Backend API (port 4000)
- Slicer (Cura Engine)
- Print Worker (OctoPrint integration)

**Verify services are running:**
```bash
docker compose ps
```

## 3.7 Start Frontend Development Server
```bash
cd client
npm run dev
```

Frontend will be available at: **http://localhost:5173**
**Better to use Chrome and IE, Firefox browser might got WGL problems**

## 3.8 Verify Installation

1. **Check Backend API:**
   ```bash
   curl http://localhost:4000/health
   ```

2. **Check Frontend:**
   Open browser → http://localhost:5173

3. **Check Docker Services:**
   ```bash
   docker compose logs -f api
   docker compose logs -f slicer
   docker compose logs -f print-worker
   ```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port already in use | Change port in docker-compose.yml or `.env` |
| MongoDB connection failed | Verify `MONGO_URI` in `.env` and check `docker compose ps` |
| Redis connection failed | Ensure Redis is running: `docker compose logs redis` |
| S3 upload fails | Verify AWS credentials and bucket permissions |
| Cura Engine errors | Check slicer logs: `docker compose logs slicer` |
| OctoPrint connection fails | Verify `OCTOPRINT_API_KEY` and `OCTOPRINT_BASE_URL` |

---

## Useful Commands

```bash
# View all logs
docker compose logs -f

# Stop all services
docker compose down

# Rebuild images
docker compose up -d --build

# Clean up volumes (WARNING: deletes data)
docker compose down -v

# Access MongoDB shell
docker compose exec mongo mongosh -u admin -p password

# Access Redis CLI
docker compose exec redis redis-cli

# Rebuild frontend
npm run build

# Start production build
npm run preview
```

---

## Next Steps
1. Register a new user at http://localhost:5173/register (testing username: 321@gmail.com; password: 654321)
2. Upload a 3D model (STL format)
3. Configure slicing parameters
4. Add to cart and create order
5. Submit print job via OctoPrint