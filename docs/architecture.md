# HistoFunny Studio - Architecture

## Overview

HistoFunny Studio is a full-stack web application that generates funny historical character videos from natural language descriptions. The architecture follows a clean, modular design with clear separation between UI, API, business logic, and external services.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Home Page    │  │  New Project │  │ Studio Editor│      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Layer (Next.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ /api/plan    │  │ /api/projects│  │ /api/generate│      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Planning   │    │   Database   │    │  Job Queue   │
│   Pipeline   │    │  (Prisma)    │    │  (BullMQ)    │
└──────────────┘    └──────────────┘    └──────────────┘
        │                   │                   │
        ▼                   ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                    Provider Abstraction                      │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐         │
│  │ LLM  │  │Image │  │Video │  │ TTS  │  │Mod.  │         │
│  └──────┘  └──────┘  └──────┘  └──────┘  └──────┘         │
└─────────────────────────────────────────────────────────────┘
        │          │          │         │         │
        ▼          ▼          ▼         ▼         ▼
┌──────────────────────────────────────────────────────────────┐
│              External Services (or Mocks)                     │
│  OpenAI/Claude  DALL-E/SD  Runway  ElevenLabs  Moderation   │
└──────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Frontend Layer

**Technology**: Next.js 14 App Router, React, TypeScript, Tailwind CSS, shadcn/ui

**Pages**:
- `/` - Landing page with marketing content
- `/studio/new` - Create new project with prompt input
- `/studio/project/[id]` - Main studio editor

**State Management**: React hooks for local state, server state via fetch/React Query

### 2. API Layer

**Location**: `/app/api/`

**Endpoints**:
- `POST /api/plan` - Generate video plan from user prompt
- `GET /api/projects/[id]` - Fetch project details
- `PATCH /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project
- `POST /api/projects/[id]/generate` - Start video generation

### 3. Planning Pipeline

**Location**: `/lib/planner/`

**Flow**:
1. Input validation (Zod schemas)
2. Content moderation check
3. LLM generates structured plan (characters, scenes, dialogue)
4. Schema validation
5. Database persistence
6. Return structured plan to client

**Key Files**:
- `plan_from_idea.ts` - Main planning orchestration
- `types.ts` - TypeScript interfaces for plans

### 4. Provider Abstraction

**Location**: `/lib/providers/`

**Purpose**: Abstract external AI/media services behind consistent interfaces

**Providers**:
- **LLM**: Script generation, character development
- **Image**: Storyboard frame generation
- **Video**: Scene video generation
- **TTS**: Voice synthesis for dialogue
- **LipSync**: Talking head video generation
- **Moderation**: Content safety checks

**Factory Pattern**: `factory.ts` selects provider based on environment variables

### 5. Async Job Processing

**Technology**: BullMQ + Redis

**Workers**:
- **Scene Generation Worker**: Generates storyboard images, TTS audio, scene videos
- **Video Render Worker**: Composes final video with subtitles

**Location**: `/lib/queue/`

**Benefits**:
- Non-blocking video generation
- Retry logic for failed jobs
- Progress tracking
- Scalable processing

### 6. Database Layer

**Technology**: PostgreSQL + Prisma ORM

**Schema**:
- `User` - User accounts
- `Project` - Video projects
- `Character` - Historical characters in project
- `Scene` - Individual scenes
- `DialogueLine` - Character dialogue
- `Asset` - Generated media files
- `RenderJob` - Video rendering jobs
- `FinalVideo` - Completed videos

**Location**: `/prisma/schema.prisma`

### 7. Storage

**Development**: Local filesystem (`/public/uploads`, `/public/generated`)

**Production**: S3-compatible object storage (configurable)

**Location**: `/lib/storage/`

### 8. Video Compositor

**Location**: `/lib/render/compose_final.ts`

**Responsibilities**:
- Stitch scene videos in order
- Align audio tracks with timing
- Generate WebVTT subtitles
- Burn in subtitles (optional)
- Export final MP4

**Technology**: ffmpeg (fluent-ffmpeg wrapper)

## Data Flow

### Creating a Project

```
User → Frontend → POST /api/plan
                      ↓
                Moderation Check
                      ↓
                LLM Planning
                      ↓
                Parse & Validate
                      ↓
                Create DB Records
                      ↓
                Return Project
                      ↓
              Frontend displays plan
```

### Generating Video

```
User clicks "Generate" → POST /api/projects/[id]/generate
                              ↓
                        Update project status
                              ↓
                    Enqueue scene generation jobs
                              ↓
                    ┌─────────┴─────────┐
                    ▼                   ▼
              Scene Worker          Scene Worker
                    │                   │
                    ├─ Generate image   │
                    ├─ Generate TTS     │
                    └─ Generate video   │
                              ↓
                    All scenes complete
                              ↓
                    Enqueue render job
                              ↓
                      Render Worker
                              ↓
                    Compose final video
                              ↓
                    Save FinalVideo record
                              ↓
                    Update project status
```

## Security & Safety

### Content Moderation

- All user prompts checked before processing
- Block living persons without explicit rights confirmation
- Flag violent, sexual, hateful content
- Allow light slapstick/cartoon violence

### Input Validation

- Zod schemas for all API inputs
- SQL injection protection via Prisma
- XSS protection via React escaping
- CSRF protection (Next.js built-in)

## Scalability Considerations

### Current (MVP)

- Single Next.js server
- PostgreSQL database
- Redis for queues
- Local file storage

### Production Scaling

- **Horizontal scaling**: Multiple Next.js instances behind load balancer
- **Worker scaling**: Dedicated worker processes, scale independently
- **Database**: Read replicas, connection pooling
- **Storage**: S3/CDN for media files
- **Caching**: Redis cache layer for API responses

## Extension Points

### Adding New Providers

1. Implement provider interface (`types.ts`)
2. Create provider class (e.g., `/lib/providers/video/runway.ts`)
3. Add to factory (`factory.ts`)
4. Configure via environment variables

### Adding New Features

- Edit scenes/dialogue: PATCH endpoints + UI forms
- Character customization: Extend Character model
- Style templates: Add presets to planning pipeline
- Export formats: Extend compositor with new formats

## Development vs Production

### Mock Mode (Development)

- All providers return mock data
- No external API keys required
- Fast iteration
- Predictable outputs

### Production Mode

- Real AI/media providers
- API keys required
- Higher quality outputs
- Cost implications

## Technology Stack Summary

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL, Prisma ORM
- **Queue**: Redis, BullMQ
- **AI/Media**: OpenAI, Anthropic, DALL-E, Runway, ElevenLabs (or mocks)
- **Video**: ffmpeg
- **Testing**: Vitest
- **Deployment**: Vercel, AWS, or self-hosted
