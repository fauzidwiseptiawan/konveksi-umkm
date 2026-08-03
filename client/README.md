# Studio Admin Dashboard

A modern, responsive, and minimalist admin dashboard built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui** (`radix-nova` style).

![Dashboard Screenshot](media/dashboard.png)

## Features

- **Framework & Tech**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4.
- **UI & Styling**: shadcn/ui components (`radix-nova` style), Geist typography, and customizable theme presets (Default, Tangerine, Soft Pop, Neo Brutalism).
- **Flexible Layouts**: Collapsible sidebar system, configurable layout controls, sticky navbar option, and responsive content layout.
- **Prebuilt Dashboards & Screens**:
  - Productivity Dashboard
  - CRM Dashboard
  - Finance, Analytics, E-commerce, Logistics, Infrastructure Dashboards
  - Users & Roles Management
  - Tasks, Kanban Board, Calendar, Chat, Email, and Invoice pages
- **State Management & Validation**: Zustand, React Hook Form, Zod.
- **Data Table**: TanStack Table v8.
- **Code Quality**: Biome linter & formatter, Husky git hooks.
- **AI Agent Skill**: Pre-configured agent skill for UI/UX Frontend Design located in `.agents/skills/ui-frontend/`.

## Project Architecture

This codebase follows a **colocation-based architecture**. Feature-specific components, schemas, and helpers stay close to the route that owns them:

```text
src/
├── app/(main)/dashboard/
│   ├── <screen>/
│   │   ├── page.tsx            # Route entry (Server Component)
│   │   └── _components/        # Screen-specific components & schemas
│   └── _components/            # Shared dashboard layout components
├── components/
│   └── ui/                     # Local shadcn/ui primitives
├── hooks/                      # Shared custom hooks
├── lib/                        # Shared utility functions
└── styles/
    └── presets/                # Theme presets CSS
```

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm 10.x or higher

### Installation & Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd admin-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

- `npm run dev` - Starts the Next.js development server
- `npm run build` - Builds the application for production
- `npm run check` - Runs Biome code checks
- `npm run check:fix` - Runs Biome code checks and automatically fixes issues
- `npm run format` - Formats code using Biome
- `npm run generate:presets` - Generates theme preset CSS files

## Credits & Acknowledgements

This project is customized and developed upon the open-source template [next-shadcn-admin-dashboard](https://github.com/arhamkhnz/next-shadcn-admin-dashboard) created by **Mohammed Arham Khan** ([@arhamkhnz](https://github.com/arhamkhnz)).

Special thanks to:
- [Next.js](https://nextjs.org/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Radix UI](https://www.radix-ui.com/)
- [Tweakcn](https://tweakcn.com) for theme preset inspirations

## License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.
