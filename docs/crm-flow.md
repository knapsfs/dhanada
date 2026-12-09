# KNAPS Financial CRM — Consolidated Business & Data Flow

> **Status:** Consolidated from `docs/01-foundations/`, `docs/02-model/`, `docs/03-reference/`, and `docs/04-scenarios/` on branch `docs` for management review.
> **Scope Note:** Phase 1 covers back-office CRM, Party/Client/Family, product catalog, manual Holdings & Valuations, Referrals, Servicing, and public website lead capture. Transactions, Commissions, RTA/AMFI feeds, Client Portal, and `Visibility Grant` are Phase 2 (`docs/01-foundations/vision-and-scope.md`).

---

## A. Purpose

Dhanada is the back-office CRM and distribution platform for KNAPS Private Limited across **15 product lines in 3 commercial shapes** (`docs/01-foundations/vision-and-scope.md`, `docs/02-model/04-products-and-providers.md`):
1. **Investment & Deposit (9 lines):** Mutual Funds (MF, regular plans only), Specialised Investment Funds (SIF, regular plans only), Fixed Deposits (bank/corporate/NBFC), RBI Floating Rate Savings Bonds, 54EC Capital Gains Bonds, NPS (Individual/Corporate/Vatsalya), PMS, AIF, Post Office & Small Savings Schemes → recorded as `Holding` (UI label: *Investment*) and counted in **AUM**.
2. **Protection (3 lines):** Life Insurance, Health Insurance, General Insurance → recorded as `Holding` with cover details (excluded from AUM, except life surrender/fund value if applicable).
3. **Referral (3 lines):** Demat Referral, CASA Referral, Loan Referral → recorded as `Referral Case` (never creates a `Holding` or AUM).

This document defines the complete intended CRM lifecycle—from every Lead and Client entry point through Party/Family/Organization relationships, Applications, Holdings, Valuations, Servicing, and AUM reporting—while preserving documented edge cases and surfacing unresolved decisions for management approval.

---

## B. Core CRM Entities

| Context | Entity | Key / Code | Purpose & Key Rules | Source |
|---|---|---|---|---|
| **Identity** | `Party` | UUID | Hidden identity layer holding legal name, DOB/incorporation, email, mobile, and addresses (via Frappe `Address`). Never hard-deleted; duplicates merged via `Merged Into`. | `02-model/01-party-and-client.md`, `adr-0001` |
| **Identity** | `Client` | UUID + `CL-000001` | Role record (`1:1` with `Party`) for a customer relationship. Types: `Individual`, `Minor`, `HUF`, `Company`, `Partnership`, `LLP`, `Trust`, `Society`, `Other`. Statuses: `Onboarding`, `Active`, `Dormant`, `Closed` (no `Prospect`). | `02-model/01-party-and-client.md`, `adr-0004` |
| **Identity** | `Related Person` | *(Concept on `Party`)* | A `Party` without a `Client` record (e.g., newborn, non-investing spouse/parent, nominee, guardian, signatory). Has no KYC, login, Holding, or AUM. | `adr-0001`, `adr-0006` |
| **Identity** | `Identity Document` | UUID | KYC/ID documents linked to `Party` (`PAN`, `Birth Certificate`, `CIN`, `LLPIN`, `Passport`, `CKYC`, etc.; **no Aadhaar in Phase 1**). | `02-model/01-party-and-client.md` |
| **Family** | `Family` | UUID + `FAM-000001` | Employee-only grouping of `Party` records in Phase 1. **Not** a legal entity; cannot hold PAN, KYC, or Holdings. Statuses: `Draft`, `Active`, `Inactive`. | `02-model/02-family.md`, `adr-0002`, `adr-0005` |
| **Family** | `Family Membership` | UUID | Links `Party` to `Family` (`unique(family, party)`), with `role` (`Head`, `Spouse`, `Child`, `HUF`, `Family Business`, etc.) and optional read-only `Client` link. | `02-model/02-family.md`, `adr-0006` |
| **Relationships** | `Party Relationship` | UUID | Global relationship between two `Party` records (`Spouse`, `Parent`, `Child`, `Karta`, `Beneficial Owner` with `share_percentage`, `Authorized Signatory` with `scope`, `Referrer`, etc.). | `02-model/03-related-parties-and-ownership.md` |
| **Sales** | `Lead` | `LEAD-2026-00001` | Sales opportunity (website, phone, walk-in, referral, campaign, or cross-sell for an existing `Client`). Statuses: `New`, `Contacted`, `Nurturing`, `Qualified`, `Proposal`, `Won`, `Lost`, `Junk`. | `02-model/05-leads-and-applications.md` |
| **Catalog** | `Provider` / `Product` / `Plan` | UUID + codes | `Provider` (AMC/Insurer/Bank/NBFC) → `Product` (15 lines) → `Plan` (unit of sale; regular plans only) + 1:1 `Category Detail`, `Plan Transaction Rule`, `Rate Card`, `NAV History`. | `02-model/04-products-and-providers.md`, `adr-0003` |
| **Sales** | `Application` | `APP-2026-00001` | Product purchase/proposal (`Draft` → `Submitted` → `In Process` → `Approved` → `Issued` / `Rejected` / `Cancelled`) with `Application Party` roles. | `02-model/05-leads-and-applications.md` |
| **Investments** | `Holding` *(UI: Investment)* | UUID + `HLD-2026-00001` | Client asset/policy (`Folio`, `Policy`, `PRAN`, `FD`, `RBI Bond`, `54EC Bond`, `Post Office`, `PMS`, `AIF`) with `mode_of_holding` and snapshots of Plan terms. | `02-model/06-holdings-and-investments.md` |
| **Investments** | `Holding Party` | UUID | Per-Holding role: `Owner` (`holder_rank` 1–3, no share %), `Nominee` (`share_percentage` totaling 100% if >1), `Guardian` (`acts_for` minor Party, dated), `Life Assured`, `Beneficiary`, `Payer`, `Authorized Signatory`. | `02-model/03-related-parties-and-ownership.md`, `adr-0007` |
| **Investments** | `Valuation` & `Ownership Event` | UUID | `Valuation`: dated current value per Holding (`unique(holding, value_on)`). `Ownership Event`: append-only log (`Survivor Transfer`, `Claim Settlement`, `Death`, etc.). | `02-model/06-holdings-and-investments.md` |
| **Referrals** | `Referral Case` & `Referral Note` | `REF-2026-00001` | Tracks Demat, CASA, and Loan referrals to partner `Provider`s without creating Holdings or AUM. | `02-model/10-referrals.md` |
| **Servicing** | `Service Request`, `Review`, `Reminder`, `Consent` | Series / UUID | Post-sale claims, grievances, nominee/bank changes, scheduled reviews, renewal/maturity/majority reminders, and product/channel consent history. | `02-model/08-servicing.md` |
| **Phase 2** | `Transaction`, `Commission *`, `Visibility Grant` | Series / UUID | Transaction ledger (SIP/STP/SWP/redemption), Commission rules/earnings/reconciliation, and Portal family `Visibility Grant`. | `02-model/02-family.md`, `06-holdings`, `07-commission` |

---

## C. Entry Points

### 1. Lead Entry Points (`02-model/05-leads-and-applications.md`, `04-scenarios/new-client-journey.md`, `04-scenarios/existing-client-cross-sell.md`)
1. **Website Inquiry / Appointment / Risk Profiler:** Visitor submits a form on the public website → creates a `Lead` (`status = New`, `source = Website`). **Never** creates a `Client` or `Prospect` automatically.
2. **Manual Lead by Employee (Phone / Walk-in / Referral / Campaign):** RM or Service Desk runs a duplicate check (mobile, email, name) and creates a `Lead`.
3. **Existing Client Cross-Sell Lead:** RM opens an existing `Client` record and creates a new `Lead` linked via `Lead.client`, preserving campaign/referral attribution and independent win/loss tracking without duplicating `Party`, `Client`, or `Family`.
4. **Referral Lead:** Lead captured with `referral_type` (`Demat`, `CASA`, `Loan`), routed after qualification/conversion to `Referral Case` instead of `Application`.

### 2. Client Entry Points (`02-model/01-party-and-client.md`, `04-scenarios/newborn-in-family.md`, `04-scenarios/company-and-huf.md`)
1. **Lead Conversion:** Qualified `Lead` agrees to onboard → duplicate check on `Party` → create `Party` + `Client` (`status = Onboarding`, `Client.source_lead` & `Lead.converted_client` linked).
2. **Manual / Direct Client Creation (No Lead):** Operations creates `Party` + `Client` directly (e.g., for an Individual, `Minor`, `HUF`, or `Company` onboarding without a prior sales inquiry).
3. **Related Person Promotion to Client:** An existing `Party` (such as `Baby Sharma`, a spouse, or a nominee already in a `Family`) gets a `Client` record on the **same `Party`**. `Family Membership.client` populates automatically; no identity data is copied (`adr-0001`, `adr-0006`).
4. **Direct Holding / Migration Entry (`P-103`):** Service Desk creates a `Holding` directly (with mandatory `entry_reason`) for migrated or legacy investments without an `Application` (`02-model/06-holdings-and-investments.md`).

---

## D. Complete CRM Flowchart

```mermaid
flowchart TD
    subgraph Entry["1. Entry Points"]
        L_WEB["Website Form / Risk Profiler / Appointment"] --> L["Lead (New)"]
        L_MAN["Manual Lead (Phone / Walk-in / Referral)"] --> L
        C_EXIST["Existing Client (Cross-Sell)"] --> L
        M_CLIENT["Manual Client / Related Person Promotion (No Lead)"] --> P_CHECK
    end

    subgraph Qualification["2. Lead Qualification & Conversion"]
        L --> L_QUAL["Contacted / Nurturing / Qualified"]
        L_QUAL --> L_DEC{"Lead Outcome?"}
        L_DEC -->|Lost / Junk| L_END["Lead Closed (Lost / Junk)"]
        L_DEC -->|Agrees to Onboard or Invest| P_CHECK{"Duplicate Party Check"}
        P_CHECK -->|Existing Party / Client| C_LINK["Use Existing Party & Client"]
        P_CHECK -->|New Party| P_NEW["Create Party (UUID) + Identity Document"]
        P_NEW --> C_NEW["Create Client (CL-000001, Onboarding)"]
    end

    subgraph Structure["3. Client & Relationship Structure"]
        C_LINK --> C_TYPE{"Client Type?"}
        C_NEW --> C_TYPE
        C_TYPE -->|Individual / Minor| IND_REL["Optional Family Membership + Parent/Spouse Links"]
        C_TYPE -->|Company / HUF / Org| ORG_REL["Party Relationships: UBO / Signatory / Karta + Optional Family Membership"]
    end

    subgraph Fulfillment["4. Product Fulfillment & Referrals"]
        IND_REL --> SHAPE{"Commercial Shape?"}
        ORG_REL --> SHAPE
        SHAPE -->|"Referral (Demat / CASA / Loan)"| REF["Referral Case (No Holding / No AUM)"]
        SHAPE -->|"Investment / Deposit / Protection"| APP["Application (Draft -> Submitted -> Approved -> Issued)"]
        DIR_HLD["Service Desk Direct Holding (entry_reason)"] --> HLD
        APP --> HLD["Holding (UI: Investment, HLD-2026-00001)"]
        HLD --> HP["Holding Party (Owners Rank 1-3, Nominees 100%, Minor Guardian)"]
    end

    subgraph PostSale["5. Valuation, Servicing, AUM & Phase 2"]
        HP --> VAL["Valuation Rows (Dated Current Value)"]
        VAL --> AUM["AUM Reporting: Personal AUM vs Entity AUM (Rank 1 Only)"]
        HP --> SRV["Servicing: Service Request / Review / Reminder / Ownership Event"]
        HP -.->|"Phase 2"| TXN["Transactions (SIP / Redemption / Switch) & Commission"]
    end
```

---

## E. Individual Client Flow

Derived from `02-model/01-party-and-client.md`, `02-model/03-related-parties-and-ownership.md`, `04-scenarios/new-client-journey.md`, `04-scenarios/minor-and-guardian.md`, and `04-scenarios/joint-holders-and-nominee.md`:

1. **Identity & KYC (`Party` + `Identity Document` + `Client`):**
   - `Party` stores legal name, DOB, gender, email, mobile, and linked Frappe `Address`.
   - Adults verify `PAN` (`Identity Document`); Minors verify `Birth Certificate` (`PAN` optional) and require `majority_date` on `Client`. Aadhaar is not stored in Phase 1.
   - `Client` starts as `Onboarding` and moves to `Active` once KYC is verified and the first `Application` is `Issued` (or `Active` with ₹0 AUM for non-investing family members like `Diya` or a Minor).
2. **Minor & Holding-Level Guardian:**
   - Guardian is **never** stored on `Client` or `Party Relationship`. It is stored on `Holding Party` (`role = Guardian`, `acts_for = minor Party`, `effective_to = majority_date`).
   - A Minor can have different Guardians on different Holdings (e.g., Father on FD 1, Grandmother on FD 2).
   - A Minor owning an Investment must always be **sole Owner** (`holder_rank = 1`, no Joint Holders).
   - At `majority_date`, all active `Guardian` rows expire, `client_type` transitions from `Minor` to `Individual`, a review task is created to collect PAN/KYC/bank/contact, and guardian access is removed.
3. **Joint Holders & Nominees (`Holding Party`):**
   - **Owners:** 1 to 3 `Owner` rows (`holder_rank` 1 = *Primary Holder*, 2–3 = *Joint Holders*). `mode_of_holding` (`Single`, `Joint`, `Anyone or Survivor`, `Former or Survivor`) is required for >=2 Owners. **No ownership shares are stored.**
   - **Nominees:** Separate from Owners (`Owner` and `Nominee` cannot both be active for the same `Party` on the same `Holding`). Multiple Nominees require `share_percentage` summing to **100%**. A Minor Nominee requires a `Guardian` row on `Holding Party` (`acts_for` minor; do not use "appointee").
4. **Death, Survivor Transfer & Claim Settlement:**
   - On death of a Primary Holder: Joint FD promotes Rank 2 `Owner` to Rank 1, marks Nominee/Guardian rows `Inactive`, and logs an `Ownership Event` (`Survivor Transfer`). Insurance policy triggers a `Service Request` (`Claim`), settles and closes the policy `Holding`, and creates a new `Holding` for proceeds under the Nominee.

```mermaid
flowchart LR
    subgraph Parties["Party Layer (Identity)"]
        P_RAM["Party: Ram (Individual)"]
        P_SITA["Party: Sita (Individual)"]
        P_MOHAN["Party: Mohan (Individual)"]
        P_AARAV["Party: Aarav (Minor, DOB)"]
        P_BABY["Party: Baby Sharma (Related Person, No Client)"]
    end

    subgraph Clients["Client Layer (Role)"]
        C_RAM["Client CL-000101 (Active)"]
        C_SITA["Client CL-000102 (Active)"]
        C_MOHAN["Client CL-000103 (Active)"]
        C_AARAV["Client CL-000105 (Minor, majority_date)"]
    end

    subgraph FamilyGroup["Family Layer (Grouping Only)"]
        F_A["Family A (Head: Ram)"]
        F_B["Family B (Head: Mohan)"]
    end

    subgraph Holdings["Holding & Holding Party Layer"]
        H_FD["Joint FD Holding (Rs 20L)"]
        H_MINOR["Minor FD Holding (Rs 5L)"]
    end

    P_RAM -->|1:1| C_RAM
    P_SITA -->|1:1| C_SITA
    P_MOHAN -->|1:1| C_MOHAN
    P_AARAV -->|1:1| C_AARAV

    P_RAM -->|Membership: Head| F_A
    P_SITA -->|Membership: Spouse| F_A
    P_MOHAN -->|Membership: Child| F_A
    P_MOHAN -->|Membership: Head Primary| F_B
    P_AARAV -->|Membership: Child| F_B
    P_BABY -->|Membership: Child Related Person| F_B

    P_RAM -->|"Owner Rank 1 (100% AUM)"| H_FD
    P_SITA -->|"Owner Rank 2 (Joint Badge, 0 AUM)"| H_FD
    P_MOHAN -->|"Nominee (60%)"| H_FD
    P_AARAV -->|"Owner Rank 1 (Sole)"| H_MINOR
    P_MOHAN -->|"Guardian (acts_for Aarav, until majority)"| H_MINOR
```

---

## F. Family Flow

Derived from `02-model/02-family.md`, `adr-0002`, `adr-0005`, `adr-0006`, and `04-scenarios/sharma-family.md`:

1. **Purpose & Constraints:** `Family` is an employee-only grouping in Phase 1. It is not a legal entity and cannot hold PAN, KYC, bank accounts, or Holdings.
2. **Lifecycle & Head Rule:**
   - Starts in `Draft` if no Client is set; moves to `Active` only when a **Family Head** is assigned (`head` must be an `Active` `Individual` `Client` with an active `Family Membership` in that Family, and that Family must be the Client's `primary_family`).
   - A Client can head **at most 1 Active Family**. If the Head dies (`Client` → `Closed` Deceased), the employee must assign a new Head (e.g., Sita) to keep the Family `Active`.
3. **Membership by `Party`:**
   - `Family Membership` links `Party` to `Family` (`unique(family, party)`), allowing `Related Person`s (e.g., `Baby Sharma`), `Minor`s, `Individual`s, and `Organization` Clients (`HUF`, `Company`) to belong to a Family.
   - A `Party` may belong to multiple Families (e.g., `Mohan` in Family A and Family B, with `primary_family` = Family B), creating **derived lineage** without a Frappe Tree DocType.
4. **Employee Views & Reporting:**
   - Default view: **Families as nodes** (linked by shared members) + read-only 2-hop **People Map** (access-checked per node).
   - **AUM Separation:** Family reports show **Personal AUM** and **Entity AUM** on separate lines (never summed into one figure), and firm-level AUM counts each Holding once. Client-facing reports remain **Holding-based** (`adr-0008`) until Phase 2 `Visibility Grant`.

---

## G. Organization Client Flow

Derived from `02-model/01-party-and-client.md`, `02-model/03-related-parties-and-ownership.md`, and `04-scenarios/company-and-huf.md`:

1. **Entity Identity (`Party` + `Client` + `Identity Document`):**
   - `Party` (`party_type = Organization`, `date_of_incorporation`, `organization_type`: `HUF`, `Company`, `Partnership`, `LLP`, `Trust`, `Society`, `Other`).
   - `Client` (`client_type`: `HUF`, `Company`, `Partnership`, `LLP`, `Trust`, `Society`, `Other`) owns `Holding`s in its own name.
   - `Identity Document` stores `PAN` (all entities) and `CIN` / `LLPIN` / `Registration Number` where applicable.
2. **Entity Governance Roles (`Party Relationship`):**
   - **Company / LLP / Trust / Firm:** Linked to Individual `Party` records via `Party Relationship` (`Beneficial Owner` with `share_percentage`, and `Authorized Signatory` with `scope` and optional `end_date`).
   - **HUF:** Linked to an Individual `Party` via `Party Relationship` (`Karta`). Historical Karta changes end the old row (`end_date`, `Inactive`) and create a new row rather than overwriting.
   - **Sole Proprietor:** Supported in `WMS Client` pattern via `proprietor` link to an Individual Resident Client (note: `04-scenarios/company-and-huf.md` focuses on Company and HUF).
3. **Ownership & AUM Separation:**
   - `Holding Party` lists the **Entity `Party`** as `Owner` (Rank 1). Neither `Beneficial Owner`s, `Authorized Signatory`, nor the `Karta` own the entity's Holdings personally.
   - Entity Holdings appear under **Entity AUM** (e.g., Family A Entity AUM = ₹1,68,00,000) and are never added to Personal AUM.

```mermaid
flowchart LR
    subgraph OrgIdentity["Organization Party & Client"]
        P_CO["Party: Sharma Textiles Pvt Ltd (Company, CIN + PAN)"]
        C_CO["Client: CL-000109 (Company, Active)"]
        P_HUF["Party: Sharma HUF (HUF, PAN)"]
        C_HUF["Client: CL-000108 (HUF, Active)"]
    end

    subgraph People["Individual Parties (Governance Roles)"]
        P_RAM2["Party: Ram Sharma"]
        P_MOHAN2["Party: Mohan Sharma"]
    end

    subgraph OrgHoldings["Entity Holdings & AUM"]
        H_CO["Holding: Company FD (Rs 1,20,00,000)"]
        H_HUF["Holding: HUF FD (Rs 48,00,000)"]
        AUM_ENT["Entity AUM (Reported Separately from Personal AUM)"]
    end

    P_CO -->|1:1| C_CO
    P_HUF -->|1:1| C_HUF

    P_RAM2 -->|"Party Relationship: Beneficial Owner (60%)"| P_CO
    P_MOHAN2 -->|"Party Relationship: Beneficial Owner (40%)"| P_CO
    P_MOHAN2 -->|"Party Relationship: Authorized Signatory"| P_CO
    P_RAM2 -->|"Party Relationship: Karta (Dated)"| P_HUF

    P_CO -->|"Holding Party: Owner Rank 1"| H_CO
    P_HUF -->|"Holding Party: Owner Rank 1"| H_HUF
    H_CO --> AUM_ENT
    H_HUF --> AUM_ENT

    P_CO -.->|"Family Membership: Family Business"| FAM_A["Family A"]
    P_HUF -.->|"Family Membership: HUF"| FAM_A
```

---

## H. Investment Flow

Derived from `02-model/04-products-and-providers.md`, `02-model/05-leads-and-applications.md`, `02-model/06-holdings-and-investments.md`, `02-model/10-referrals.md`, and `adr-0003`/`adr-0007`/`adr-0008`:

1. **Product Catalog:** `Provider` → `Product` → `Plan` (Regular only; UI labels: *Scheme* for MF/NPS, *Plan* for Insurance) + 1:1 `Category Detail` + `Plan Transaction Rule` + append-only `Rate Card` / `NAV History`. Public website reads only `Product`, `Plan`, and Purchase rules.
2. **Application vs Direct Holding vs Referral:**
   - **Standard Sale:** `Application` (`Draft` → `Submitted` → `In Process` → `Approved` → `Issued`) snapshots Provider/Product/Plan names and records `Application Party` roles → creates `Holding` (`HLD-2026-00001`) with `Holding Party` rows.
   - **Direct Entry / Migration (`P-103`):** Service Desk creates `Holding` directly with mandatory `entry_reason`.
   - **Referral (`Demat`, `CASA`, `Loan`):** Creates `Referral Case` (`REF-2026-00001`) + `Referral Note`s; **never** creates a `Holding` or AUM.
3. **Valuations, Ownership Events & AUM:**
   - Each valuation update appends a `Valuation` row (`unique(holding, value_on)`); drops below `invested_amount` require a `reason`. `invested_amount` is never overwritten by `Valuation`.
   - Ownership transfers/claims log an append-only `Ownership Event` (`Survivor Transfer`, `Claim Settlement`, `Death`, etc.).
   - **AUM Attribution:** 100% of a Holding's `current_value` goes to Rank 1 `Owner`; Joint Holders (Rank 2–3) see a *Joint* badge and ₹0 value. Protection & Referrals are excluded from AUM.
4. **Phase 2 Extensions:** `Transaction` ledger (`SIP`, `STP`, `SWP`, `Redemption`, `Switch`, `Premium`, `Maturity`, `Claim`) and `Commission Rule` / `Commission Earning` / `Commission Statement` / `Commission Reconciliation`.

---

## I. Important Alternative Journeys

1. **Existing Client Cross-Sell (`04-scenarios/existing-client-cross-sell.md`):** Existing `Client` (`Ram`) wants Health Insurance → RM creates a new `Lead` linked to `CL-000101` (`Lead.client`), qualifies, records `Application`, and upon issuance creates `Holding` (`Policy`) + `Holding Party` (Ram + Sita). No duplicate `Party`, `Client`, or `Family` is created.
2. **Newborn / Related Person → Minor Client Later (`04-scenarios/newborn-in-family.md`):** Baby added at birth as `Party` + `Family Membership` (`Child`) + `Party Relationship` (`Parent` from Mohan & Radha), with **no `Client`, no `Lead`, no `PAN`, no AUM**. Four months later when investing ₹1,00,000 in an FD, a `Minor` `Client` is added on the **same `Party`** with `Birth Certificate` KYC and Holding-level `Guardian` (`Mohan`).
3. **Manual Client Without Lead (`02-model/01-party-and-client.md`):** Operations creates `Party` + `Client` directly for walk-in/migrated/entity onboarding without a `Lead`.
4. **Active Client with ₹0 AUM (`04-scenarios/sharma-family.md`, `04-scenarios/minor-and-guardian.md`):** An adult or minor family member can hold an `Active` `Client` record with zero Holdings.
5. **Minor Reaching Majority (`04-scenarios/minor-and-guardian.md`):** On `majority_date`, Holding-level `Guardian` rows expire, `client_type` becomes `Individual`, a review task opens for PAN/KYC/bank/contact refresh, and guardian access is revoked.
6. **Death, Survivor Transfer, Claim & Head Change (`04-scenarios/joint-holders-and-nominee.md`):** Joint FD promotes Rank 2 Owner to Rank 1 (`Ownership Event`); Insurance triggers `Service Request` (`Claim`) → settles into new `Holding` for Nominee; deceased Client moves to `Closed` (`Deceased`) and Family Head is reassigned.

---

## J. Business Rules and Validations

| Rule Area | Documented Rule | Source |
|---|---|---|
| **Identity & Dedup** | `1 Party : 0..1 Client`. `CL-000001` is immutable; `PAN` is optional (minors) and unique when present. Duplicate checks (Strong/Medium/Weak/Minor) create review items; no auto-merge, no hard deletes. | `02-model/01-party-and-client.md`, `adr-0004` |
| **Client Statuses** | `Onboarding` → `Active` ↔ `Dormant` → `Closed` (terminal). No `Prospect` status. | `adr-0004`, `02-model/01-party-and-client.md` |
| **Family & Head** | `Family` groups `Party` (`unique(family, party)`). Active Family requires 1 Individual `Client` Head heading their `primary_family`; max 1 active Family headed per Client. | `adr-0002`, `adr-0006` |
| **Holders & Nominees** | 1–3 `Owner` rows (`holder_rank` 1–3, no owner share); `mode_of_holding` required if >=2 Owners. `Owner` and `Nominee` cannot both be active for the same Party on one Holding. Multiple Nominees must total 100%. | `02-model/03-related-parties-and-ownership.md`, `adr-0007` |
| **Minors & Guardians** | Minor owner must be sole Owner (no joint holders). Guardian lives on `Holding Party` (`acts_for` minor, `effective_to = majority_date`). Minor nominee also requires a Guardian row. | `adr-0007`, `04-scenarios/minor-and-guardian.md` |
| **AUM & Reporting** | AUM attributed 100% to Rank 1 Owner. Joint Holders get Joint badge + ₹0 value. Entity AUM kept separate from Personal AUM. Client reports read `Holding Party`, never `Family`. | `adr-0005`, `adr-0008` |
| **Catalog & Valuations** | Regular plans only. `Application` & `Holding` snapshot Plan terms. `Rate Card` & `NAV History` are append-only. `Valuation` below `invested_amount` requires `reason`. | `02-model/04-products`, `02-model/06-holdings` |
| **PII & Approvals** | PII masked by default in lists/reports; full-PII access logged. High-risk changes (merge, bank, nominee, commission) require separate approval record. | `02-model/09-access-and-audit.md` |

---

## K. Open Questions / Decisions Requiring Approval

### 1. Conflicting Rules Found Across the Documentation
1. **Lead `Won` Timing (`new-client-journey.md` vs `existing-client-cross-sell.md`):** `new-client-journey.md` marks `Lead` as `Won` when Rahul agrees to onboard (before KYC & Application), whereas `existing-client-cross-sell.md` marks `Lead` as `Won` at the end after `Application` is `Issued`.
2. **Product Line Count ("11" vs "12" vs "15"):** `adr-0003` and `decisions/README.md` say "11 product families"; `open-questions.md` (`OQ-018`) and `02-model/04-products-and-providers.md:36` say "12 investment and protection lines"; `vision-and-scope.md` and `02-model/04-products-and-providers.md:857` list **15 lines** (12 + 3 referral lines).
3. **Frappe Module Split (`OQ-028`):** `03-reference/data-model.md` proposes **5** modules (`Core`, `Distribution`, `Referral`, `Servicing`, `Marketing`), whereas `open-questions.md` (`OQ-028`) lists **4** (omitting `Referral`).
4. **SIF Minimum Investment (`OQ-036`):** Scheme master data shows `₹1,00,000`, whereas the product page states `₹10,00,000` (must confirm with AMC/SEBI).
5. **Company Role (`Director` vs `Authorized Signatory`):** `04-scenarios/README.md` and `sharma-family.md` label Mohan as `Director` of Sharma Textiles, whereas `company-and-huf.md` stores `Authorized Signatory` and `Beneficial Owner (40%)` with no `Director` relationship type.
6. **Newborn Family Membership on Promotion (`newborn-in-family.md`):** Line 42 states `Family Membership` is `Unchanged`, whereas line 73 states `"Update the existing row"` (specifically its read-only `client` field).
7. **Ram's Personal AUM & Client Code Reuse in Scenarios:** `sharma-family.md` lists Ram's personal AUM as `₹64,00,000`, whereas `joint-holders-and-nominee.md` lists Ram's FD (`₹20L`) + Policy (`₹50L`) = `₹70,00,000`. Both `newborn-in-family.md` and `new-client-journey.md` reuse `CL-000112`.
8. **Holding `Surrendered` Terminal State & `Application.source_lead`:** `02-model/06-holdings-and-investments.md:247` transitions `Surrendered` directly to `[*]` rather than `Closed`. `existing-client-cross-sell.md` diagrams `Lead --> Application`, but `Application` fields omit `source_lead`.
9. **Closed Questions Still Marked Open in ADRs / `02-model/`:** `adr-0002`/`adr-0005` still list `OQ-008`, `OQ-009`, `OQ-013` as open (closed in `open-questions.md` by `ADR-0006`/`ADR-0007`). `P-103` (direct Holding without Application), `OQ-011` (`Ownership Event`), and `OQ-040` (keep all `Valuation` rows) are implemented in `02-model/` text yet still marked Open.

### 2. Missing Specifications & Open Management Decisions
- **Missing Field Lists in `02-model/`:** `Consent`, `Client Assignment`, `Employee`, `Team`, `Campaign`, `Segment`, `License`, and `Audit` are referenced without field tables; `Service Desk` is missing a row-level access subsection in `09-access-and-audit.md`; `existing-client-cross-sell.md` does not specify the exact `Holding Party` role enum (`Insured` / `Covered Member`) for Sita on a joint/family health policy; `company-and-huf.md` leaves HUF coparcener storage (`Party Relationship` vs Family Membership only) unstored.
- **Key Open Register Items (`03-reference/open-questions.md` & `product-question-bank.md`):**
  - `OQ-011` (append-only `Ownership Event`), `OQ-015` (Beneficial Owner depth), `OQ-017`/`OQ-018` (5-record Product/Plan & Phase 1 Category Detail depth), `OQ-019` (legal entity mapping), `OQ-021` (website Phase 1 features), `OQ-023` (RM assignment model), `OQ-024` (expired license blocking), `OQ-025` (maker-checker scope), `OQ-028` (4 vs 5 Frappe modules), `OQ-032` (legacy `Client`/`Family`/`Lead` migration), `OQ-034`/`OQ-035` (Referral & Loan scope), `OQ-038`/`OQ-039`/`OQ-041` (Demat vs Physical MF/SIF, scheme master filters, `L1`/`INSURED` rows), `P-080` (NPS Tier I/II 1 Holding vs 3 Holdings), and `NF-04`/`NF-05`/`NF-09` (retention, volume targets, regulatory legal review).
