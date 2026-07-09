import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

let genAI = null;

function getClient() {
  if (!config.gemini.apiKey) {
    return null;
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }
  return genAI;
}

async function generate(prompt) {
  const client = getClient();
  if (!client) {
    logger.debug('No Gemini API key — returning mock AI response');
    return generateMockResponse(prompt);
  }

  try {
    const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    logger.warn('Gemini API error, using mock response:', error.message);
    return generateMockResponse(prompt);
  }
}

function generateMockResponse(prompt) {
  if (prompt.includes('code review')) {
    return `## Code Review Summary

### High Priority
1. **Authentication middleware** — Add token refresh logic to prevent session expiry during long operations.
2. **Input validation** — Several API endpoints lack Zod schema validation on request bodies.

### Medium Priority
3. **Error handling** — Wrap async route handlers consistently with try/catch blocks.
4. **Database indexes** — Add compound indexes on frequently queried fields (userId + createdAt).

### Suggestions
- Consider extracting GitHub API calls into a dedicated service layer with caching.
- Add rate limiting to AI endpoints (recommended: 10 requests/minute per user).
- Implement request ID tracing for better debugging in production.

### Overall Assessment
Code quality is good with clear separation of concerns. Address the auth token refresh before production deployment.`;
  }

  if (prompt.includes('documentation')) {
    return `## Documentation: AI Developer Assistant

### Overview
AI Developer Assistant is a full-stack developer productivity platform that combines GitHub integration with Gemini AI capabilities.

### Getting Started
1. Clone the repository and install dependencies
2. Configure environment variables (see .env.example)
3. Start MongoDB and run \`npm run dev\`

### Architecture
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Express + MongoDB + Socket.io
- **AI**: Google Gemini API for code analysis and reviews

### API Endpoints
- \`POST /api/ai/analyze\` — Run code analysis
- \`POST /api/ai/review\` — Generate code review
- \`POST /api/ai/docs\` — Generate documentation
- \`POST /api/ai/pr-summary\` — Summarize pull requests`;
  }

  if (prompt.includes('PR summary')) {
    return `## Pull Request Summary

**Title**: Add Gemini AI integration
**Author**: nadia
**Status**: Open — Ready for review

### Changes Overview
This PR introduces Google Gemini AI integration for automated code analysis, review suggestions, documentation generation, and PR summaries.

### Key Changes
- Added \`@google/generative-ai\` dependency and service layer
- Created 4 new AI API endpoints with mock fallback
- Reports are persisted to MongoDB
- Rate limiting applied to AI routes

### Risk Assessment
- **Low risk**: Mock fallback ensures functionality without API key
- **Medium risk**: API costs should be monitored in production

### Recommendation
✅ Approve — Well-structured implementation with proper error handling and fallbacks.`;
  }

  return `## AI Code Analysis

### Code Quality Score: 82/100

### Findings
1. **Structure**: Good modular architecture with clear separation between routes, services, and models.
2. **Security**: JWT authentication implemented. Consider adding CSRF protection for cookie-based auth.
3. **Performance**: MongoDB queries are efficient. Add pagination to list endpoints.
4. **Testing**: No test coverage detected. Recommend adding unit tests for services and integration tests for API routes.
5. **Maintainability**: Consistent coding style. Error handling middleware is well-implemented.

### Recommendations
- Add input validation middleware using Zod schemas
- Implement caching for GitHub API responses (TTL: 5 minutes)
- Add health check endpoint for container orchestration
- Set up structured logging with correlation IDs`;
}

export async function analyzeCode(code, context = '') {
  const prompt = `You are an expert code analyst. Analyze the following code and provide a detailed analysis including quality score, security concerns, performance issues, and recommendations.

${context ? `Context: ${context}\n\n` : ''}Code:
\`\`\`
${code}
\`\`\`

Provide a structured analysis with sections for Quality, Security, Performance, and Recommendations.`;

  return generate(prompt);
}

export async function reviewCode(code, context = '') {
  const prompt = `You are a senior code reviewer. Perform a thorough code review of the following code and provide actionable suggestions.

${context ? `Context: ${context}\n\n` : ''}Code:
\`\`\`
${code}
\`\`\`

Provide a code review summary with priority levels (High/Medium/Low) and specific improvement suggestions.`;

  return generate(prompt);
}

export async function generateDocumentation(code, context = '') {
  const prompt = `You are a technical writer. Generate clear, comprehensive documentation for the following code.

${context ? `Context: ${context}\n\n` : ''}Code:
\`\`\`
${code}
\`\`\`

Include: Overview, API reference (if applicable), usage examples, and configuration notes.`;

  return generate(prompt);
}

export async function summarizePR(prData) {
  const prompt = `You are a PR review assistant. Summarize the following pull request and provide a review recommendation.

PR Title: ${prData.title}
Author: ${prData.author}
Description: ${prData.description || 'No description provided'}
Changes: +${prData.additions || 0} -${prData.deletions || 0}
Files changed: ${prData.filesChanged || 'Unknown'}

Provide: Summary, Key Changes, Risk Assessment, and Recommendation (Approve/Request Changes/Comment).`;

  return generate(prompt);
}
