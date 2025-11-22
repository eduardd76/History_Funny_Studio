# Local Development Guide

## Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **PostgreSQL**: 14.x or higher
- **Redis**: 6.x or higher
- **ffmpeg**: Latest stable (for video composition)

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd histofunny-studio
npm install
```

### 2. Set Up Database

```bash
# Create PostgreSQL database
createdb histofunny_studio

# Or via psql
psql -U postgres
CREATE DATABASE histofunny_studio;
\q
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Required for basic functionality
DATABASE_URL="postgresql://postgres:password@localhost:5432/histofunny_studio"
REDIS_URL="redis://localhost:6379"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional - Use mocks by default
LLM_PROVIDER=mock
IMAGE_PROVIDER=mock
VIDEO_PROVIDER=mock
TTS_PROVIDER=mock
LIPSYNC_PROVIDER=mock
MODERATION_PROVIDER=mock
```

### 4. Initialize Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations
npm run db:migrate
```

### 5. Start Redis

```bash
# macOS (Homebrew)
brew services start redis

# Linux (systemd)
sudo systemctl start redis

# Or run directly
redis-server
```

### 6. Start Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Development Workflow

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test tests/planner.test.ts

# Watch mode
npm test -- --watch
```

### Type Checking

```bash
npm run typecheck
```

### Linting

```bash
npm run lint
```

### Database Management

```bash
# View database in Prisma Studio
npm run db:studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name add_new_field
```

### Running Workers

Workers run automatically in development, but you can run them separately:

```bash
# In separate terminals
node --loader ts-node/esm lib/queue/workers/scene_generation.ts
node --loader ts-node/esm lib/queue/workers/video_render.ts
```

## Project Structure

```
histofunny-studio/
├── app/                    # Next.js app directory
│   ├── (marketing)/       # Marketing pages
│   ├── (studio)/          # Studio pages
│   │   └── project/[id]/  # Project editor
│   ├── studio/            # Studio routes
│   │   └── new/           # New project
│   ├── api/               # API routes
│   │   ├── plan/          # Plan generation
│   │   └── projects/      # Project CRUD
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── canvas/           # Canvas editor
│   ├── scene-panel/      # Scene editing
│   └── ...
├── lib/                   # Business logic
│   ├── planner/          # Video planning
│   ├── providers/        # Provider abstractions
│   │   ├── llm/
│   │   ├── image/
│   │   ├── video/
│   │   ├── tts/
│   │   ├── lipsync/
│   │   └── moderation/
│   ├── render/           # Video composition
│   ├── queue/            # Job queues
│   │   └── workers/      # BullMQ workers
│   ├── storage/          # File storage
│   ├── security/         # Security utils
│   └── utils.ts          # Shared utilities
├── prisma/
│   └── schema.prisma     # Database schema
├── tests/                # Test files
├── docs/                 # Documentation
├── public/               # Static files
│   ├── uploads/          # User uploads
│   └── generated/        # Generated media
└── package.json
```

## Common Tasks

### Create a New Project

1. Navigate to http://localhost:3000
2. Click "Start Creating"
3. Enter a prompt like: "Napoleon teaching Caesar how to use TikTok"
4. Select style and length
5. Click "Generate Plan"

### View Generated Plan

The plan is displayed in the Studio editor showing:
- Characters
- Scenes with storyboards
- Dialogue
- Timeline

### Generate Video

1. Review the plan
2. Click "Generate Video"
3. Watch progress in the UI
4. Download final video when complete

### Edit a Scene

(Future feature - edit API routes exist, UI pending)

## Development with Real Providers

### Using OpenAI

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-your-key-here
```

Test planning with GPT-4:
```bash
curl -X POST http://localhost:3000/api/plan \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Einstein vs Newton physics rap battle",
    "stylePreset": "cartoon",
    "lengthTarget": 60
  }'
```

### Using DALL-E for Images

```env
IMAGE_PROVIDER=openai
OPENAI_IMAGE_API_KEY=sk-your-key-here
```

### Using ElevenLabs for TTS

```env
TTS_PROVIDER=elevenlabs
ELEVENLABS_API_KEY=your-key-here
```

## Debugging

### Enable Verbose Logging

```env
NODE_ENV=development
DEBUG=*
```

### View Queue Jobs

```bash
# Redis CLI
redis-cli

# List all keys
KEYS *

# Inspect queue
LRANGE bull:scene-generation:wait 0 -1
```

### Database Queries

```typescript
// Enable query logging
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
  log      = ["query", "info", "warn", "error"]
}
```

### Network Requests

Use Next.js built-in logging or browser DevTools Network tab.

## Performance Tips

### Optimize Development Build

```bash
# Use SWC instead of Babel (faster compilation)
# Already configured in Next.js 14
```

### Reduce Hot Reload Time

Only import components you're actively working on.

### Speed Up Tests

```bash
# Run tests in parallel
npm test -- --reporter=dot --run

# Run only changed files
npm test -- --changed
```

## Troubleshooting

### "Cannot connect to database"

```bash
# Check PostgreSQL is running
pg_isready

# Check connection string
psql $DATABASE_URL

# Reset connection pool
npx prisma generate
```

### "Redis connection refused"

```bash
# Check Redis is running
redis-cli ping

# Should return: PONG

# Start Redis
brew services start redis  # macOS
sudo systemctl start redis # Linux
```

### "Module not found"

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### "Prisma Client not found"

```bash
npm run db:generate
```

### Port 3000 Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

## Code Style

### TypeScript

- Strict mode enabled
- Prefer interfaces over types for objects
- Use Zod for runtime validation

### React

- Functional components only
- Use hooks for state
- Keep components small and focused

### Naming

- Components: PascalCase (`VideoPlayer`)
- Files: kebab-case (`video-player.tsx`)
- Functions: camelCase (`generateVideo`)
- Constants: UPPER_SNAKE_CASE (`MAX_SCENES`)

### Formatting

```bash
# Auto-format on save (VS Code)
# Add to .vscode/settings.json:
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-provider

# Make changes, commit
git add .
git commit -m "feat: add runway video provider"

# Push and create PR
git push origin feature/new-provider
```

## VS Code Extensions

Recommended:

- ESLint
- Prettier
- Prisma
- Tailwind CSS IntelliSense
- TypeScript + TSX
- GitLens

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [BullMQ Docs](https://docs.bullmq.io)
- [Tailwind Docs](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
