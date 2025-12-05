# **📝 LOL 3D Card Generator PRD (Updated)**

## **1. Project Overview**

- **Product Name:** LOL 3D Card Generator (Working Title)
- **Core Value:** Visualize your League of Legends achievements (Tier, Most Champions) into a high-quality, interactive 3D digital card.
- **Business Model:** One-time purchase (Pay per Card Generation).
- **Data Source:** **OP.GG Crawling** (Changed from Riot API due to key expiration issues).

---

## **2. User Flow**

1. **Landing (Hero Section):**
    - **Showcase:** Display a rotating 3D card of "Faker" (Hide on bush #KR1) as a hero element to capture interest immediately.
    - **Action:** "Create Your Card" input field below the hero card.
2. **Input:** User enters Summoner Name & Tag (e.g., Hide on bush #KR1).
3. **Processing:** Server crawls OP.GG to fetch Tier, Win Rate, and Top 2 Champions.
4. **Generation:** 
    - Server generates a high-quality PNG card image with Tier patterns, Hexagon overlay, and QR Code.
    - Creates a unique "Story Page" URL.
5. **Preview:** User sees the generated card on a dedicated Story Page (`/s/[slug]`) with 3D interactive effects.
6. **Payment:** User clicks "Purchase High-Res / Remove Watermark" (Future) or pays upfront for generation.
7. **Delivery:** Digital card + Permanent Story Page link.

---

## **3. Functional Requirements**

### **3.1. Data Fetching (Crawler)**
| ID | Feature | Description | Priority | Status |
| --- | --- | --- | --- | --- |
| **F-01** | OP.GG Crawler | Crawl `op.gg/summoners/{region}/{name}-{tag}` to parse Tier, LP, Win Rate, and Most Champions. | P0 | ✅ Done |
| **F-02** | Meta Tag Parsing | Extract data from `og:description` and DOM elements for stability. | P0 | ✅ Done |
| **F-03** | Fallback Handling | Use default assets/values if crawling fails or structure changes. | P1 | ✅ Done |

### **3.2. Card Design & Rendering**
| ID | Feature | Description | Priority | Status |
| --- | --- | --- | --- | --- |
| **F-04** | Hero Card 3D | Auto-rotating, interactive 3D card on Landing Page (Faker's data). | P0 | ✅ Done |
| **F-05** | Image Generation | Server-side Canvas generation (PNG) with Tier Gradients, Noise, Hexagon Pattern. | P0 | ✅ Done |
| **F-06** | Visual Consistency | Ensure Hero Card (CSS 3D) and Generated Image (Canvas) look identical. | P0 | ✅ Done |
| **F-07** | QR Integration | Embed QR Code linking to the Story Page within the card design. | P0 | ✅ Done |

### **3.3. Payment**
| ID | Feature | Description | Priority | Status |
| --- | --- | --- | --- | --- |
| **F-08** | Lemon Squeezy | Integrate Checkout API for one-time payments. | P0 | 🚧 In Progress |
| **F-09** | Webhook Handler | Update order status in DB upon successful payment (`order_created`). | P0 | ✅ Done |
| **F-10** | Checkout Redirect | Connect Pricing/Generate button to Lemon Squeezy Checkout. | P0 | 🚧 Testing |

---

## **4. Technical Stack**

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **Visuals:** CSS 3D Transforms (Hero), `@napi-rs/canvas` (Generation)
- **Data:** `cheerio` (HTML Parsing from OP.GG)
- **Payment:** Lemon Squeezy API
- **Database:** PostgreSQL (via `pg`)

---

## **5. Roadmap & Status**

1.  **Phase 1: MVP (Current)**
    *   ✅ Landing Page with 3D Hero Card.
    *   ✅ OP.GG Crawler implementation.
    *   ✅ Image Generation Engine (Canvas) matching Hero design.
    *   ✅ Story Page (`/s/[slug]`) with interactive 3D viewer.
    *   ✅ QR Code Integration.
    *   🚧 **Next:** Finalize Payment Flow Testing.

2.  **Phase 2: Polish & Launch**
    *   Add "Download Image" button.
    *   Mobile responsiveness tuning.
    *   SEO Meta tags for Story Pages.

---

## **6. Payment Plan (Business & Implementation)**

### **6.1 Pricing Model**
| Plan | Price | Features |
| --- | --- | --- |
| **Standard Card** | **$1.00** | • High-Res Digital Card (PNG)<br>• Permanent Story Page Link<br>• QR Code Integration<br>• No Watermark |

### **6.2 Implementation Plan (Step-by-Step)**

1.  **Product Setup (Lemon Squeezy Dashboard)**
    *   Create Product: "LOL Summoner Card (Standard)"
    *   Set Price: $1.00 (One-time payment)
    *   Enable "Generate License Keys" (Optional, effectively Order ID is key)
    *   **Action:** Copy `VARIANT_ID` to `.env`.

2.  **Checkout Flow Integration**
    *   User clicks "Create Card" -> Checks DB for existing free preview (optional) or direct payment prompt.
    *   Call `/api/payment/checkout` -> Returns Lemon Squeezy Checkout URL.
    *   **Redirect:** User completes payment on Lemon Squeezy.

3.  **Webhook Verification (Server-Side)**
    *   Listener: `/api/webhooks/lemon-squeezy`
    *   Event: `order_created`
    *   Action: Verify Signature -> Find pending `UserOrder` -> Update status to `PAID`.
    *   **Post-Action:** Trigger Email (Lemon Squeezy handles receipt) / Unlock Download on Story Page.

4.  **Testing Strategy**
    *   Use Lemon Squeezy "Test Mode".
    *   Use Test Card Numbers (e.g., 4242...) to simulate success.
    *   Verify DB state changes (`status: pending` -> `paid`).
