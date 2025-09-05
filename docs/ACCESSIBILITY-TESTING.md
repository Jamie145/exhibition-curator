# Accessibility Testing Guide

## Accessibility Standards

### WCAG 2.1 Compliance Target: AA Level
- **Perceivable**: Information must be presentable in ways users can perceive
- **Operable**: Interface components must be operable by all users
- **Understandable**: Information and UI operation must be understandable
- **Robust**: Content must be robust enough for various assistive technologies

## Testing Checklist

### Keyboard Navigation
- [ ] **Tab Order**
  - [ ] Logical tab sequence through all interactive elements
  - [ ] Skip links for main content areas
  - [ ] Focus visible on all focusable elements
  - [ ] No keyboard traps

- [ ] **Keyboard Shortcuts**
  - [ ] All mouse interactions have keyboard equivalents
  - [ ] Modal dialogs can be closed with Escape
  - [ ] Dropdown menus navigable with arrow keys
  - [ ] Form submission with Enter key

### Screen Reader Support
- [ ] **Semantic HTML**
  - [ ] Proper heading hierarchy (h1-h6)
  - [ ] Landmark regions (nav, main, aside, footer)
  - [ ] Lists for grouped content
  - [ ] Tables with proper headers

- [ ] **ARIA Labels and Descriptions**
  - [ ] Images have alt text or aria-label
  - [ ] Form inputs have labels
  - [ ] Buttons have descriptive text
  - [ ] Complex widgets have ARIA roles

- [ ] **Dynamic Content**
  - [ ] Loading states announced
  - [ ] Error messages announced
  - [ ] Success messages announced
  - [ ] Live regions for updates

### Visual Accessibility
- [ ] **Color and Contrast**
  - [ ] Text contrast ratio ≥ 4.5:1 (normal text)
  - [ ] Text contrast ratio ≥ 3:1 (large text)
  - [ ] Non-text elements contrast ≥ 3:1
  - [ ] Information not conveyed by color alone

- [ ] **Typography**
  - [ ] Text can be zoomed to 200% without horizontal scrolling
  - [ ] Line height at least 1.5x font size
  - [ ] Paragraph spacing at least 2x font size
  - [ ] Font size at least 16px for body text

- [ ] **Layout and Spacing**
  - [ ] Touch targets at least 44x44px
  - [ ] Adequate spacing between interactive elements
  - [ ] Content reflows properly at different zoom levels
  - [ ] No horizontal scrolling at 320px width

### Motor Accessibility
- [ ] **Mouse and Touch**
  - [ ] Large enough click/touch targets
  - [ ] Drag and drop has keyboard alternative
  - [ ] No time limits or can be extended
  - [ ] Accidental activation prevention

## Component-Specific Testing

### Search Interface
```jsx
// Accessibility features implemented:
<form role="search" aria-label="Search artworks">
  <input
    type="search"
    aria-label="Search query"
    aria-describedby="search-help"
  />
  <div id="search-help">
    Search by artwork title, artist name, or keywords
  </div>
  <button type="submit" aria-label="Submit search">
    <SearchIcon aria-hidden="true" />
  </button>
</form>
```

### Artwork Grid
```jsx
// Accessibility features:
<div role="grid" aria-label="Artwork search results">
  {artworks.map((artwork, index) => (
    <article
      key={artwork.id}
      role="gridcell"
      aria-label={`${artwork.title} by ${artwork.artist}`}
      tabIndex={0}
    >
      <img
        src={artwork.imageUrl}
        alt={`${artwork.title} by ${artwork.artist}, ${artwork.date}`}
      />
      <button
        aria-label={`Add ${artwork.title} to favorites`}
        onClick={() => onFavorite(artwork)}
      >
        <HeartIcon aria-hidden="true" />
      </button>
    </article>
  ))}
</div>
```

### Modal Dialogs
```jsx
// Accessibility features:
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  aria-describedby="modal-description"
>
  <h2 id="modal-title">Artwork Details</h2>
  <div id="modal-description">
    Detailed information about the selected artwork
  </div>
  <button
    aria-label="Close dialog"
    onClick={onClose}
  >
    <XIcon aria-hidden="true" />
  </button>
</div>
```

### Navigation
```jsx
// Accessibility features:
<nav aria-label="Main navigation">
  <ul>
    <li>
      <Link to="/" aria-current={location.pathname === '/' ? 'page' : undefined}>
        Search
      </Link>
    </li>
    <li>
      <Link to="/collection" aria-current={location.pathname === '/collection' ? 'page' : undefined}>
        My Collection
      </Link>
    </li>
  </ul>
</nav>
```

## Testing Tools

### Automated Testing
1. **axe-core** (Browser Extension)
   - Install axe DevTools extension
   - Run automated accessibility scans
   - Review and fix identified issues

2. **Lighthouse Accessibility Audit**
   ```bash
   # Run Lighthouse accessibility audit
   lighthouse https://your-app.com --only-categories=accessibility
   ```

3. **Pa11y Command Line Tool**
   ```bash
   npm install -g pa11y
   pa11y https://your-app.com
   ```

### Manual Testing
1. **Keyboard Navigation**
   - Disconnect mouse
   - Navigate entire app using only keyboard
   - Test all interactive elements

2. **Screen Reader Testing**
   - **macOS**: VoiceOver (Cmd + F5)
   - **Windows**: NVDA (free) or JAWS
   - **Linux**: Orca

3. **Color and Contrast**
   - Use browser dev tools color picker
   - WebAIM Contrast Checker
   - Colour Contrast Analyser (CCA)

### User Testing
1. **Assistive Technology Users**
   - Screen reader users
   - Keyboard-only users
   - Voice control users
   - Users with motor impairments

## Common Issues and Solutions

### Missing Alt Text
```jsx
// ❌ Bad
<img src="artwork.jpg" />

// ✅ Good
<img 
  src="artwork.jpg" 
  alt="The Starry Night by Vincent van Gogh, 1889. Oil on canvas showing a swirling night sky over a village."
/>

// ✅ Decorative images
<img src="decoration.jpg" alt="" role="presentation" />
```

### Poor Focus Management
```jsx
// ❌ Bad - no focus management
const openModal = () => {
  setIsOpen(true);
};

// ✅ Good - focus management
const openModal = () => {
  setIsOpen(true);
  // Focus first focusable element in modal
  setTimeout(() => {
    modalRef.current?.querySelector('button, input, select, textarea, [tabindex]:not([tabindex="-1"])')?.focus();
  }, 0);
};
```

### Insufficient Color Contrast
```css
/* ❌ Bad - insufficient contrast */
.text {
  color: #999999;
  background: #ffffff;
  /* Contrast ratio: 2.85:1 - FAIL */
}

/* ✅ Good - sufficient contrast */
.text {
  color: #666666;
  background: #ffffff;
  /* Contrast ratio: 5.74:1 - PASS */
}
```

### Missing Form Labels
```jsx
// ❌ Bad
<input type="email" placeholder="Enter email" />

// ✅ Good
<label htmlFor="email">Email Address</label>
<input 
  id="email"
  type="email" 
  placeholder="Enter email"
  required
  aria-describedby="email-error"
/>
<div id="email-error" role="alert">
  {emailError && emailError}
</div>
```

## Testing Procedures

### Development Testing
1. **Every Component**
   - Run axe-core scan
   - Test keyboard navigation
   - Verify ARIA labels
   - Check color contrast

2. **Integration Testing**
   - Test complete user flows
   - Verify focus management
   - Test with screen reader
   - Validate semantic structure

### Pre-Release Testing
1. **Comprehensive Audit**
   - Full automated scan
   - Manual testing with assistive technologies
   - User testing with disabled users
   - Performance testing with accessibility features

## Accessibility Statement

### Current Compliance Status
- **WCAG 2.1 Level**: AA (Target)
- **Last Tested**: [Date]
- **Testing Method**: Automated + Manual
- **Known Issues**: [List any current issues]

### Supported Assistive Technologies
- Screen readers (NVDA, JAWS, VoiceOver, TalkBack)
- Keyboard navigation
- Voice control software
- Switch navigation
- High contrast mode
- Browser zoom up to 200%

### Contact Information
For accessibility issues or feedback:
- Email: [accessibility@yourapp.com]
- Form: [Accessibility feedback form]

## Implementation Checklist

### Phase 1: Foundation
- [ ] Semantic HTML structure
- [ ] Proper heading hierarchy
- [ ] Form labels and descriptions
- [ ] Image alt text
- [ ] Keyboard navigation

### Phase 2: Enhancement
- [ ] ARIA labels and roles
- [ ] Focus management
- [ ] Color contrast compliance
- [ ] Screen reader testing
- [ ] Error handling

### Phase 3: Optimization
- [ ] User testing
- [ ] Performance optimization
- [ ] Documentation
- [ ] Training materials
- [ ] Ongoing monitoring

---

*This accessibility guide should be regularly updated as new features are added and accessibility standards evolve.*
