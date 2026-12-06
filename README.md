# Multi-Currency Ledger UI & OAuth2 BFF Gateway

A full-stack **Treasury & Payment Portal** implementing the **Backend-for-Frontend (BFF)** security pattern with **Keycloak 26 (OAuth2 / OIDC)**, **Spring Cloud Gateway MVC (Java 21)**, and a modular **React + TypeScript + Bootstrap 5** frontend. Designed as the edge security and user interface layer for the [Multi-Currency Payment & Double-Entry Ledger Service](https://github.com/danielstanculescu/multi-currency-ledger).

---

## Architecture & BFF Security Flow

To eliminate XSS token-theft risks in the browser, the React SPA never stores or handles raw JWTs. Instead, all authentication and token management live server-side inside **Spring Cloud Gateway**:

```text
React SPA (Vite + TypeScript + Bootstrap 5 — Port 5173)
       │  (HttpOnly JSESSIONID Cookie — Zero tokens in localStorage)
       ▼
Spring Cloud Gateway MVC BFF (Java 21 — Port 8081)
       ├──▶ Keycloak 26 OIDC Provider (Port 8180 — ledger-realm)
       │      └── Issues JWTs with Realm Roles: ADMIN, USER
       └──▶ Core Double-Entry Ledger Service (Port 8080 — profile: secured)
              └── Attaches Authorization: Bearer <JWT> via TokenRelay filter
```

---

## Key Capabilities & Role-Based Access Control (RBAC)

* **OAuth2 Authorization Code Flow & OIDC Logout:** Seamless login and single sign-out via Keycloak (`ledger-realm`), exposing only safe session metadata (`username`, `subject`, `roles`) through `/bff/me`.
* **Role-Based Views (`ADMIN` vs. `USER`):**
    * **`USER` (`alice` / `alice`):** Opens personal `CHF`, `EUR`, and `USD` accounts, views personal balances, and initiates idempotent same-currency or cross-currency transfers.
    * **`ADMIN` (`admin` / `admin`):** Views all system accounts across users (including internal sharded FX liquidity clearing accounts) and inspects the **Global Double-Entry Journal Audit Log** showing every balanced `DEBIT` and `CREDIT` posting.
* **Client-Side Idempotency Protection:** Automatically attaches a unique `crypto.randomUUID()` `Idempotency-Key` header to every payment submission.
* **Modular Frontend Architecture:** Clean separation across `types/` (domain contracts), `api/` (centralized `fetch` client with `credentials: 'include'`), and `components/` (`Navbar`, `LoginCard`, `CreateAccountForm`, `TransferForm`, `AccountsTable`, `JournalEntriesTable`).

---

## Tech Stack

* **Frontend:** React 19, TypeScript, Vite, Bootstrap 5
* **API Gateway (BFF):** Java 21 LTS (Virtual Threads), Spring Boot 4.2.0, Spring Cloud Gateway Server WebMVC, Spring Security OAuth2 Client
* **Identity & Access Management:** Keycloak 26 (Dockerized with declarative `ledger-realm.json` auto-import)

---

## Repository Structure

```text
multi-currency-ledger-ui/
├── docker-compose.yml          # Keycloak 26 container with realm auto-import
├── keycloak/
│   └── ledger-realm.json       # Pre-configured client, roles (ADMIN, USER), and test users
├── ledger-gateway/             # Spring Cloud Gateway MVC BFF (port 8081)
└── ledger-ui/                  # Modular React + TypeScript + Bootstrap 5 SPA (port 5173)
```

---

## Running the Full Stack Locally

### 1. Start Core Ledger Infrastructure & Backend (Port `8080`)
From the [`multi-currency-ledger`](https://github.com/danielstanculescu/multi-currency-ledger) repository, start PostgreSQL, Redis, and Kafka, then boot the core service with the `secured` profile:
```bash
docker compose up -d
mvn spring-boot:run -Dspring-boot.run.profiles=secured
```

### 2. Start Keycloak Identity Provider (Port `8180`)
From this repository root (`multi-currency-ledger-ui`):
```bash
docker compose up -d
```

### 3. Start Spring Cloud Gateway BFF (Port `8081`)
```bash
cd ledger-gateway
./mvnw spring-boot:run
```

### 4. Start React Frontend (Port `5173`)
```bash
cd ledger-ui
npm install
npm run dev
```

### 5. Demo Credentials
Open **`http://localhost:5173`** and sign in with either pre-configured Keycloak account:
* **Standard User (`ROLE_USER`):** `alice` / `alice`
* **System Administrator (`ROLE_ADMIN`):** `admin` / `admin`
