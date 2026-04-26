<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

# 📚 StudyBuddy

**StudyBuddy** is a full-featured, browser-based study companion application designed to help students organize their learning sessions, take structured notes, and track their progress over time — all from a single interface with zero backend dependencies.

The app runs entirely in the browser. No accounts, no servers, no subscriptions. All data is persisted locally using `localStorage`, giving users full ownership of their study data.

---

## Table of Contents

- [Motivation](#motivation)
- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Technical Highlights](#technical-highlights)
- [Getting Started](#getting-started)
- [Screenshots](#screenshots)
- [Roadmap](#roadmap)
- [License](#license)

---

## Motivation

As a student, I found myself constantly switching between YouTube, PDF readers, note-taking apps, timers, and flashcard tools. Each tool lived in a separate tab or app, breaking my focus and making it hard to keep everything organized in one place.

StudyBuddy was built to solve that problem — a single application where I can watch a lecture, read a PDF, take notes side-by-side, track my study time, review flashcards, and reflect on what I learned, all without leaving the page.

I initially prototyped this in Python using Streamlit, but quickly hit limitations: the timer required page reruns to update, the layout was rigid, and the user experience felt static. I rebuilt the entire application from scratch using React, TypeScript, and modern web technologies to deliver a responsive, real-time, and polished experience.

---

## Features

### 📝 Multi-Source Note-Taking
- **Video + Notes** — Paste a YouTube URL and take notes side-by-side with the embedded video. The layout adapts responsively for desktop and mobile.
- **PDF + Notes** — Upload a PDF file and view it alongside a note editor. Uses the browser's native PDF renderer for fast, reliable viewing.
- **Article + Notes** — Paste any article URL to view it in an embedded frame with a companion note editor.

### ✨ Article Key Points Extraction
- Fetches article content through free CORS proxies (`allorigins`, `corsproxy.io`)
- Parses HTML using the DOM API to extract main article text (strips navigation, ads, footers, scripts)
- Runs a **client-side heuristic NLP algorithm** that scores sentences based on:
  - Position in the article (first/last sentences weighted higher)
  - Presence of indicator words (e.g., "research shows", "important", "however")
  - Factual markers (numbers, percentages, quotes)
  - Sentence length (filters out fragments and overly long sentences)
- Surfaces the top 8 key sentences, which users can copy or inject directly into their notes
- **Completely free** — no API keys, no external AI services, runs entirely in the browser

### ⏱ Real-Time Study Timer
- Accurate stopwatch that ticks every second using `setInterval`
- Start, pause, and reset controls accessible from the top bar on every page
- Timer display is always visible in the sidebar for at-a-glance tracking

### 🍅 Pomodoro Timer
- Configurable work/short break/long break durations (default: 25/5/15 minutes)
- Animated SVG progress ring that fills as the phase progresses
- Automatic phase cycling: Work → Short Break → Work → ... → Long Break (every 4th pomodoro)
- Tracks total pomodoros completed per session

### 🗂 Flashcards with Spaced Repetition
- Create flashcards with a front (question) and back (answer)
- Click-to-flip interaction for quick review in the card grid
- **Dedicated Review Mode** implementing the **SM-2 spaced repetition algorithm**:
  - Rate each card: Again / Hard / Good / Easy
  - The algorithm adjusts the ease factor and review interval based on your rating
  - Cards are scheduled for future review based on performance
- Add cards with Enter key for fast input

### 📊 Study Analytics Dashboard
- **Bar charts** (built with pure CSS, no charting library) showing:
  - Study minutes per day (last 7 days)
  - Words written per day (last 7 days)
  - Pomodoros completed per day (last 7 days)
- Aggregate lifetime stats: total sessions, total study time, total words, total pomodoros, average session length
- Most-studied subjects breakdown (based on session tags)

### 🔍 Full-Text Note Search
- Search across all note sources (video, PDF, article, reflection) simultaneously
- Real-time results with highlighted matches and surrounding context
- Limits to 3 matches per source to keep results focused

### 🏷 Session Tags
- Tag study sessions with subjects (e.g., "math", "history", "biology") before saving
- Tags are displayed in session history and aggregated in analytics
- Filter history by tag to review subject-specific sessions

### 🎯 Study Goals & Task Management
- Set a daily study time target (in minutes) with a visual progress bar
- Built-in task checklist for planning what to study
- Progress tracking with completion count

### 🔇 Focus Ambient Sounds
- **White noise**, **brown noise**, and **pink noise** generators
- Built using the **Web Audio API** — generates noise buffers programmatically, no external audio files
- Adjustable volume slider
- Sounds loop seamlessly for uninterrupted focus

### 🧘 Focus Mode
- Hides the sidebar and right panel for a distraction-free study experience
- Timer remains visible in the top bar
- Toggle with a button or `Alt + F` keyboard shortcut

### ✏️ Reflection Journal
- Dedicated space to write about what you learned after each session
- Includes guided reflection prompts (key takeaways, difficult concepts, connections, open questions)
- Downloadable as a text file

### 📝 Markdown Support
- All note editors support **Markdown syntax**
- Toggle between Edit and Preview modes to see rendered output
- Supports headers, lists, code blocks, blockquotes, bold, italic, links, and horizontal rules

### 💾 Data Persistence & Portability
- All state (notes, flashcards, sessions, todos, settings) persisted to `localStorage`
- Notes survive page refreshes and browser restarts
- **Export sessions as JSON** for backup or sharing with classmates
- **Import sessions from JSON** with automatic deduplication
- **Export all notes as Markdown** in a single formatted file
- Individual note download as `.txt` from every editor

### 🌙 Dark/Light Theme
- Toggle between dark and light modes
- Preference persisted across sessions
- Smooth CSS transitions between themes

### ⌨️ Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Alt + S` | Start / Pause Timer |
| `Alt + F` | Toggle Focus Mode |
| `Alt + 1-9, 0` | Navigate to pages |
| `Alt + /` | Show shortcut reference |

### 🔥 Study Streak Tracking
- Calculates consecutive days of study activity
- Displayed prominently in the History page
- Motivates consistent study habits

### 💬 Daily Motivational Quotes
- Rotating quotes from notable figures displayed in the sidebar
- Changes daily based on the day of the year

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Browser (Client)                  │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐ │
│  │ Sidebar   │  │ Top Bar  │  │ Right Panel       │ │
│  │ - Nav     │  │ - Timer  │  │ - Study Goals     │ │
│  │ - Timer   │  │ - Tags   │  │ - Ambient Sounds  │ │
│  │ - Quote   │  │ - Export │  │                   │ │
│  │ - Theme   │  │ - Save   │  │                   │ │
│  └──────────┘  └──────────┘  └───────────────────┘ │
│                                                     │
│  ┌─────────────────────────────────────────────────┐│
│  │              Page Content Area                   ││
│  │  Video | PDF | Article | Flashcards | Pomodoro  ││
│  │  Summary | Reflection | Analytics | Search      ││
│  │  History                                        ││
│  └─────────────────────────────────────────────────┘│
│                                                     │
│  ┌──────────────────┐  ┌────────────────────────┐  │
│  │  Custom Hooks     │  │  Utilities             │  │
│  │  - useTimer       │  │  - articleExtractor    │  │
│  │  - usePomodoro    │  │  - sounds (Web Audio)  │  │
│  │  - useLocalStorage│  │  - quotes              │  │
│  └──────────────────┘  └────────────────────────┘  │
│                                                     │
│  ┌─────────────────────────────────────────────────┐│
│  │              localStorage                        ││
│  │  Notes, Sessions, Flashcards, Todos, Settings   ││
│  └─────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────┘
```

The application follows a **single-page architecture** with no backend. All state management is handled through React hooks and `localStorage`. The app is structured around:

- **Custom Hooks** for reusable stateful logic (timer, pomodoro, localStorage persistence)
- **Context API** for cross-cutting concerns (theme)
- **Page Components** for each major feature area
- **Shared Components** for reusable UI elements (NoteEditor, Sidebar, StudyGoals, AmbientPlayer)
- **Utility Modules** for pure logic (article extraction, sound generation, time formatting)

---

## Project Structure

```
study-buddy/
├── public/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── AmbientPlayer.tsx    # Focus sound generator (Web Audio API)
│   │   ├── FocusMode.tsx        # Distraction-free mode toggle
│   │   ├── NoteEditor.tsx       # Markdown-enabled note editor with preview
│   │   ├── Sidebar.tsx          # Navigation sidebar with timer & quotes
│   │   └── StudyGoals.tsx       # Daily goals & task checklist
│   │
│   ├── context/
│   │   └── ThemeContext.tsx      # Dark/light theme provider
│   │
│   ├── hooks/               # Custom React hooks
│   │   ├── useLocalStorage.ts   # Generic localStorage persistence hook
│   │   ├── usePomodoro.ts       # Pomodoro timer with phase management
│   │   └── useTimer.ts          # General-purpose stopwatch hook
│   │
│   ├── pages/               # Feature pages
│   │   ├── AnalyticsPage.tsx    # Charts & study statistics
│   │   ├── ArticlePage.tsx      # Article viewer + key point extraction
│   │   ├── FlashcardsPage.tsx   # Flashcard CRUD + SM-2 review mode
│   │   ├── HistoryPage.tsx      # Session history with tags & import/export
│   │   ├── PdfPage.tsx          # PDF viewer + notes
│   │   ├── PomodoroPage.tsx     # Pomodoro timer with progress ring
│   │   ├── ReflectionPage.tsx   # Learning reflection journal
│   │   ├── SearchPage.tsx       # Full-text search across all notes
│   │   ├── SummaryPage.tsx      # Current session statistics
│   │   └── VideoPage.tsx        # YouTube embed + notes
│   │
│   ├── utils/               # Pure utility modules
│   │   ├── articleExtractor.ts  # HTML parsing + heuristic key point extraction
│   │   ├── quotes.ts           # Motivational quote collection
│   │   └── sounds.ts           # Web Audio API noise generators
│   │
│   ├── App.tsx              # Root component, state management, routing
│   ├── index.css            # Tailwind directives + custom styles
│   ├── main.tsx             # React entry point
│   ├── types.ts             # TypeScript interfaces & type definitions
│   └── utils.ts             # General utilities (time formatting, download, etc.)
│
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Technical Highlights

### Client-Side Article Extraction & Summarization
The article extraction pipeline (`src/utils/articleExtractor.ts`) demonstrates practical NLP without external APIs:
1. Fetches HTML through CORS proxies to bypass browser same-origin restrictions
2. Uses the `DOMParser` API to parse HTML and strip non-content elements (nav, footer, ads, scripts)
3. Identifies the main content area using semantic HTML selectors (`<article>`, `[role="main"]`, `.content`, etc.)
4. Scores sentences using a weighted heuristic model considering position, indicator words, factual markers, and length
5. Returns the top-ranked sentences in their original order

### Web Audio API Sound Generation
The ambient sound system (`src/utils/sounds.ts`) generates noise programmatically:
- **White noise**: Uniform random samples
- **Brown noise**: Random walk with low-pass filtering (Brownian motion)
- **Pink noise**: Voss-McCartney algorithm for 1/f spectral density
- All generated as `AudioBuffer` objects and looped through `AudioBufferSourceNode` with gain control

### SM-2 Spaced Repetition Algorithm
The flashcard review system (`src/pages/FlashcardsPage.tsx`) implements the SM-2 algorithm:
- Adjusts ease factor based on user rating (1-5 scale mapped to Again/Hard/Good/Easy)
- Calculates next review interval: `interval = round(interval × easeFactor)`
- Failed cards (rating < 3) reset to interval 1
- Ease factor has a minimum floor of 1.3 to prevent intervals from collapsing

### Custom Hook Architecture
- `useTimer` — Encapsulates `setInterval` lifecycle with start/pause/reset, avoiding stale closure issues with refs
- `usePomodoro` — State machine managing work/shortBreak/longBreak phases with automatic transitions
- `useLocalStorage` — Generic hook that syncs any serializable state to `localStorage` with JSON parsing and error handling

### Zero-Dependency Charts
The analytics dashboard renders bar charts using pure CSS (`height` percentages relative to the max value), avoiding the bundle size overhead of charting libraries like Chart.js or Recharts.

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or later
- npm (included with Node.js)

### Installation

```bash
git clone https://github.com/<your-username>/study-buddy.git
cd study-buddy
npm install
```

### Development

```bash
npm run dev
```

Opens at `http://localhost:5173`

### Production Build

```bash
npm run build
npm run preview
```

The production build outputs to `dist/` and can be deployed to any static hosting service (GitHub Pages, Vercel, Netlify, etc.).

---

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| **React 18** | UI framework with hooks-based state management |
| **TypeScript 5** | Static typing for reliability and developer experience |
| **Vite 5** | Build tool with instant HMR and optimized production builds |
| **Tailwind CSS 3** | Utility-first styling with dark mode support |
| **Lucide React** | Consistent, lightweight icon library |
| **React Markdown** | Markdown rendering in note preview mode |
| **Web Audio API** | Programmatic ambient sound generation |
| **localStorage** | Client-side data persistence |

---

## Screenshots

> Add screenshots here after deploying. Recommended sections:
> - Video + Notes (side-by-side layout)
> - Article Key Points extraction
> - Pomodoro timer with progress ring
> - Analytics dashboard with charts
> - Flashcard review mode
> - Dark mode view
> - <img width="2559" height="1488" alt="image" src="https://github.com/user-attachments/assets/ffdfc97b-4fbc-4410-93b1-a424970a3e43" />

> - <img width="2552" height="1475" alt="image" src="https://github.com/user-attachments/assets/904b4736-b208-4332-a550-a829f88abfe1" />

> - <img width="2559" height="1473" alt="image" src="https://github.com/user-attachments/assets/f4c5fb29-ee41-42f1-b446-78232145a908" />

> - <img width="2559" height="1442" alt="image" src="https://github.com/user-attachments/assets/a65e7b54-165d-45a4-b3be-1036400c0e01" />

> - <img width="2559" height="1478" alt="image" src="https://github.com/user-attachments/assets/0f74fd9f-d034-4b8f-8045-3827ef618754" />

> - <img width="2559" height="1499" alt="image" src="https://github.com/user-attachments/assets/1069e13a-ae11-485d-9ff1-58e02f5d5e8b" />

> - <img width="2559" height="1466" alt="image" src="https://github.com/user-attachments/assets/a26b407a-8ece-4c60-a5b8-12848702d895" />

> - <img width="2559" height="1470" alt="image" src="https://github.com/user-attachments/assets/5565bd39-d7c0-4179-a7fc-0fe6f78ec3e1" />

> - <img width="2559" height="1473" alt="image" src="https://github.com/user-attachments/assets/e266b463-9ac0-4301-92bc-7960ae8a33da" />

> - <img width="2559" height="1410" alt="image" src="https://github.com/user-attachments/assets/35313a48-768d-41fd-b2bc-24e621484acd" />

> - <img width="2559" height="1475" alt="image" src="https://github.com/user-attachments/assets/52fdfa71-4350-4feb-a8a4-bef3e13f4152" />



---

## Roadmap

Potential future enhancements:

- [ ] Cloud sync with optional account system (Firebase / Supabase)
- [ ] Collaborative study sessions with real-time shared notes
- [ ] AI-powered flashcard generation from notes
- [ ] Spaced repetition scheduling with calendar view
- [ ] Browser extension for clipping articles directly into StudyBuddy
- [ ] PWA support for offline use and mobile installation
- [ ] Audio recording for lecture capture
- [ ] Integration with Google Calendar for study scheduling

---

## License

MIT License. See [LICENSE](LICENSE) for details.
