# Safety & Content Policy

## Overview

HistoFunny Studio implements multiple layers of content safety to ensure appropriate, legal, and family-friendly video generation.

## Content Policy

### ✅ Allowed Content

- **Historical Figures**: Public domain historical figures (deceased for 50+ years)
- **Comedy Styles**: Witty dialogue, wordplay, anachronistic humor, slapstick
- **Settings**: Historical and modern locations
- **Themes**: Education, science, philosophy, daily life
- **Light Violence**: Cartoon-style slapstick (no graphic content)

### ❌ Prohibited Content

- **Living Persons**: No living public figures without explicit rights confirmation
- **Hateful Content**: No racism, sexism, or discrimination
- **Graphic Violence**: No blood, gore, or realistic violence
- **Sexual Content**: No nudity or sexual themes
- **Illegal Activities**: No promotion of illegal activities
- **Misinformation**: No deliberate historical misinformation presented as fact

### ⚠️ Requires Confirmation

- **Recent Historical Figures**: Figures from last 50 years may require rights clearance
- **Living Person Parody**: User must confirm they have rights/permissions
- **Controversial Topics**: Religion, politics handled with educational intent only

## Safety Layers

### 1. Input Moderation

All user prompts are checked before processing:

```typescript
const moderationResult = await moderationProvider.check(prompt);

if (moderationResult.flagged) {
  return {
    success: false,
    error: moderationResult.reason,
    moderationFlags: moderationResult,
  };
}
```

**Checks**:
- Violence beyond acceptable cartoon level
- Hate speech or discriminatory language
- Sexual content
- Living person detection
- Illegal activities

### 2. LLM System Prompts

The planning LLM is constrained by system prompts:

```typescript
const systemPrompt = `You are a creative comedy writer specializing in historical character videos.

Rules:
1. Only use public domain historical figures (no living persons)
2. Keep it light and comedic - slapstick is fine, but avoid graphic violence
3. Create 3-8 scenes that tell a complete story
4. Dialogue should be witty, historically-aware but playful
5. NO hateful, discriminatory, or adult content
...`;
```

### 3. Output Validation

Generated plans are validated before storage:

```typescript
const validationResult = VideoPlanSchema.safeParse(planData);

if (!validationResult.success) {
  return {
    success: false,
    error: 'Invalid video plan structure',
  };
}
```

### 4. Manual Review (Future)

For production, implement manual review queue:

```typescript
if (project.requiresReview) {
  await prisma.project.update({
    where: { id: projectId },
    data: { status: 'pending_review' },
  });

  // Notify moderators
  await notifyModerators(projectId);
}
```

## Living Person Detection

### Pattern Matching

```typescript
const livingPersonPatterns = [
  /elon musk/i,
  /donald trump/i,
  /taylor swift/i,
  // ... comprehensive list
];

for (const pattern of livingPersonPatterns) {
  if (pattern.test(text)) {
    return {
      flagged: true,
      reason: 'Content mentions living public figures...',
    };
  }
}
```

### User Confirmation Flow

```typescript
// Frontend shows confirmation dialog
<Dialog open={needsRightsConfirmation}>
  <DialogContent>
    <DialogTitle>Rights Confirmation Required</DialogTitle>
    <DialogDescription>
      Your video idea mentions living persons. You must confirm you have
      the legal right to use their likeness.
    </DialogDescription>
    <Checkbox
      checked={rightsConfirmed}
      onCheckedChange={setRightsConfirmed}
      label="I confirm I have the necessary rights and permissions"
    />
    <Button onClick={proceedWithConfirmation}>
      Proceed
    </Button>
  </DialogContent>
</Dialog>
```

## Historical Accuracy vs Comedy

### Guidelines

1. **Clearly Mark Fiction**: Videos should be obviously comedic/fictional
2. **Educational Value**: When possible, include accurate historical context
3. **No Defamation**: Avoid portraying historical figures in defamatory ways
4. **Cultural Sensitivity**: Respect diverse cultures and perspectives

### Example: Good vs Bad

**✅ Good**:
> "Napoleon and Caesar debate the merits of different pizza toppings in a modern pizzeria,
> with Napoleon insisting on French ingredients while Caesar demands Roman classics."

**❌ Bad**:
> "Napoleon and Caesar plan violent historical revenge..."

## Audit Logging

All prompts and outputs are logged for review:

```typescript
await prisma.auditLog.create({
  data: {
    userId: user.id,
    action: 'create_project',
    prompt: input.prompt,
    moderationResult: JSON.stringify(moderationResult),
    ipAddress: request.ip,
    timestamp: new Date(),
  },
});
```

## Reporting & Takedown

### User Reporting

Users can report inappropriate content:

```typescript
POST /api/report
{
  "projectId": "...",
  "reason": "inappropriate_content",
  "details": "..."
}
```

### Takedown Process

1. User report received
2. Moderator review
3. If confirmed, project marked as deleted
4. User notified
5. Content removed from public access

## DMCA & Copyright

### User Agreement

Users must agree to:

1. Only use public domain content
2. Respect copyright and trademark laws
3. Obtain necessary permissions for any protected content
4. Indemnify platform from copyright claims

### DMCA Agent

Configure DMCA contact information:

```typescript
// docs/dmca.md
Our designated DMCA agent:
Email: dmca@histofunny.studio
Address: [Your Address]
```

## Age Restrictions

- Platform is family-friendly (suitable for ages 13+)
- No age verification required for viewing
- User accounts may require age verification (future)

## Geographic Restrictions

Consider geo-restrictions for:

- EU/GDPR compliance
- Country-specific content laws
- Cultural sensitivities

## Privacy & Data Protection

### User Data

- Minimal data collection
- Secure storage of prompts/videos
- User can delete projects
- GDPR right to be forgotten

### Generated Content

- User owns their prompts and ideas
- Generated videos licensed under creative commons
- User can make videos private/public

## Continuous Improvement

### Moderation Provider Updates

Regularly update moderation logic:

```typescript
// Weekly review of flagged content
const flaggedProjects = await prisma.project.findMany({
  where: {
    moderationFlags: { not: null },
    createdAt: { gte: oneWeekAgo },
  },
});

// Analyze patterns, update filters
updateModerationPatterns(flaggedProjects);
```

### Community Guidelines

Maintain clear, accessible community guidelines:

1. Be respectful and kind
2. Create educational/entertaining content
3. Respect historical figures and cultures
4. Report inappropriate content
5. Follow copyright laws

## Emergency Response

### Incident Response Plan

1. **Detection**: Automated or manual flagging
2. **Assessment**: Review severity and scope
3. **Action**: Remove content, suspend user if necessary
4. **Communication**: Notify affected users
5. **Prevention**: Update filters/policies

### Contact

- Security issues: security@histofunny.studio
- Content reports: report@histofunny.studio
- General: support@histofunny.studio
