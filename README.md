# 🛡️ **BLAULT — Secure File Storage & Emergency Management System**

> *“What if your medical records could save your life — even when you can’t speak for yourself?”*

Blault is a decentralized platform that lets users **securely store**, **share**, and **grant emergency access** to important files.
It ensures that your medical records, IDs, and legal documents remain **private**, **verifiable**, and **accessible only to those you trust** — when it truly matters.

---

## 🌍 The Problem

Imagine this:
A man, *Baba Tunde*, gets into an accident in Lagos. He’s unconscious.
Paramedics rush him to the hospital, but no one knows his blood type, allergies, or emergency contact. Minutes are ticking away.

This story happens every day — across Nigeria, Africa, and the world.

According to **WHO** and **World Bank**:

* Over **1.5 million preventable deaths yearly** are linked to lack of timely medical data.
* About **30% of emergency cases** in developing nations fail because crucial records can’t be accessed quickly.
* In Nigeria alone, thousands lose lives or assets yearly due to missing identity or medical details.

**Blault** was built to change that — ensuring that *life-saving data is never locked away when it’s needed most.*

---

## 💡 The Solution — **BLAULT**

Blault blends **encryption**, **blockchain**, and **smart access control** to keep your data safe yet instantly accessible to trusted people.

With Blault, you can:

✅ **Upload and encrypt files** directly from your wallet.
🔐 **Grant access** to trusted contacts like doctors or family.
🚨 **Assign emergency responders** who can view your files only in crisis.
📜 **Track all file activities** transparently on-chain.

No central servers, no leaks — only full control and privacy.

---

## ⚙️ How It Works

1. **File Upload**

   * Files are encrypted locally using your wallet’s unique signature.
   * Encrypted content is stored in Supabase.
   * File metadata and permissions are stored on the BlockDAG chain.

2. **Access Management**

   * You can add or remove wallet addresses for file access.
   * Authorized users receive their own encrypted decryption keys.

3. **Emergency Mode**

   * You can mark files as *“emergency accessible.”*
   * Assigned responders (e.g. hospital, next of kin) can access them in verified emergencies.

4. **Transparency**

   * Every access event is logged immutably on-chain — no disputes, no hidden edits.

---

## 🧱 System Overview

| Component                                 | Description                                                      |
| ----------------------------------------- | ---------------------------------------------------------------- |
| **Smart Contract (FileStorageV3.sol)**    | Stores file ownership, access control, and emergency logic.      |
| **Supabase**                              | Handles encrypted file storage & metadata.                       |
| **Supabase Schema (supabase_schema.sql)** | Predefined structure for replicating the same backend instantly. |
| **Encryption Layer**                      | Uses AES + wallet signature for encryption/decryption.           |
| **Frontend (Vite + React)**               | User dashboard for file upload and management.                   |
| **WalletConnect**                         | For authentication and signing transactions.                     |

---

## 📂 Project Structure

```
root/
│
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/           # App screens
│   ├── utils/           # Encryption & wagmi config
│
├── FileStorageV3.sol     # Smart contract file
├── supabase_schema.sql   # Database schema for easy setup
├── .env.example
├── vite.config.ts
├── wagmi.ts              # Blockchain setup
└── README.md
```

---

## 🔐 Environment Setup

1️⃣ **Duplicate** `.env.example` and rename it `.env`.
2️⃣ **Fill in** your Supabase and WalletConnect details.

```bash
# Supabase
VITE_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# WalletConnect
VITE_WALLET_CONNECT_ID=your_wallet_connect_project_id
```

> Example:
>
> ```
> VITE_PUBLIC_SUPABASE_URL=https://abcd1234.supabase.co
> VITE_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
> VITE_WALLET_CONNECT_ID=abcd1234567890abcd1234567890abcd
> ```

---

## ⚡ Supabase Setup

To create your own database structure:

1. Log in to your [Supabase Dashboard](https://supabase.io).
2. Create a new project.
3. Navigate to **SQL Editor**.
4. Copy all content from `supabase_schema.sql` (found in the root folder).
5. Paste and run it.

✅ This will automatically generate all tables and relationships needed for Blault to work.

---

## ⚡ Smart Contract

**File:** `FileStorageV3.sol`
**Network:** BlockDAG Sepolia Testnet
**Compiler:** Solidity ^0.8.0
**Address:** `0x06cc01278b3e60fFAF4096ccd08e9Cc6D1D51722`

### Features:

* Upload & encrypt file metadata
* Grant/revoke access
* Manage emergency responders
* Mark and auto-enable emergency access
* View immutable access logs

---

## 💻 Local Setup

```bash
# Clone repo
git clone https://github.com/canhamzacode/blault
cd blault

# Install dependencies
npm install

# Run locally
npm run dev
```

Visit → [http://localhost:5173](http://localhost:5173)

---

## 🧩 Encryption Process

1. User signs a message → generates AES key.
2. File is encrypted client-side with that key.
3. Encrypted file uploaded to Supabase.
4. File hash & access metadata stored on BlockDAG.
5. Only authorized wallets can decrypt using their keys.

🛡️ No one, not even Blault’s team, can read your files.

---

## 💬 FAQ

**Q1:** What if I lose access to my wallet?
🟢 Your trusted emergency contacts can access your marked files.

**Q2:** Are my files stored on-chain?
🟢 No, only file hashes and permissions. The encrypted file itself lives securely in Supabase.

**Q3:** Why BlockDAG?
🟢 BlockDAG offers faster confirmation times and low gas fees — ideal for real-time access control.

**Q4:** Can I revoke someone’s access?
🟢 Yes, instantly on-chain. Their keys are invalidated immediately.

---

## 🎥 Walkthrough Demo

🔗 **Watch Demo:** [Loom — Blault Secure File & Emergency System](https://www.loom.com/share/28a5d5382f514312b74007b4fb2b3d51?sid=fa63ae5b-455f-43b4-9a9c-9710ec7fd0e1)

---

## 🧭 Pitch Deck

📑 **View the full Blault Pitch Deck:**
👉 [https://www.figma.com/deck/kO73drXWEKgr9j6YE1K440/Blault-Presentation?node-id=49-133&t=LpFXpHVHn0ccYScE-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1](https://www.figma.com/deck/kO73drXWEKgr9j6YE1K440/Blault-Presentation?node-id=49-133&t=LpFXpHVHn0ccYScE-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1)

---
