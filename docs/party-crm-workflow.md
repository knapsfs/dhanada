# KNAPS CRM — Centralized Party & Identity Workflow

This guide explains how **Party**, **Lead**, **Client**, **Nominee**, **Family**, and **Family Member** work together in KNAPS CRM (`feat/crm`).

---

## 1. Core Entities in Simple Terms

- **Party**: The central identity record for a person or organization. It stores shared identity details (`party_name`, `party_type`, `pan`, `dob`, `primary_mobile`, `primary_email`) once so the same person is never duplicated across CRM roles.
- **Lead**: A potential customer or business opportunity (from website forms, chatbot, risk profiler, or manual entry). Every Lead links to a **Party**.
- **Client**: A person or organization with a formal business relationship with KNAPS. Every Client links to a **Party** and can hold investments, insurance policies, and bank accounts.
- **Nominee**: A person nominated on an investment or insurance policy. A Nominee links to a **Party** and can exist without being a Client.
- **Family**: A household grouping led by a **Family Head** (`Client`). A Family groups related people together without owning assets itself.
- **Family Member**: A person added to a Family who is not yet a Client. A Family Member links to a **Party** and can be promoted to a Client later using the same Party.

---

## 2. Central Party Concept

One **Party** can be referenced by multiple CRM records (`Lead`, `Client`, `Nominee`, `Family Member`), while **Family** (`Family Member Entry`) and **Investment Nominations** (`Nominee Entry`) remain separate relationship records.

```mermaid
flowchart TD
    P["Party (Central Identity: Name, PAN, DOB, Mobile, Email)"]

    L["Lead (Business Opportunity)"]
    C["Client (Formal Customer)"]
    N["Nominee (Investment Nomination)"]
    FM["Family Member (Non-Client Member)"]

    FAM["Family (Household Grouping via Family Member Entry)"]
    INV["Investments & Insurance (Nominees via Nominee Entry)"]

    L -->|"Links to Party"| P
    C -->|"Links to Party"| P
    N -->|"Links to Party"| P
    FM -->|"Links to Party"| P

    C -->|"Heads or Joins"| FAM
    FM -->|"Joins"| FAM
    C -->|"Owns"| INV
    N -->|"Nominated on"| INV
```

---

## 3. Common Backend Party Creation & Resolution Flow

Whenever a **Lead**, **Client**, **Nominee**, or **Family Member** is created, the backend `Party` resolver runs automatically before the record is saved:

```mermaid
flowchart TD
    START["User Creates Lead / Client / Nominee / Family Member"]
    RES["Backend Party Resolver Runs"]
    PAN_CHK{"Is PAN Provided?"}
    PAN_MATCH{"Exact PAN Match in Party?"}
    SEC_MATCH{"Secondary Match Found? (Name + Mobile / Email / DOB)"}
    REUSE["Reuse Existing Party"]
    CREATE["Create New Party"]
    SYNC["Backfill Missing Party Fields Safely"]
    LINK["Link Original CRM Record to Party"]
    DONE["Complete Original Record Creation"]

    START --> RES --> PAN_CHK
    PAN_CHK -->|"Yes"| PAN_MATCH
    PAN_MATCH -->|"Yes"| REUSE
    PAN_MATCH -->|"No (Different PAN Never Merged)"| CREATE

    PAN_CHK -->|"No"| SEC_MATCH
    SEC_MATCH -->|"Yes"| REUSE
    SEC_MATCH -->|"No"| CREATE

    REUSE --> SYNC --> LINK --> DONE
    CREATE --> LINK
```

---

## 4. Practical Scenarios

### Scenario A — New Lead
```mermaid
flowchart LR
    A["Lead Submitted (Website / Chatbot / Manual)"] --> B["Party Created or Reused"]
    B --> C["Lead Linked to Party"]
```

### Scenario B — Lead Converted to Client
```mermaid
flowchart TD
    A["Open Lead Profile in KNAPS CRM"] --> B["Click Convert to Client"]
    B --> C["Existing KNAPS CRM New Client Modal Opens (Lead Details Prefilled)"]
    C --> D["User Completes Mandatory Client Fields & Saves"]
    D --> E["Party Reused or Created & Backfilled"]
    E --> F["Client Created & Linked to Party"]
    F --> G["Lead Linked to Client & Marked Converted"]
```

### Scenario C — New Nominee
```mermaid
flowchart LR
    A["Create Nominee (Inline Investment UI or Nominee Form)"] --> B["Party Resolved or Created"]
    B --> C["Nominee Linked to Party (Exists Without Client)"]
```

### Scenario D — Family Member (Non-Client)
```mermaid
flowchart LR
    A["Create Family Member"] --> B["Party Resolved or Created"]
    B --> C["Added to Family via Family Member Entry"]
    C -->|"Converted Later"| D["Same Party Reused for New Client"]
```

### Scenario E — Existing Client as Family Member
```mermaid
flowchart LR
    A["Select Existing Client in Family Members"] --> B["Reuse Client's Existing Party"]
    B --> C["Add Family Relationship (No New Party Created)"]
```

---

## 5. Duplicate Prevention & PAN-First Rules

```mermaid
flowchart TD
    IN["Incoming Record with Identity Details"]
    P_CHK{"PAN Provided?"}
    DUP_CL{"PAN Already on Another Client?"}
    DUP_PTY{"PAN Already on Existing Party?"}
    NO_CL{"Existing Party Has No Client?"}
    DIFF_PAN["Different PAN -> Separate Party Created"]
    FALLBACK["Missing PAN -> Safe Secondary Match (Name + Mobile / Email / DOB)"]
    CONC["Concurrent Duplicate PAN -> DB Unique Constraint Reuses Existing Party"]

    IN --> P_CHK
    P_CHK -->|"Yes"| DUP_CL
    DUP_CL -->|"Yes (New Client)"| REJ["Reject Duplicate Client Creation"]
    DUP_CL -->|"No"| DUP_PTY
    DUP_PTY -->|"Yes"| NO_CL
    NO_CL -->|"Yes"| REUSE_P["Reuse Existing Party & Backfill Missing Fields"]
    DUP_PTY -->|"No"| DIFF_PAN
    DIFF_PAN --> CONC
    P_CHK -->|"No"| FALLBACK
```

---

## 6. Relationship Summary

| Record | Purpose | Party Link |
|---|---|---|
| **Party** | Central identity repository | Main identity record |
| **Lead** | Potential customer / opportunity | Links to `Party` |
| **Client** | Formal onboarded customer | Links to `Party` |
| **Nominee** | Investment / policy nominee | Links to `Party` |
| **Family Member** | Non-client family participant | Links to `Party` |
| **Family** | Household grouping | Connects `Client` and `Family Member` via `Family Member Entry` |
