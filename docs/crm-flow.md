```mermaid
flowchart TD
    subgraph Entry["1. Customer Entry"]
        E_LEAD["New Lead (Website / Manual / Referral)"]
        E_XSELL["Existing Client Cross-Sell (New Lead)"]
        E_MAN_CL["Direct Client Onboarding (No Lead)"]
        E_PROMO["Related Person Becoming Client"]
        E_DIRECT["Direct Investment / Migration Entry"]
    end

    subgraph Sales["2. Sales & Qualification"]
        L_QUAL["Lead Qualification & Outcome (New -> Contacted / Nurturing -> Qualified -> Proposal)"]
        L_DEC{"Lead Outcome?"}
        L_LOST["Closed as Lost or Junk"]
        L_WON_NOTE{"When Lead Marks Won (Unresolved Rule)"}
        L_WON_EARLY["Won at Onboarding Agreement"]
    end

    subgraph Identity["3. Customer Identification & Setup"]
        DUP{"Duplicate Check"}
        P_NEW["Create Person or Entity Profile"]
        P_EXIST["Reuse Existing Profile (Same Person)"]
        C_REUSE["Reuse Existing Client"]
        C_ONB["Client Onboarding & KYC (Onboarding -> Active)"]
        C_TYPE{"Customer Type?"}
        C_IND["Individual or Minor"]
        C_ORG["Organization (Company / HUF / Trust / LLP / Partnership / Society)"]
        REL["Family Grouping or Organization Governance"]
    end

    subgraph Product["4. Product Selection & Processing"]
        CAT["Product Selection (Provider -> Product -> Plan)"]
        SHAPE{"Product Path?"}
        REF["Referral Case (Demat / Bank Account / Loan -> Opened or Disbursed -> Closed)"]
        REF_NO["No Investment or AUM Created"]
        APP["Application Processing (Draft -> Submitted -> In Process -> Approved / Rejected -> Issued / Cancelled)"]
        L_WON_LATE["Won After Investment Issued"]
    end

    subgraph Portfolio["5. Investment, Ownership & AUM"]
        HLD["Investment / Holding (Active -> Matured / Lapsed / Claimed / Closed)"]
        OWN["Ownership Assignment (Primary Owner, Joint Holders, Guardians, Nominees)"]
        VAL["Valuation & Ongoing Servicing (Value Updates, Reviews, Reminders, Requests & Claims)"]
        AUM{"Primary Owner Type? (Protection & Referrals Excluded)"}
        AUM_P["Personal AUM"]
        AUM_E["Entity AUM (Reported Separately)"]
    end

    subgraph Future["Phase 2 Future Scope"]
        P2["Transactions & SIPs  |  Commission Reconciliation  |  Client Portal & Consent"]
    end

    E_LEAD --> L_QUAL
    E_XSELL --> L_QUAL
    L_QUAL --> L_DEC
    L_DEC -->|"Lost / Junk"| L_LOST
    L_DEC -->|"Proceed"| L_WON_NOTE
    L_WON_NOTE -->|"New Client Path"| L_WON_EARLY --> DUP
    L_WON_NOTE -->|"Cross-Sell Path"| DUP

    E_MAN_CL --> DUP
    E_PROMO --> P_EXIST

    DUP -->|"New"| P_NEW --> C_ONB
    DUP -->|"Existing Person, No Client"| P_EXIST --> C_ONB
    DUP -->|"Existing Client"| C_REUSE --> C_TYPE
    C_ONB --> C_TYPE

    C_TYPE -->|"Individual / Minor"| C_IND --> REL
    C_TYPE -->|"Organization"| C_ORG --> REL
    C_IND --> SHAPE
    C_ORG --> SHAPE
    CAT --> SHAPE

    SHAPE -->|"Referral"| REF --> REF_NO
    SHAPE -->|"Investment / Deposit / Protection"| APP
    APP -->|"Issued"| HLD
    APP -->|"Issued"| L_WON_LATE

    E_DIRECT --> HLD
    HLD --> OWN --> VAL --> AUM
    AUM -->|"Individual / Minor"| AUM_P
    AUM -->|"Organization"| AUM_E

    HLD -.-> P2
    REF -.-> P2
```

```mermaid
flowchart TD
    subgraph People["1. People & Client Lifecycle"]
        REL_P["Related Person (e.g. Newborn: No Client, No KYC, No AUM)"]
        PROMO["Becomes Client Later (Reuses Same Person Record)"]
        IND["Individual Client (Onboarding -> Active <-> Dormant -> Closed)"]
        MIN["Minor Client (No PAN Needed; Can Be Active with Zero Investments)"]
        MAJ["Reaches Age 18 (Guardian Authority Expires; KYC & PAN Refresh Review)"]

        REL_P -->|"Starts Investing"| PROMO
        PROMO --> MIN
        PROMO --> IND
        MIN -->|"Turns 18"| MAJ --> IND
    end

    subgraph Family["2. Family Grouping (Never Owns Investments)"]
        FAM["Family (Grouping Only — No PAN, No Assets, No Ownership)"]
        F_HEAD["Family Head (Mandatory Active Individual Client in Primary Family)"]
        F_MEM["Family Membership (Spouse / Parent / Child; Multiple Families Allowed, One Primary)"]
        P_REL["Personal Relationships (Spouse / Parent / Child — Family Map Only, No Legal Power)"]

        IND -->|"Heads Primary Family"| F_HEAD --> FAM
        IND -->|"Primary or Secondary"| F_MEM --> FAM
        MIN -->|"Member Only (Never Head)"| F_MEM
        REL_P -->|"Member Without Client or AUM"| F_MEM
        IND <--> P_REL
        MIN <--> P_REL
        REL_P <--> P_REL
    end

    subgraph Ownership["3. Actual Investment Ownership (Holding Party)"]
        HLD["Investment / Holding"]
        OWN1["Primary Owner (100% Personal AUM)"]
        OWN2["Joint Holders (Up to 2 Co-Owners; Joint Badge, Zero AUM)"]
        MIN_OWN["Minor as Sole Owner (Cannot Have Joint Holders)"]
        GRD["Minor Guardian (Per-Investment Authority Only; Expires at 18)"]
        NOM["Nominees (Shares Total 100%; Not an Owner; Minor Nominee Needs Guardian)"]

        HLD --> OWN1
        HLD --> OWN2
        HLD --> MIN_OWN
        HLD --> GRD
        HLD --> NOM

        IND --> OWN1
        IND --> OWN2
        MIN --> MIN_OWN
        IND -->|"Acts For Minor Owner or Nominee"| GRD
        REL_P -->|"Can Be Guardian or Nominee"| NOM
    end

    subgraph Events["4. Death, Survivor Transfer & Claim Settlement"]
        DEATH["Death of Primary Owner (Client Closed as Deceased)"]
        TYPE{"Investment Type?"}
        SURV["Joint Holding: Joint Holder Becomes Primary Owner (Nominees & Guardian Deactivated)"]
        CLAIM["Insurance / Single Policy: Claim Filed -> Old Policy Closed -> Proceeds to Nominee as New Owner"]
        HEAD_CHK{"Was Deceased the Family Head?"}
        NEW_HEAD["Assign New Active Individual Client as Family Head"]

        DEATH --> TYPE
        TYPE -->|"Joint"| SURV
        TYPE -->|"Policy / Single"| CLAIM
        DEATH --> HEAD_CHK
        HEAD_CHK -->|"Yes"| NEW_HEAD --> FAM
    end
```

```mermaid
flowchart TD
    subgraph Types["1. Organization Types & Identity"]
        CO["Company (PAN & CIN)"]
        HUF["HUF (PAN)"]
        OTH["Partnership / LLP / Trust / Society / Other (PAN & Registration / LLPIN)"]
        ORG_CL["Organization Profile & Client (Separate Legal Person)"]

        CO --> ORG_CL
        HUF --> ORG_CL
        OTH --> ORG_CL
    end

    subgraph Gov["2. Governance Roles (Not Investment Owners)"]
        PEOPLE["Individual People (Directors / Partners / Trustees / Family Members)"]
        UBO["Beneficial Owners (Ownership % for Compliance Only)"]
        SIG["Authorized Signatories (Acts Within Scope for Entity)"]
        KARTA["Karta (Manages HUF; History Preserved on Change)"]

        PEOPLE --> UBO --> ORG_CL
        PEOPLE --> SIG --> ORG_CL
        PEOPLE --> KARTA --> HUF
    end

    subgraph FamLink["3. Optional Family Grouping"]
        FAM["Family (Grouping Only — Organization Cannot Be Family Head)"]
        ORG_CL -.->|"Member: Family Business / HUF / Family Trust"| FAM
    end

    subgraph AUM["4. Organization-Owned Investments & AUM Separation"]
        H_ORG["Organization-Owned Investment (Entity Itself is Sole Primary Owner)"]
        E_AUM["Entity AUM (Reported on Separate Entity Line)"]
        P_AUM["Personal AUM (Individual Holdings Only — Strictly Separate from Entity AUM)"]

        ORG_CL -->|"Sole Legal Owner"| H_ORG --> E_AUM
        PEOPLE -.->|"Personal Investments Only"| P_AUM
    end
```
