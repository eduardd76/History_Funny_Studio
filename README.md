# HistoFunny Studio 🎬

> Transform your ideas into hilarious historical character videos with AI

[![CI](https://github.com/your-org/histofunny-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/histofunny-studio/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🚀 Quick Start

Get up and running in under 10 minutes:

```bash
# Clone repository
git clone <your-repo-url>
cd histofunny-studio

# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Set up database
npm run db:push

# Start development server
npm run dev
```

Open http://localhost:3000 and start creating!

## 📖 What is HistoFunny Studio?

HistoFunny Studio is a web application that lets you create funny historical character videos by simply describing your idea in plain English.

**Example**:
> "Napoleon and Julius Caesar arguing about who would win at playing video games, with Einstein as the referee in a modern gaming café"

The app will:
1. ✨ Generate a complete comedic script
2. 🎭 Create characters with personalities
3. 🎬 Break down scenes with storyboards
4. 🎤 Add voice dialogue with TTS
5. 🎥 Produce a final video with subtitles

## ✨ Features

### For Users

- **Simple Input**: Describe your video idea in plain English
- **AI-Powered Planning**: Automatic script, character, and scene generation
- **Interactive Studio**: Edit characters, scenes, and dialogue
- **Multiple Styles**: Cartoon, cinematic, claymation, pixel art, black & white
- **Full Control**: Edit any aspect before generating
- **Export Ready**: Download MP4 videos with subtitles

### For Developers

- **Clean Architecture**: Modular, testable, extensible
- **Provider Abstraction**: Swap AI/media providers easily
- **Mock Mode**: Develop without API keys
- **Type Safety**: Full TypeScript with strict mode
- **Async Processing**: BullMQ for scalable video generation
- **Well Documented**: Comprehensive docs and examples

## 🏗️ Architecture

```
User Input → AI Planning → Database → Async Jobs → Video Output
     ↓            ↓           ↓           ↓            ↓
  Prompt      LLM API    PostgreSQL   BullMQ       ffmpeg
              Moderation  Prisma ORM    Redis      Subtitles
```

**Stack**:
- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL + Prisma ORM
- **Queue**: Redis + BullMQ
- **AI/Media**: OpenAI, DALL-E, Runway, ElevenLabs (or mocks)
- **Video**: ffmpeg

See [Architecture Docs](docs/architecture.md) for details.

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- ffmpeg (for video composition)

## 🛠️ Installation

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd histofunny-studio
npm install
```

### 2. Set Up Database

```bash
# Create PostgreSQL database
createdb histofunny_studio

# Apply schema
npm run db:push
```

### 3. Configure Environment

```bash
cp .env.example .env
```

**Required variables**:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/histofunny_studio"
REDIS_URL="redis://localhost:6379"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Optional (use mocks if not set)**:
```env
# AI Providers
LLM_PROVIDER=mock          # or openai, anthropic
IMAGE_PROVIDER=mock        # or openai, stability
VIDEO_PROVIDER=mock        # or runway, pika
TTS_PROVIDER=mock          # or elevenlabs, openai
MODERATION_PROVIDER=mock   # or openai

# API Keys (only if using real providers)
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
```

### 4. Start Services

```bash
# Start Redis
brew services start redis  # macOS
sudo systemctl start redis # Linux

# Start development server
npm run dev
```

Visit http://localhost:3000

## 🎯 Usage

### Creating Your First Video

1. **Navigate** to the app at http://localhost:3000
2. **Click** "Start Creating"
3. **Describe** your video idea:
   ```
   Albert Einstein teaching Isaac Newton about quantum physics
   using modern memes and internet culture. Set in a Starbucks.
   ```
4. **Select** a style (e.g., "Cartoon")
5. **Choose** target length (e.g., 60 seconds)
6. **Click** "Generate Plan"
7. **Review** the generated characters, scenes, and dialogue
8. **Edit** anything you want to change (future feature)
9. **Click** "Generate Video"
10. **Download** your video when complete!

### Example Prompts

```
"Cleopatra teaching Marie Curie how to use TikTok"

"Leonardo da Vinci and Steve Jobs arguing about which invention
was more important - the helicopter or the iPhone"

"Shakespeare and Hemingway having a rap battle about writing styles"

"Napoleon and Alexander the Great playing chess and trash-talking"
```

## 🧪 Development

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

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

# Create migration
npm run db:migrate

# Reset database
npx prisma migrate reset
```

## 📁 Project Structure

```
histofunny-studio/
├── app/                  # Next.js App Router
│   ├── api/             # API endpoints
│   ├── (studio)/        # Studio pages
│   └── page.tsx         # Home page
├── components/          # React components
│   ├── ui/             # UI components (shadcn)
│   └── ...
├── lib/                # Business logic
│   ├── planner/        # Video planning
│   ├── providers/      # AI/media providers
│   ├── render/         # Video composition
│   ├── queue/          # Job queues
│   └── storage/        # File storage
├── prisma/
│   └── schema.prisma   # Database schema
├── tests/              # Test files
├── docs/               # Documentation
└── public/             # Static assets
```

## 🔌 Provider System

The app uses a provider abstraction pattern for AI/media services:

```typescript
// Use mocks in development
LLM_PROVIDER=mock
IMAGE_PROVIDER=mock

// Use real providers in production
LLM_PROVIDER=openai
IMAGE_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

**Available Providers**:
- **LLM**: Mock, OpenAI (GPT-4), Anthropic (Claude)
- **Image**: Mock, OpenAI (DALL-E), Stability AI
- **Video**: Mock, Runway, Pika
- **TTS**: Mock, ElevenLabs, OpenAI
- **LipSync**: Mock, D-ID, HeyGen
- **Moderation**: Mock, OpenAI

See [Provider Docs](docs/providers.md) for how to add new providers.

## 🛡️ Safety & Moderation

HistoFunny Studio implements content safety checks:

- ✅ Only public domain historical figures
- ✅ Family-friendly comedy
- ✅ No hate speech or violence
- ✅ Living person detection with rights confirmation

See [Safety Docs](docs/safety.md) for complete policy.

## 📊 Testing

We maintain ≥70% test coverage across:

- Planning pipeline
- Provider implementations
- Video composition
- API endpoints

```bash
npm run test:coverage
```

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker

```bash
# Build image
docker build -t histofunny-studio .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL=$DATABASE_URL \
  -e REDIS_URL=$REDIS_URL \
  histofunny-studio
```

### Self-Hosted

See [Deployment Docs](docs/deployment.md) for detailed instructions.

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md).

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm test`
5. Commit: `git commit -m 'feat: add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

## 📚 Documentation

- [Architecture](docs/architecture.md) - System design and data flow
- [Providers](docs/providers.md) - AI/media provider system
- [Safety](docs/safety.md) - Content moderation and policy
- [Local Development](docs/local_dev.md) - Development guide
- [Deployment](docs/deployment.md) - Production deployment

## 🐛 Troubleshooting

### "Cannot connect to database"

```bash
# Check PostgreSQL is running
pg_isready

# Verify connection string
echo $DATABASE_URL
```

### "Redis connection refused"

```bash
# Start Redis
brew services start redis  # macOS
sudo systemctl start redis # Linux

# Test connection
redis-cli ping  # Should return PONG
```

### "Prisma Client not found"

```bash
npm run db:generate
```

See [Troubleshooting Guide](docs/local_dev.md#troubleshooting) for more.

## 🗺️ Roadmap

- [ ] Real-time editing of scenes and dialogue
- [ ] Character customization (appearance, voice)
- [ ] Collaboration features (share projects)
- [ ] Video templates and presets
- [ ] Advanced video editing (trim, effects)
- [ ] Export to multiple formats
- [ ] Social media integration
- [ ] Analytics dashboard
- [ ] White-label solution

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Prisma](https://www.prisma.io/) - Database ORM
- [BullMQ](https://docs.bullmq.io/) - Job queue
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [OpenAI](https://openai.com/) - AI models
- [ElevenLabs](https://elevenlabs.io/) - Voice synthesis

## 📞 Support

- 📧 Email: support@histofunny.studio
- 💬 Discord: [Join our community](https://discord.gg/...)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/histofunny-studio/issues)
- 📖 Docs: [Documentation](docs/)

## ⭐ Show Your Support

If you like this project, please give it a ⭐ on GitHub!

---

**Made with ❤️ by the HistoFunny Studio team**
