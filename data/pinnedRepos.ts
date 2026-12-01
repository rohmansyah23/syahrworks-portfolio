import type { PinnedRepo } from "@/lib/types";

/**
 * Snapshot manual repo pin GitHub (diperbarui: 2026-12-01).
 *
 * Dipakai HANYA sebagai fallback saat GitHub GraphQL gagal (token mati /
 * rate limit / offline) supaya section Pinned Repos tidak pernah kosong.
 * Urutan mengikuti urutan pin di GitHub. `id` hanya dipakai sebagai key React.
 *
 * Perbarui file ini bila repo yang di-pin berubah atau angka bintang/fork
 * sudah jauh berbeda dari GitHub.
 */
export const pinnedReposSnapshot: PinnedRepo[] = [
  {
    id: 1,
    name: "syahrworks-portfolio",
    full_name: "rohmansyah23/syahrworks-portfolio",
    description:
      "Personal portfolio of Muhammad Rohman Syah (SyahrWorks) — full-stack developer. Built from scratch with Next.js 16, React 19, TypeScript, and Tailwind CSS 4. Bilingual (EN/ID), editorial design, dark mode, and static-generated pages. Deployed on Vercel.",
    html_url: "https://github.com/rohmansyah23/syahrworks-portfolio",
    language: "TypeScript",
    stargazers_count: 3,
    forks_count: 2,
    fork: false,
  },
  {
    id: 2,
    name: "Shress",
    full_name: "rohmansyah23/Shress",
    description:
      "Multi-tenant financial reporting for Indonesian SMEs. Offline-aware Flutter app for transaction tracking, debt management (piutang), consignment (titipan), QRIS payments, and P&L reports — Supabase with RBAC (Owner/Manager/Staff), auto FCM alerts (CUD + recap 17/18/19 WIB), and CSV/Excel/SQL/JSON export.",
    html_url: "https://github.com/rohmansyah23/Shress",
    language: "Dart",
    stargazers_count: 2,
    forks_count: 0,
    fork: false,
  },
  {
    id: 3,
    name: "QC-Mobile-App",
    full_name: "rohmansyah23/QC-Mobile-App",
    description:
      "Aplikasi pencatatan keuangan berdua eksklusif untuk pasangan, berdesain flat-minimalist dengan Flutter & Supabase.",
    html_url: "https://github.com/rohmansyah23/QC-Mobile-App",
    language: "Dart",
    stargazers_count: 1,
    forks_count: 0,
    fork: false,
  },
  {
    id: 4,
    name: "syahrclips-tools",
    full_name: "rohmansyah23/syahrclips-tools",
    description: null,
    html_url: "https://github.com/rohmansyah23/syahrclips-tools",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
  },
  {
    id: 5,
    name: "ai-go",
    full_name: "rohmansyah23/ai-go",
    description:
      "A smart warehouse assistant chatbot built with Go (Gin Gonic) and Google Gemini API, featuring both rule-based and AI-powered conversations.",
    html_url: "https://github.com/rohmansyah23/ai-go",
    language: "HTML",
    stargazers_count: 1,
    forks_count: 0,
    fork: false,
  },
  {
    id: 6,
    name: "eat-scroll",
    full_name: "rohmansyah23/eat-scroll",
    description:
      "Hands-free auto scrolling for Android. Read Threads, comics, articles, Reddit, and more while eating, commuting, or using one hand.",
    html_url: "https://github.com/rohmansyah23/eat-scroll",
    language: "Dart",
    stargazers_count: 3,
    forks_count: 0,
    fork: false,
  },
];
