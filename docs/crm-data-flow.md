```mermaid
flowchart TD
    subgraph Leads["1. Lead Capture & Onboarding"]
        L_ENTRY["Lead (Website Form / Chatbot / Risk Profiler / Manual)"]
        L_QUAL["Lead Qualification & Appointments"]
        L_FORMS["Client Onboarding & Risk Profiler Forms"]
        L_ENTRY --> L_QUAL --> L_FORMS
    end

    subgraph Clients["2. Client Master (Central Profile)"]
        CL["Client (Individual / Minor / Organization)"]
        CL_ID["PAN & Client Classification (Auto-Minor Under 18)"]
        CL_CONTACT["Phones, WhatsApp, Emails, Addresses & Banks"]
        CL --> CL_ID
        CL --> CL_CONTACT
    end

    subgraph Family["3. Family & Independent People"]
        FM_IND["Family Member (Independent Record; Not Yet a Client)"]
        NOM_IND["Nominee (Independent Record; Not Yet a Client)"]
        FAM["Family (Family Head + Family Members Table)"]
        SYNC["Convert to Client & Cross-DocType Identity Sync"]

        FM_IND -->|"Added to Family"| FAM
        CL -->|"Heads or Joins Family"| FAM
        FM_IND -->|"Prefilled New Client"| SYNC
        NOM_IND -->|"Prefilled New Client"| SYNC
        SYNC -->|"Links & Updates Status to Active"| CL
    end

    subgraph Products["4. Investments, Mutual Funds & Insurance"]
        INV_PO["Post Office Investment & RD Account / Schedule"]
        INV_FIX["Fixed Investment (FD / Bond / NCD)"]
        INV_MF["MF Folio -> MF Transaction (SIP / Purchase / Redemption)"]
        INV_DEMAT["Demat Account"]
        INS_POL["Insurance Policy (Life / Health / Vehicle / General)"]

        OWN_HOLD["Joint Holders & Minor Guardian"]
        OWN_NOM["Nominees (Self-Nomination Blocked; Auto Relation & 100% Share)"]

        CL --> INV_PO
        CL --> INV_FIX
        CL --> INV_MF
        CL --> INV_DEMAT
        CL --> INS_POL

        INV_PO --> OWN_HOLD
        INV_FIX --> OWN_HOLD
        INV_MF --> OWN_HOLD
        INV_DEMAT --> OWN_HOLD

        INV_PO --> OWN_NOM
        INV_FIX --> OWN_NOM
        INV_MF --> OWN_NOM
        INV_DEMAT --> OWN_NOM
        INS_POL --> OWN_NOM
        NOM_IND -->|"Selected as Nominee"| OWN_NOM
    end

    subgraph Portfolio["5. Client 360 View & Servicing"]
        DASH["Client Dashboard (Investments, Insurance, Family, Banks & CRM)"]
        PAY["Payments"]
        SRV["Service Requests, Tasks & CRM Interactions"]
        REN["Renewals (Maturity Tracking & Manual Renewal)"]

        INV_PO --> DASH
        INV_FIX --> DASH
        INV_MF --> DASH
        INV_DEMAT --> DASH
        INS_POL --> DASH
        FAM --> DASH

        DASH --> PAY
        DASH --> SRV
        DASH --> REN
    end

    L_FORMS -->|"Creates or Updates Client"| CL
```
