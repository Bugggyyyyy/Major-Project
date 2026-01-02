# FinQuest - Your Financial Adventure

A gamified personal finance simulator built with Next.js that helps users learn financial management through interactive life events and progression tracking.

## Features

- **Clean, Modern Interface**: Mobile-first design with responsive desktop layout
- **Gamification**: XP system, levels, achievements, and badges
- **Life Events**: AI-generated scenarios and user-inputted experiences with financial analysis
- **Progress Tracking**: Visual timeline from Student to Retirement
- **Indian Rupee Support**: All currency displayed in ₹ for Indian users
- **Authentication**: Simple auth flow to personalize your experience

## Getting Started

### Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build

```bash
npm run build
npm start
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: React + Tailwind CSS
- **Components**: shadcn/ui + Radix UI
- **Icons**: Lucide React
- **Language**: TypeScript

## Project Structure

```
├── app/
│   ├── layout.tsx       # Root layout with metadata
│   └── page.tsx         # Main application page
├── components/
│   ├── AuthScreen.tsx   # Login/Signup screen
│   ├── HomeScreen.tsx   # Dashboard with player stats
│   ├── EventScreen.tsx  # Life events and scenarios
│   ├── ProgressScreen.tsx  # Life stage timeline
│   ├── ui/              # shadcn/ui components
│   └── ...
├── styles/
│   └── globals.css      # Global styles and theme
└── ...
```

## Color Palette

- **Primary**: Soft Blues (trust and stability)
- **Secondary**: Greens (growth and prosperity)
- **Accent**: Gold (rewards and achievements)

## License

Educational purposes only.
