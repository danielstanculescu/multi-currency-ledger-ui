# Multi-Currency Ledger UI & OAuth2 BFF Gateway

A full-stack **Treasury & Payment Portal** implementing the **Backend-for-Frontend (BFF)** security pattern with **Keycloak 26 (OAuth 2.1 / OIDC)**, **Spring Cloud Gateway MVC (Java 21)**, and a modular **React + TypeScript + Bootstrap 5** frontend. Built as the edge identity, authorization, and treasury dashboard layer for the [Multi-Currency Payment & Double-Entry Ledger Service](https://github.com/danielstanculescu/multi-currency-ledger).

---

## Banking Security & BFF Architecture (FINMA / FAPI Aligned)

Designed around three core financial-grade identity principles:

1. **Zero Credential Exposure (PCI-DSS / FINMA Isolation):** Neither the React SPA nor the core Spring Boot ledger ever handles passwords, PINs, or MFA secrets, and zero JWTs are stored in browser `localStorage` or `sessionStorage`. All authentication happens inside **Keycloak**, while **Spring Cloud Gateway** maintains a server-side `HttpOnly` session (`JSESSIONID`) and relays short-lived `RS256` Bearer tokens downstream via `TokenRelay`.
2. **OAuth 2.1 + PKCE (`S256`) as Glue, Multi-Factor Auth as Factor:** Every login redirect enforces **PKCE (`S256`)** and short-lived **5-minute access tokens**. Keycloak enforces a **12+ character complexity policy** and **mandatory TOTP Authenticator / WebAuthn Passkey enrollment** before issuing tokens.
3. **Separation of Retail Customers vs. Internal Bank Admins (Identity Federation):**
  * **Retail / Corporate Customers (`ROLE_USER`):** Self-register directly into `ledger-realm` with automatic `USER` role provisioning, isolated to viewing and debiting only their own accounts (`ownerSubject == jwt.sub`).
  * **Internal Treasury Administrators (`ROLE_ADMIN`):** Authenticate via **OIDC Identity Federation (`corporate-sso`)** brokered to a dedicated corporate staff realm (`corporate-staff-idp`), automatically mapped to `ADMIN` for global account oversight and double-entry audit log inspection.
4. **Isolated Identity Persistence (`keycloak_db` vs. `ledger_db`):** Keycloak persists registered user profiles, Argon2id password hashes, TOTP MFA secrets, and federated OIDC broker mappings in a dedicated **PostgreSQL 16** database (`keycloak_db`) backed by a named Docker volume (`keycloak_pg_data`). The core banking ledger (`ledger_db`) remains completely decoupled and stores only opaque `sub` subject identifiers.

```text
React SPA (Vite + TypeScript + Bootstrap 5 — Port 5173)
       │  (HttpOnly JSESSIONID Cookie — Zero tokens in browser storage)
       ▼
Spring Cloud Gateway MVC BFF (Java 21 + PKCE S256 — Port 8081)
       ├──▶ Keycloak 26 IAM (Port 8180 — ledger-realm + PostgreSQL)
       │      ├── Retail Customers: Self-Registration + Mandatory TOTP / WebAuthn MFA ──▶ ROLE_USER
       │      └── Corporate Staff SSO: Federated OIDC Broker (corporate-staff-idp) ───▶ ROLE_ADMIN
       └──▶ Core Double-Entry Ledger Service (Port 8080 — profile: secured)
              └── Receives Authorization: Bearer <JWT> via TokenRelay filter
```

---

## Treasury Dashboard & Frontend Features

* **Executive KPI Summary Cards (`SummaryCards.tsx`):** Displays real-time visible customer account counts, aggregated customer liquidity grouped by currency (`CHF`, `EUR`, `USD`) in Swiss locale formatting, and total settled journal entries for Administrators.
* **Idempotent Payment & Single-Source-of-Truth FX Console (`TransferForm.tsx`):**
  * Automatically attaches a unique `crypto.randomUUID()` `Idempotency-Key` header on every transfer submission.
  * Queries **`GET /api/v1/fx/quote`** (debounced) so UI conversion previews match the backend's Redis-cached `BigDecimal` (`RoundingMode.HALF_EVEN`) settlement rates with zero duplicated rate tables.
* **Interactive Search, Filtering & Audit Views (`AccountsTable.tsx`, `JournalEntriesTable.tsx`):**
  * Filter accounts by owner label, account UUID, or currency (`ALL`, `CHF`, `EUR`, `USD`), with an Admin toggle to show or hide internal 16-shard `FX_CLEARING_*` liquidity accounts.
  * Admin-only **Global Double-Entry Journal Audit Log** searchable by description, Journal ID, or `Idempotency-Key`, displaying balanced `DEBIT` and `CREDIT` postings.

---

## Repository Structure

```text
multi-currency-ledger-ui/
├── .env.example                     # Required environment variables template
├── docker-compose.yml               # Keycloak 26 + PostgreSQL 16 identity store
├── keycloak/
│   └── ledger-realm.json            # PKCE client, password policy, TOTP MFA & default USER role
├── ledger-gateway/                  # Spring Cloud Gateway MVC BFF (Java 21, port 8081)
└── ledger-ui/                       # Modular React + TypeScript + Bootstrap 5 SPA (port 5173)
    └── src/
        ├── api/ledgerApi.ts         # Centralized fetch client (credentials: 'include')
        ├── types/ledger.ts          # Domain TypeScript interfaces
        └── components/              # Navbar, LoginCard, SummaryCards, Forms & Tables
```

---

## Running Locally

### 1. Start Core Ledger Infrastructure & Backend (Port `8080`)
From [`multi-currency-ledger`](https://github.com/danielstanculescu/multi-currency-ledger), start PostgreSQL, Redis, and Kafka, then boot the service with the `secured` profile:
```bash
docker compose up -d
./mvnw spring-boot:run -Dspring-boot.run.profiles=secured
```

### 2. Configure Secrets & Start Keycloak Identity Provider (Port `8180`)
Copy `.env.example` to `.env`, set your local passwords, and launch Keycloak with its PostgreSQL database:
```bash
cp .env.example .env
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

### 5. Testing Customer Onboarding & Federated Admin Access
Open **`http://localhost:5173`**:
* **Customer Journey (`ROLE_USER`):** Click **Customer Sign In / Self-Registration**, register a new account on Keycloak, complete the one-time TOTP Authenticator QR setup, and create or transfer funds across `CHF`, `EUR`, and `USD` accounts.
* **Corporate Admin Journey (`ROLE_ADMIN`):** Configure the `corporate-staff-idp` OIDC broker in Keycloak (`http://localhost:8180`) mapped to the `ADMIN` realm role, then click **Corporate Staff SSO (Federated Admin)** to inspect all system accounts and balanced double-entry journal logs.
