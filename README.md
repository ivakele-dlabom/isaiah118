<div align="center">

# Isaiah118

**A distraction-free scripture workspace for reading the Bible, comparing cross references, and discussing individual verses.**

![Java](https://img.shields.io/badge/Java-25-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.1-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

</div>

---

## Overview

Isaiah118 is a full-stack web application for studying scripture. Readers can browse the King James Version (other tranlation to come) book by book, open any verse to see community-curated **cross references**, and join a **verse-level discussion** with threaded replies and likes.

The project is split into a React single-page application and a stateless Spring Boot REST API backed by MySQL. It ships with Docker support, so the web tier and API can run on a single server while the database lives on a separate host (for example, Amazon RDS).

## Features

### Reading
- Browse all 66 books of the KJV by book, chapter, and verse.
- Deep-linkable verse URLs (`/kjv/:book/:chapter/:verse`) that work with browser history and refresh.
- Responsive layout with a collapsible sidebar.

### Cross references
- View the passages related to any verse, with a connection type, confidence level, and theme tags.
- Add your own cross reference to a single verse or a verse range.
- Vote references up or down. Voting the same way twice removes your vote, and switching direction updates the total correctly.
- Sort and search references.
- One reference per user per verse range. Submitting the same range again updates it instead of creating a duplicate.

### Discussion
- Comment on any verse.
- Reply to comments (threaded) and like them.
- Paginated loading, with cursor support (`afterId`) for newly posted comments.

### Accounts and security
- Sign up and log in with email and password. Passwords are hashed with BCrypt.
- Email verification by a time-limited token (24 hours) sent through SMTP, rendered from a Thymeleaf HTML template.
- Stateless JWT authentication.
- Reading is public. Writing (comments, cross references, votes, likes) requires a login.
- Per-client **rate limiting** on the API (details below).

## Architecture

```
                         Internet
                            |
                      port 80 / 443
                            |
                 +----------v-----------+
                 |    web  (nginx)      |  serves the React build
                 |                      |  proxies /api/* to the backend
                 +----------+-----------+
                            |  private Docker network
                 +----------v-----------+
                 |  backend (Spring)    |  REST API, JWT auth,
                 |  Java 25             |  rate limiting, email
                 +----------+-----------+
                            |  JDBC (TLS recommended)
                 +----------v-----------+
                 |  MySQL 8.4           |  separate database server
                 +----------------------+
```

Key design decisions:

- **Single public origin.** nginx serves the site and forwards `/api/` to Spring Boot, so the browser talks to one address. No CORS configuration is needed in production, and the frontend has no hard-coded API host.
- **Stateless backend.** Authentication uses signed JWTs, so there are no server-side sessions and the API can be restarted freely.
- **Backend is never exposed directly.** Only nginx publishes a port. The API is reachable only over the private Docker network.
- **External database.** The compose file does not start a database. The backend connects to whatever `DB_URL` points at, so you can use a managed MySQL service.
- **Secrets stay out of the image and out of git.** All configuration is read from environment variables (`.env` is git-ignored).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router 7, TanStack Query, React Hook Form, Zod |
| UI | Tailwind CSS 4, shadcn/ui components on Base UI and Radix primitives, Lucide icons, Geist font |
| Backend | Java 25, Spring Boot 4.1 (Web, Security, Data JPA, Validation, Mail, Thymeleaf) |
| Auth | JSON Web Tokens (jjwt), BCrypt password hashing |
| Rate limiting | Bucket4j token buckets, Caffeine cache |
| Database | MySQL 8.4, Hibernate / JPA |
| Delivery | Docker multi-stage builds, Docker Compose, nginx |

## Project structure

```
.
├── backend/backend/                Spring Boot API
│   └── src/main/java/com/takemybible/backend/
│       ├── controller/             REST controllers (auth, kjv, comment, cross_reference)
│       ├── service/                Business logic (users, comments, cross references, email)
│       ├── repository/             Spring Data JPA repositories
│       ├── entity/                 JPA entities (User, Verse, Comment, CrossReference, ...)
│       ├── dto/                    Request and response objects
│       ├── security/               SecurityConfig, JwtAuthFilter, JwtUtil, RateLimitFilter
│       └── utils/                  Email verification token
├── frontend/                       React application
│   ├── nginx.conf                  Static hosting and /api reverse proxy
│   └── src/
│       ├── api/                    Typed API calls and query keys
│       ├── components/             Reader, comments, cross references, UI primitives
│       ├── contexts/               Auth, navigation, selection, and modal state
│       ├── hooks/                  Data-fetching hooks (TanStack Query)
│       └── pages/                  Landing, login, signup
├── database/
│   ├── migration/                  Schema SQL
│   └── seed/                       Bible text and cross reference data (see its README)
├── docker-compose.yml              Web + backend stack
├── .env.example                    Template for required configuration
├── DOCKER.md                       Running with Docker
├── AWS_DEPLOYMENT.md               Step-by-step AWS deployment guide
├── RATE_LIMITING.md                How rate limiting works and how it was built
└── ENDPOINT_PROTECTION_GUIDE.md    Access model and endpoint hardening notes
```

## API overview

All endpoints live under `/api`. Responses are JSON.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/signup` | Public | Create an account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |
| `POST` | `/api/auth/email/verification` | Public | Send a verification email |
| `POST` | `/api/auth/email/verify` | Public | Confirm an email address with a token |
| `GET` | `/api/kjv/books` | Public | List all books |
| `GET` | `/api/kjv/books/{bookId}/chapters` | Public | List chapters in a book |
| `GET` | `/api/kjv/books/{bookId}/chapters/{chapter}/verses` | Public | Verses of a chapter |
| `GET` | `/api/kjv/verses/{bookId}/{chapter}/{verse}` | Public | A single verse |
| `GET` | `/api/kjv/cross-references/{book}/{chapter}/{verse}` | Public | Cross references for a verse |
| `POST` | `/api/kjv/cross-references/new` | Login | Create or update a cross reference |
| `POST` | `/api/cross-reference/vote/{id}/{value}` | Login | Vote `1` or `-1` on a cross reference |
| `GET` | `/api/comments/verse/{verseId}` | Public | Paginated comments for a verse |
| `POST` | `/api/comments/post` | Login | Post a comment |
| `POST` | `/api/comments/reply` | Login | Reply to a comment |
| `POST` | `/api/comments/likes/create/{commentId}` | Login | Like a comment |

Protected endpoints expect the header `Authorization: Bearer <token>`.

## Security

- **Default deny.** Spring Security permits only the explicitly public routes above. Every other request needs a valid token.
- **Password storage.** BCrypt hashes. Plain-text passwords are never stored or logged.
- **Input validation.** Bean Validation on request bodies, such as the cross reference verse range.
- **Rate limiting.** A servlet filter applies a token bucket per client.

  | Group | Applies to | Keyed by | Default limit |
  |---|---|---|---|
  | Auth | Login and signup | IP address | 5 / minute |
  | Write | Other non-`GET` requests | User id | 30 / minute |
  | Read | `GET` requests | IP address | 300 / minute |

  Requests over the limit receive `429 Too Many Requests` with a `Retry-After` header. Limits are configurable in `application.properties`. See [RATE_LIMITING.md](RATE_LIMITING.md).
- **Real client IP behind a proxy.** The backend honors `X-Forwarded-For` from nginx, so limits apply per visitor and not per proxy.
- **Secrets.** JWT secret, database credentials, and SMTP credentials come from environment variables only.

## Getting started

### Prerequisites

- Docker with the Compose plugin, **or** JDK 25, Node.js 20+, and a MySQL 8.4 server for local development
- A MySQL database the backend can reach
- An SMTP account (the default configuration uses Gmail with an app password) for email verification

### 1. Configure

```powershell
Copy-Item .env.example .env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `DB_URL` | JDBC URL, e.g. `jdbc:mysql://host:3306/takemybible?sslMode=REQUIRED&serverTimezone=UTC` |
| `DB_USERNAME`, `DB_PASSWORD` | Database credentials |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `JWT_EXPIRATION` | Token lifetime in milliseconds (default `86400000`, 24 hours) |
| `SITE_URL` | Public address of the site, used for CORS |
| `HTTP_PORT` | Port nginx publishes (default `80`) |
| `BACKEND_MEM_LIMIT` | Memory limit for the API container (default `768m`) |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP credentials for verification emails |

Generate a JWT secret in PowerShell:

```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

### 2. Load the Bible data

Hibernate creates the tables on first start, but the Bible text and cross references must be imported. Export and import steps are in [`database/seed/README.md`](database/seed/README.md).

### 3. Run with Docker

```powershell
docker compose up -d --build
```

Open `http://localhost`. More commands are in [DOCKER.md](DOCKER.md).

### Local development (without Docker)

Backend (reads variables from a `.env` file in the working directory, or from the environment):

```powershell
cd backend\backend
.\mvnw.cmd spring-boot:run
```

Set `SERVER_PORT` to match the proxy target in `frontend/vite.config.ts` (`9090` by default).

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to the backend, mirroring what nginx does in production. Other scripts: `npm run build` (type-check and production build) and `npm run lint`.

## Deployment

[AWS_DEPLOYMENT.md](AWS_DEPLOYMENT.md) walks through deploying the web and API containers to EC2 with the database on Amazon RDS in a separate security group. It covers networking, TLS to the database, seeding data, and updates. Add HTTPS before exposing the site to real users.

## Documentation

| Document | Contents |
|---|---|
| [DOCKER.md](DOCKER.md) | Running and operating the Docker stack |
| [AWS_DEPLOYMENT.md](AWS_DEPLOYMENT.md) | Deploying to AWS with an external database |
| [RATE_LIMITING.md](RATE_LIMITING.md) | Rate limiting design and implementation |
| [ENDPOINT_PROTECTION_GUIDE.md](ENDPOINT_PROTECTION_GUIDE.md) | Public versus authenticated access model |
| [database/seed/README.md](database/seed/README.md) | Exporting and importing the Bible data |

## Roadmap

- [ ] Show a friendly message in the UI when the API returns `429 Too Many Requests`
- [ ] Support multiple Bible versions, with a version picker
- [ ] Query verses and cross references by the selected version
- [ ] Versioned database migrations
- [ ] Loading skeletons
- [ ] Improved responsive behavior across screen sizes

## Contributing

Issues and pull requests are welcome. For larger changes, open an issue first to discuss the approach.

## License

No license has been specified yet. Add a `LICENSE` file to state how others may use this code.
