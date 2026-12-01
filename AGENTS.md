# AGENTS.md — syahrworks-portfolio (instruksi universal untuk coding agent)

Dokumen ini dibaca otomatis oleh berbagai coding agent (opencode, Cursor, Claude Code, Codex, Gemini CLI, dll).
Sebelum menulis kode, agent WAJIB membaca:
- `docs/PRD.md` — requirements lengkap
- `docs/PROMPT.md` — super prompt eksekusi (instruksi langkah-demi-langkah)
- `docs/DEPLOY.md` — hosting & deploy produksi (WAJIB dibaca sebelum push; push deploy = `git push origin master` via Vercel Git Integration)
- `docs/DEPLOY-VERCEL-FALLBACK.md` — ARSIP jejak migrasi VPS → Vercel (Okt 2026, sudah dieksekusi penuh)
- `docs/COPYWRITING.md` — standar copywriting "anti AI-slop" (target HRD/full-time) — WAJIB sebelum mengubah teks konten/UI/metadata.
- `docs/SEO.md` — strategi SEO, runbook GSC & konsolidasi brand (WAJIB sebelum mengubah metadata/canonical/hreflang/JSON-LD).

---

## 1. Project Overview
- Portfolio v2 milik **Muhammad Rohman Syah (SyahrWorks)**, dibangun 100% dari nol.
- Stack: **Next.js 16 · React 19 · TypeScript 5 · Tailwind CSS 4** (CSS-first, tanpa `tailwind.config.js`).
- Arsitektur: App Router, multi-page 5 halaman: **Home, About, Journey, Blog (+detail), Projects** + 404.
- Deploy: **Vercel permanen** → `https://syahrworks.com` · auto-deploy via Vercel Git Integration pada `git push origin master` (detail: `docs/DEPLOY.md`) · Repo deploy: `rohmansyah23/syahrworks-portfolio` (remote `origin`) · Project Vercel: `syahrworks` · Riwayat: VPS `103.160.213.205` + workflow `deploy.yml` sudah dinonaktifkan/dihapus Okt 2026.
- Bahasa percakapan dengan user: **Bahasa Indonesia**. Konten proyek/pengalaman boleh English (konsisten data lama), artikel blog Bahasa Indonesia.

## 2. Rules Wajib (Hard Constraints)
- **DILARANG** menyentuh/memodifikasi `D:\A-Projek\Web\next-portfolio` (repo arsip lama). Hanya dipakai sebagai SUMBER KONTEN: `data.json` + `public/` (gambar).
- **DILARANG** menyalin teks/konten milik ShinyQ (Kurniadi) — struktur halaman boleh diadopsi, konten & bahasa desain TIDAK.
- **TANPA database** (Neon/Postgres, Prisma, ORM, migrasi), tanpa autentikasi, tanpa CMS/dashboard. Konten 100% statis via modul TS di `data/`.
- Satu-satunya fitur dinamis: **GitHub Pinned Repos** (server fetch + cache revalidate, fallback wajib) dan **Visitor Counter** (CountAPI revival `countapi.mileshilliard.com`, server fetch + revalidate 3600s + fallback wajib, tampil di hero spec-sheet home).
- **TANPA** efek typewriter, `react-scroll`, `@next/font`, firebase, sendgrid.

## 3. Stack & Commands
- Scaffold: `create-next-app@latest` (TypeScript, App Router, Tailwind, ESLint, import alias `@/*`, tanpa src/).
- Font (`next/font/google`): **Instrument Serif** (display) · **Inter** (body) · **JetBrains Mono** (label/angka).
- Runtime deps: `lucide-react`, `react-icons`, `framer-motion`, `cva`, `clsx`, `tailwind-merge`, `@radix-ui/react-dialog`, `react-markdown`, `react-toastify`. Dark mode pakai provider kustom `components/ThemeProvider.tsx` (`useServerInsertedHTML` + context, tanpa library).
- Env: `NEXT_PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/xdaqpdrl` · `GITHUB_API_TOKEN` (opsional, server-only).
- Commands:
  - `npm install`
  - `npm run dev`
  - `npm run lint`
  - `npm run build`
- **Di Android/Termux:** JANGAN jalankan perintah npm langsung di `/storage/emulated/0` (filesystem FUSE: tanpa symlink, sangat lambat). WAJIB pakai `~/.local/bin/android-build.sh` (helper global di filesystem internal). Lihat `docs/ANDROID.md` untuk detail root cause/troubleshooting.

## 4. Arsitektur File
```
app/                        # [lang]/layout (root: html lang per locale), [lang]/ 6 halaman + blog/[slug], not-found, page.tsx (redirect / → /en), sitemap, robots, globals.css
components/                 # Header, Footer, home/*, about/*, journey/*, blog/*, projects/*, ui/*
data/                       # ui/{en,id}.ts (dictionary UI), en/ & id/ (konten per locale), techStack, socials (shared)
lib/                        # i18n.ts (Locale, getData, getDictionary, localePath), counter.ts (visitor count), github.ts, utils.ts, types.ts
public/                     # salinan aset dari repo lama (foto, gambar proyek, favicon)
docs/                       # PRD.md, PROMPT.md (sumber spesifikasi), I18N.md, ENGLISH.md
```

## 5. Data Model (ringkasan)
- `main` → name, logo="SyahrWorks" (wordmark), tagline, titles[] (peran, hero statis tanpa typewriter), heroImage, getInTouch[].
- `techStack` → 3 grup: Backend / Frontend / Tools.
- `about` → aboutImage, intro, philosophy[], workingStyle[], favoriteTech[], quote, resumeUrl.
- `journey` → 4 tab filter: `Experience | Education | Certification | Competition`. Item kerja memakai `type: Full-Time|Part-Time` (dikumpulkan di tab Experience, urutan endDate desc dengan item berjalan "Present" di paling atas, badge tipe kecil di kartu). Konten: 1 Full-Time (Freelance), 2 Part-Time (SMKS Jakarta 1, Milagros), 2 Education (UBSI, SMKS Jakarta 1), 3 BNSP Certification, Competition (placeholder).
- `projects` → 13 proyek: SyahrWorks Portfolio, CroCode, PawsCare, QC Mobile, Auto-Refresh Bot, Red Line Guardian AI, Pustaka Booking, AI Go, Eat Scroll, Taskbar Navigator, Catering Mama Akbar, Milagros Web, Shress. Field: role, techStack[], tags[] (kategori), githubUrl/liveUrl/docUrl, gallery[].
- `blog` → slug, title, date, excerpt, coverImage, tags, category, readingTime, author, featured, body (markdown). Mulai 1–2 artikel.
- `socials` → GitHub, Instagram, LinkedIn, YouTube, WhatsApp.
- `pinnedRepos` → **snapshot manual** 6 repo GitHub di `data/pinnedRepos.ts`, dipakai sebagai fallback saat GitHub GraphQL gagal (token kosong/ditolak, rate limit, timeout, belum ada pin) supaya section Pinned Repos tidak pernah kosong. Perbarui file itu bila pin/angka bintang berubah. Setiap kegagalan di-log `[pinned-repos] <alasan>` ke console (terlihat di Vercel Logs); pesan penyebab spesifik hanya tampil di dev, produksi memakai teks netral (`pinnedReposSnapshotNote`).

## 6. Design System — "Editorial Anti-Slop" (referensi: tasteskill.dev)
**Prinsip:** typography-led, whitespace besar, palet dibatasi, detail halus. Jangan membuat desain yang terlihat seperti "template AI generik".

### Anti-Slop Checklist (WAJIB)
- ❌ Tanpa gradient ungu/indigo, tanpa "blob" background, tanpa glassmorphism.
- ❌ Tanpa hero centered + floating icon circles / efek typewriter.
- ❌ Tanpa emoji sebagai label section; tanpa look default shadcn (rounded-xl + shadow abu di semua elemen).
- ❌ Tanpa grid 3 kolom identik tanpa hierarki.
- ✅ Typografi jadi hero: heading besar serif, tight, hierarki jelas.
- ✅ Palet dibatasi (2–3 warna) + whitespace besar.
- ✅ Detail halus: hairline border, index number, micro-label uppercase + letter-spacing.
- ✅ Motion minimal & bertujuan (200–300ms) — bukan animasi dekoratif/loop.
- ✅ Konten-first: screenshot proyek & angka nyata lebih menonjol daripada ikon dekoratif.

### Palet & Tipografi
- Background `#FAFAF9` (default **light**) / dark `#0A0A0A` · Ink `#111111` / `#E6E6E6` · Muted `#6B7280`/`#A1A1AA` · Accent **deep violet (hemat)** · Hairline `#E5E5E5`/`#262626`.
- Heading: Instrument Serif. Body: Inter. Mono: JetBrains Mono (micro-label uppercase `tracking-widest` ~0.7rem, contoh `01 / ABOUT`).
- Kartu flat hairline, radius kecil (2–6px); button primary **solid ink** (bukan pill ungu); grid proyek **asimetris/bento**.

## 7. Non-Goals
- Tidak menambah fitur dinamis lain (R2, KV, database, auth).
- Tidak membuat dashboard admin/CMS.
- Tidak mengubah repo lama.

---

## 9. Catatan Lokal Proyek (Local Projects)

- **Helper global** `~/.local/bin/android-build.sh` (di filesystem internal) berlaku untuk **SEMUA** proyek lokal di perangkat ini (Next.js, Node.js, atau lainnya). Helper mendeteksi root repo dari CWD — jarak lokasi repos tidak relevan.
- **Mirror path**: `~/build/<nama-repo>` (dari `basename` root repo).
- Jika Anda ingin menggunakan `~/.local/bin/android-build.sh` dari **proyek lain** (bukan syahrworks-portfolio), cukup jalankan dari folder project tersebut.
- **Untuk proyek yang bukan syahrworks-portfolio** — silakan baca `docs/ANDROID.md` di repo asal (lokasi-agnostik).

## 8. Verification Checklist
- [ ] `npm install` tanpa error peer deps.
- [ ] `npm run lint` tanpa error.
- [ ] `npm run build` LOLOS (build statis + `generateStaticParams`; PinnedRepos tidak menghambat build; tetap sukses tanpa env).
- [ ] `npm run dev` manual test: 5 halaman, 404, dark/light toggle, responsive, filter Journey (5 tab), search+filter Blog + detail, filter Projects + modal + galeri, form kontak (validasi + toast), PinnedRepos tampil.
- [ ] Anti-Slop Checklist §6 terpenuhi secara visual.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
