# Local Development Setup Guide

## Prerequisites

### System Requirements
- **Node.js**: Version 18.0 or higher
- **npm**: Version 8.0 or higher (comes with Node.js)
- **Git**: Latest version
- **Modern Browser**: Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+

### Development Tools (Recommended)
- **VS Code**: With TypeScript, ESLint, and Prettier extensions
- **Chrome DevTools**: For debugging and performance testing
- **Git GUI**: GitKraken, SourceTree, or GitHub Desktop (optional)

## Installation Steps

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/exhibition-curator.git
cd exhibition-curator
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
# Rijksmuseum API Key (optional but recommended)
VITE_RIJKS_API_KEY=your_api_key_here

# Development settings
VITE_API_CACHE_DURATION=300000
VITE_ENABLE_API_LOGGING=true
VITE_ENABLE_ANALYTICS=false

# PWA settings
VITE_PWA_ENABLED=true
VITE_SW_UPDATE_INTERVAL=60000
```

### 4. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## API Keys Setup

### Rijksmuseum API Key (Optional)
1. Visit https://data.rijksmuseum.nl/object-metadata/api/
2. Register for a free account
3. Generate an API key
4. Add the key to your `.env` file as `VITE_RIJKS_API_KEY`

**Note**: The app works without this key using only the Met Museum API, but having it provides access to additional artworks.

## Development Workflow

### Available Scripts
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Type checking
npm run type-check
```

### Project Structure
```
exhibition-curator/
├── public/                 # Static assets
│   ├── manifest.json      # PWA manifest
│   ├── sw.js             # Service worker
│   └── offline.html      # Offline fallback page
├── src/
│   ├── components/       # React components
│   │   ├── artwork/     # Artwork-related components
│   │   ├── common/      # Shared components
│   │   ├── exhibition/  # Exhibition components
│   │   └── search/      # Search components
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── styles/          # CSS files
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── test/            # Test utilities and mocks
├── docs/                # Documentation
└── config files         # Vite, TypeScript, etc.
```

## Development Guidelines

### Code Style
- **TypeScript**: Strict mode enabled
- **ESLint**: Configured with React and TypeScript rules
- **Prettier**: Automatic code formatting
- **Naming**: Use camelCase for variables, PascalCase for components

### Component Development
```typescript
// Component template
import React from 'react';

interface ComponentProps {
  title: string;
  optional?: boolean;
}

export const Component: React.FC<ComponentProps> = ({ 
  title, 
  optional = false 
}) => {
  return (
    <div className="component-container">
      <h2>{title}</h2>
      {optional && <p>Optional content</p>}
    </div>
  );
};
```

### State Management
- **Local State**: Use `useState` for component-specific state
- **Global State**: Use React Context for shared state
- **Persistence**: Use localStorage for data persistence
- **API State**: Use custom hooks for API data management

### Testing Guidelines
```typescript
// Test template
import { render, screen } from '@testing-library/react';
import { Component } from './Component';

describe('Component', () => {
  it('renders with required props', () => {
    render(<Component title="Test Title" />);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });
});
```

## Debugging

### Browser DevTools
1. **Network Tab**: Monitor API requests and responses
2. **Console**: Check for JavaScript errors and logs
3. **Application Tab**: Inspect localStorage, service worker, and PWA features
4. **Performance Tab**: Profile application performance

### Common Issues

#### API Rate Limiting
```typescript
// Check network tab for 429 responses
// Verify rate limiting is working in console:
console.log('API request queued:', requestCount);
```

#### Service Worker Issues
```bash
# Clear service worker cache
# In DevTools > Application > Storage > Clear storage
```

#### Build Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

### Environment-Specific Debugging
```typescript
// Development logging
if (import.meta.env.DEV) {
  console.log('Debug info:', data);
}

// API logging
if (import.meta.env.VITE_ENABLE_API_LOGGING === 'true') {
  console.log('API Response:', response);
}
```

## Performance Optimization

### Development Performance
```bash
# Use Vite's fast refresh for instant updates
# Enable source maps for debugging
# Use React DevTools Profiler
```

### Bundle Analysis
```bash
# Analyze bundle size
npm run build
npx vite-bundle-analyzer dist
```

### Image Optimization
```typescript
// Use appropriate image formats
const getOptimizedImageUrl = (url: string) => {
  if (supportsWebP()) {
    return url.replace(/\.(jpg|png)$/, '.webp');
  }
  return url;
};
```

## Testing Setup

### Unit Tests
```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm run test -- artwork.test.tsx
```

### E2E Testing (Future)
```bash
# Install Playwright
npm install -D @playwright/test

# Run E2E tests
npx playwright test
```

### Accessibility Testing
```bash
# Install axe-core
npm install -D @axe-core/react

# Run accessibility tests
npm run test:a11y
```

## Deployment Preparation

### Production Build
```bash
# Create optimized build
npm run build

# Test production build locally
npm run preview
```

### Environment Variables for Production
```env
VITE_RIJKS_API_KEY=production_api_key
VITE_API_CACHE_DURATION=3600000
VITE_ENABLE_API_LOGGING=false
VITE_ENABLE_ANALYTICS=true
```

### Pre-deployment Checklist
- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] PWA features working
- [ ] Performance audit completed
- [ ] Accessibility audit passed
- [ ] Cross-browser testing done

## Troubleshooting

### Common Development Issues

#### Port Already in Use
```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9

# Or use different port
npm run dev -- --port 3000
```

#### TypeScript Errors
```bash
# Restart TypeScript server in VS Code
# Cmd/Ctrl + Shift + P > "TypeScript: Restart TS Server"

# Check TypeScript configuration
npx tsc --noEmit
```

#### Module Resolution Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check import paths are correct
# Use absolute imports from src/
```

### Getting Help
1. **Documentation**: Check this guide and other markdown files
2. **Issues**: Search existing GitHub issues
3. **Logs**: Check browser console and terminal output
4. **Community**: React, Vite, and TypeScript communities

## Contributing

### Development Process
1. Create feature branch from main
2. Make changes following code guidelines
3. Write/update tests for new features
4. Run full test suite
5. Create pull request with description

### Code Review Checklist
- [ ] Code follows style guidelines
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No breaking changes
- [ ] Performance impact considered

---

*This setup guide should be updated as the development environment evolves.*
