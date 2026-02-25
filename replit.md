# Builder

A React + TypeScript + Vite web application.

## Project Structure

```
├── src/
│   ├── App.tsx        # Main application component
│   ├── App.css        # App-level styles
│   ├── main.tsx       # React entry point
│   └── index.css      # Global styles
├── index.html         # HTML entry point
├── vite.config.ts     # Vite configuration (port 5000, allowedHosts: true)
├── tsconfig.json      # TypeScript project references
├── tsconfig.app.json  # App TypeScript config
├── tsconfig.node.json # Node TypeScript config
└── package.json       # Dependencies and scripts
```

## Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 6
- **Runtime**: Node.js 20
- **Port**: 5000

## Development

```bash
npm run dev    # Start dev server on port 5000
npm run build  # Build for production (outputs to dist/)
```

## Deployment

Configured as a static site deployment:
- Build command: `npm run build`
- Public directory: `dist`
