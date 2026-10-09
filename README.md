# M Surya Teja - Portfolio Website

A developer-focused portfolio for **M Surya Teja** (Senior Backend Engineer | Golang), built with clean Vanilla HTML5, CSS3, and JavaScript, designed around a terminal/IDE developer aesthetic.

## Features

- **Header / Hero (`>_ who-am-I`)**:
  - Name: **M Surya Teja**
  - Role: **Senior Backend Engineer | Golang**
  - Location: **Ongole, Andhra Pradesh, India**
  - Instant contact pills with one-click copy buttons for Phone (`+91-8699605143`) and Email (`suryatejam98@gmail.com`).
  - Quick external links to **GitHub**, **GitLab**, and **LinkedIn**.
- **About Section**:
  - Full resume narrative emphasizing 6+ years of distributed systems, Go-kit, PostgreSQL, Docker, Kubernetes, AWS Step Functions, and real-time SSE.
  - Highlights chips (6+ Years, Golang Core, Distributed Systems, SSE & Caching, AI Agents).
- **Technical Skills**:
  - Categorized badges for **Languages**, **Database & Caching**, **Messaging & Real-Time**, **Backend Architecture**, **Cloud & Infrastructure**, **Monitoring & Observability**, and **Development & Collaboration**.
- **Experience & Education Overview**:
  - Timeline of roles at **Fountane** and **Gopherslab Technologies**.
  - Degree information from **Lovely Professional University**.
- **Projects (Option A - Collapsible Tabs)**:
  - Global **"Collapse All Tabs" / "Expand All Tabs"** toggle button.
  - Smooth collapsible accordion tabs for:
    - `01. ASI - PMS` [Active]
    - `02. Rakuten Viki` [Production Scale]
    - `03. Help Now` [Healthcare & FinTech]
    - `04. Hackathon` [Internal Product]
  - Complete resume bullet points preserved under each project.
- **Bottom Contact Section**:
  - Dedicated connection cards with copy-to-clipboard functionality and links.
- **Theme Switcher**:
  - **🟢 Terminal Emerald**: Deep charcoal with neon green accents and glowing terminal cursor.
  - **⚪ Minimal Obsidian**: High-contrast, sleek monochrome black-and-white engineer aesthetic.
  - Automatically saved to `localStorage`.
- **Print / PDF Export**:
  - One-click print styling (`@media print`) formatted as a clean resume document.

## Running Locally

To preview locally:

```bash
# Using Python
python3 -m http.server 8080

# Or using Node / npx
npx serve .
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

## Deployment to GitHub Pages

Since this repository is a static site (`index.html`, `style.css`, `app.js`), you can host it for free on GitHub Pages:

1. Push to your repository:
   ```bash
   git add .
   git commit -m "feat: portfolio website with Option A collapsible terminal layout"
   git push origin main
   ```
2. In your GitHub repository settings, navigate to **Pages** &rarr; set Branch to **main** and `/ (root)`.
3. Your portfolio will be live at `https://suryateja1698.github.io/portfolio/`.
