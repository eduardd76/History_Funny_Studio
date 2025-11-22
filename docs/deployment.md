# Deployment Guide

## Overview

HistoFunny Studio can be deployed to various platforms. This guide covers the most common deployment scenarios.

## Prerequisites

Before deploying:

1. ✅ All tests passing
2. ✅ Type checking clean
3. ✅ Environment variables configured
4. ✅ Database migrations ready
5. ✅ Redis instance available

## Vercel (Recommended for MVP)

### Advantages

- Zero configuration for Next.js
- Automatic deployments from Git
- Built-in CDN
- Serverless functions
- Free tier available

### Steps

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```

3. **Configure Environment Variables**:
   - Go to Vercel Dashboard → Project → Settings → Environment Variables
   - Add all variables from `.env`:
     ```
     DATABASE_URL
     REDIS_URL
     LLM_PROVIDER
     OPENAI_API_KEY
     ... etc
     ```

4. **Set up Database**:
   - Use Vercel Postgres or external PostgreSQL (e.g., Supabase, Neon)
   - Run migrations:
     ```bash
     npx prisma migrate deploy
     ```

5. **Set up Redis**:
   - Use Upstash Redis (Vercel integration available)
   - Or external Redis (e.g., Redis Cloud)

### Limitations

- **Serverless Function Timeout**: Max 10s on Hobby, 60s on Pro
- **Worker Jobs**: Need separate worker process (see below)
- **File Storage**: Use S3/R2 instead of local filesystem

### Running Workers Separately

Workers can't run in Vercel serverless functions. Options:

1. **Separate Worker Service**:
   ```bash
   # Deploy to Railway/Render/Heroku
   git subtree push --prefix lib/queue/workers heroku main
   ```

2. **Use Vercel Cron Jobs**:
   ```json
   // vercel.json
   {
     "crons": [{
       "path": "/api/cron/process-jobs",
       "schedule": "*/5 * * * *"
     }]
   }
   ```

## Docker

### Build Image

```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Build app
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Build and Run

```bash
# Build
docker build -t histofunny-studio .

# Run
docker run -p 3000:3000 \
  -e DATABASE_URL=$DATABASE_URL \
  -e REDIS_URL=$REDIS_URL \
  -e OPENAI_API_KEY=$OPENAI_API_KEY \
  histofunny-studio
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/histofunny
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  db:
    image: postgres:14
    environment:
      POSTGRES_DB: histofunny
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:6
    volumes:
      - redis_data:/data

  worker:
    build: .
    command: node lib/queue/workers/scene_generation.js
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/histofunny
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

volumes:
  postgres_data:
  redis_data:
```

Run:
```bash
docker-compose up -d
```

## AWS

### Architecture

```
Users → CloudFront → ALB → ECS (Next.js) → RDS PostgreSQL
                              ↓
                         ElastiCache Redis
                              ↓
                         ECS (Workers)
                              ↓
                          S3 (Assets)
```

### Services

1. **ECS Fargate**: Run Next.js app and workers
2. **RDS**: PostgreSQL database
3. **ElastiCache**: Redis
4. **S3**: Media file storage
5. **CloudFront**: CDN for static assets
6. **ALB**: Load balancer

### Deployment Steps

1. **Create RDS Instance**:
   ```bash
   aws rds create-db-instance \
     --db-instance-identifier histofunny-db \
     --db-instance-class db.t3.micro \
     --engine postgres \
     --master-username postgres \
     --master-user-password <password>
   ```

2. **Create ElastiCache**:
   ```bash
   aws elasticache create-cache-cluster \
     --cache-cluster-id histofunny-redis \
     --cache-node-type cache.t3.micro \
     --engine redis
   ```

3. **Create S3 Bucket**:
   ```bash
   aws s3 mb s3://histofunny-assets
   ```

4. **Build and Push Docker Image**:
   ```bash
   # Authenticate with ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com

   # Build and push
   docker build -t histofunny-studio .
   docker tag histofunny-studio:latest <account>.dkr.ecr.us-east-1.amazonaws.com/histofunny:latest
   docker push <account>.dkr.ecr.us-east-1.amazonaws.com/histofunny:latest
   ```

5. **Create ECS Task Definition** and deploy

## Railway

### Advantages

- Simple deployment
- Built-in PostgreSQL and Redis
- Automatic HTTPS
- Fair pricing

### Steps

1. **Install Railway CLI**:
   ```bash
   npm i -g @railway/cli
   ```

2. **Initialize**:
   ```bash
   railway init
   ```

3. **Add Services**:
   ```bash
   railway add postgresql
   railway add redis
   ```

4. **Deploy**:
   ```bash
   railway up
   ```

5. **Configure Workers**:
   - Create separate service for workers
   - Set command: `node lib/queue/workers/scene_generation.js`

## Environment Variables

### Required

```env
# Core
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
NEXT_PUBLIC_APP_URL=https://your-domain.com
NODE_ENV=production

# Providers (at minimum, set these)
LLM_PROVIDER=openai
IMAGE_PROVIDER=openai
VIDEO_PROVIDER=mock  # Or real provider
TTS_PROVIDER=elevenlabs
MODERATION_PROVIDER=openai

# API Keys
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
```

### Optional

```env
# Storage
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=histofunny-assets

# Advanced
REDIS_TLS_URL=rediss://...  # For TLS connections
DATABASE_POOL_SIZE=10
```

## Database Migrations

### Production Migration

```bash
# Run migrations (safe, creates new tables/columns)
npx prisma migrate deploy

# Or push schema (development only, can lose data)
npx prisma db push
```

### Zero-Downtime Migrations

1. Add new columns/tables (backward compatible)
2. Deploy code that works with both old and new schema
3. Run migration
4. Deploy code that uses new schema
5. Remove old columns/tables in next migration

## Monitoring

### Application Monitoring

Use services like:
- Sentry (error tracking)
- LogRocket (session replay)
- Datadog (APM)

```typescript
// lib/monitoring.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### Database Monitoring

- Query performance
- Connection pool stats
- Slow query log

### Queue Monitoring

```typescript
// Monitor BullMQ queues
import { QueueEvents } from 'bullmq';

const queueEvents = new QueueEvents('scene-generation');

queueEvents.on('completed', ({ jobId }) => {
  console.log(`Job ${jobId} completed`);
});

queueEvents.on('failed', ({ jobId, failedReason }) => {
  console.error(`Job ${jobId} failed: ${failedReason}`);
});
```

## Performance Optimization

### Caching

```typescript
// Add Redis caching layer
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async function getProject(id: string) {
  // Check cache
  const cached = await redis.get(`project:${id}`);
  if (cached) return JSON.parse(cached);

  // Fetch from DB
  const project = await prisma.project.findUnique({ where: { id } });

  // Cache for 5 minutes
  await redis.setex(`project:${id}`, 300, JSON.stringify(project));

  return project;
}
```

### CDN

Use CloudFront/CloudFlare for:
- Static assets
- API responses (with cache headers)
- Generated videos

### Database

- Connection pooling (PgBouncer)
- Read replicas
- Index optimization

## Security

### SSL/TLS

Always use HTTPS in production:
```nginx
# nginx.conf
server {
  listen 443 ssl http2;
  ssl_certificate /path/to/cert.pem;
  ssl_certificate_key /path/to/key.pem;
  ssl_protocols TLSv1.2 TLSv1.3;
}
```

### Rate Limiting

```typescript
// middleware.ts
import { RateLimiter } from 'limiter';

const limiter = new RateLimiter({
  tokensPerInterval: 100,
  interval: 'minute',
});

export async function middleware(req: Request) {
  const remaining = await limiter.removeTokens(1);

  if (remaining < 0) {
    return new Response('Too Many Requests', { status: 429 });
  }
}
```

### Secrets Management

Use environment-based secrets:
- Vercel: Built-in secret management
- AWS: Secrets Manager
- Railway: Built-in environment variables

## Backup Strategy

### Database

```bash
# Automated daily backups
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Upload to S3
aws s3 cp backup_$(date +%Y%m%d).sql s3://histofunny-backups/
```

### Media Files

- S3 versioning enabled
- Replication to different region

## Scaling

### Horizontal Scaling

```bash
# Scale app instances
railway scale --replicas 3

# Or in Kubernetes
kubectl scale deployment histofunny-app --replicas=5
```

### Worker Scaling

```bash
# Scale workers based on queue depth
if queue_depth > 100:
  scale_workers(current + 2)
```

### Database Scaling

1. Vertical: Increase instance size
2. Horizontal: Add read replicas
3. Sharding (if needed at scale)

## Troubleshooting

### Deployment Fails

```bash
# Check build logs
vercel logs

# Or Docker logs
docker logs <container-id>
```

### Database Connection Issues

```bash
# Test connection
psql $DATABASE_URL

# Check SSL requirements
DATABASE_URL="postgresql://...?sslmode=require"
```

### Redis Connection Issues

```bash
# Test connection
redis-cli -u $REDIS_URL ping
```

## Rollback

### Vercel

```bash
# Rollback to previous deployment
vercel rollback
```

### Docker

```bash
# Deploy previous image tag
docker run histofunny-studio:v1.2.3
```

## Post-Deployment Checklist

- [ ] All environment variables set
- [ ] Database migrations run
- [ ] Redis connection verified
- [ ] Health check endpoint responding
- [ ] Error tracking configured
- [ ] Monitoring dashboards set up
- [ ] Backups configured
- [ ] SSL certificate valid
- [ ] DNS configured
- [ ] CDN configured
- [ ] Rate limiting enabled
- [ ] Logs aggregation set up
