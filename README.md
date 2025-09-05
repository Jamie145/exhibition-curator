# Exhibition Curator

A web application that allows users to search and curate virtual art exhibitions using multiple museum APIs. Users can search artworks from world-renowned museums, save them to collections, and create personalized exhibitions with session persistence.

## 🎨 Features

### Phase 1 - Foundation ✅ COMPLETED
- **Multi-API Integration**: Search artworks from Metropolitan Museum and Rijksmuseum
- **Advanced Search**: Query by artist, medium, date range, and department
- **Responsive Design**: Modern UI with Tailwind CSS, works on all devices
- **Error Handling**: Comprehensive loading states and error management
- **Rate Limiting**: API throttling to respect service limits

### Phase 2 - Core Functionality ✅ COMPLETED
- **Collection Management**: Save artworks to persistent collections with localStorage
- **Favorites System**: Heart icon favorites that automatically add to collection
- **Remove Functionality**: Minus button to remove artworks from collection
- **Artwork Details**: Full-screen modal with high-resolution images and metadata
- **Search History**: Dropdown with recent searches and result counts
- **Load More**: Pagination to view all search results beyond initial 20
- **Visual Feedback**: Persistent button states reflecting actual collection status

### Phase 3 - Exhibition Builder ✅ COMPLETED
- **Exhibition Creation**: Complete interface with metadata management
- **Drag-and-Drop**: Smooth artwork reordering with visual feedback
- **Full-Screen Preview**: Professional slideshow with keyboard navigation
- **Exhibition Management**: List, edit, delete, and preview exhibitions
- **Data Persistence**: localStorage integration for session storage

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd exhibition-curator
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file (optional):
```bash
cp .env.example .env
# Add your Rijksmuseum API key if you have one
VITE_RIJKS_API_KEY=your_api_key_here
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser to `http://localhost:5173`

## 🏛️ Museum APIs

### Primary APIs
- **Metropolitan Museum of Art**: No API key required, public domain images
- **Rijksmuseum**: Optional API key for enhanced features (free registration)

### API Features
- Advanced search with filters (artist, medium, date range, department)
- High-resolution artwork images
- Comprehensive metadata (title, artist, date, dimensions, etc.)
- Rate limiting and error handling

## 🎯 Usage

### Search Artworks
1. Use the search bar to find artworks by keyword
2. Apply filters for more specific results:
   - **Artist**: Search by artist name
   - **Medium**: Filter by artwork type (paintings, sculptures, etc.)
   - **Date Range**: Specify time periods
   - **Department**: Browse by museum department
3. Click "Load More" to see additional results

### Manage Collections
- **❤️ Favorite**: Click heart icon to favorite (automatically adds to collection)
- **➕ Add**: Click plus icon to add artwork to collection
- **➖ Remove**: Click minus icon to remove from collection
- **📋 View**: Access your collection via the "Collection" page

### Create Exhibitions
- **🎨 Create**: Click "Create Exhibition" to start building
- **📝 Metadata**: Add title, description, curator notes, and theme
- **🎯 Arrange**: Drag and drop artworks to arrange exhibition order
- **👁️ Preview**: Full-screen slideshow with keyboard navigation (← → Space I Esc)
- **💾 Save**: Exhibitions persist across browser sessions

### View Artwork Details
- Click any artwork to open detailed modal
- View high-resolution images
- Read comprehensive metadata
- Access original museum source links

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Heroicons
- **State**: React hooks + localStorage
- **HTTP**: Axios with rate limiting
- **Routing**: React Router v6

## 📁 Project Structure

```
src/
├── components/
│   ├── artwork/          # Artwork display components
│   ├── common/           # Shared UI components  
│   ├── search/           # Search interface
│   └── exhibition/       # Exhibition builder & preview
├── hooks/                # Custom React hooks
├── pages/                # Main page components
├── services/             # API services
├── types/                # TypeScript interfaces
└── utils/                # Utility functions
```

## 🧪 Testing

Run the test suite:
```bash
npm test
```

See `TESTING.md` for detailed test results and coverage.

## 📈 Development Status

- ✅ **Phase 1**: Foundation & API Integration (100% Complete)
- ✅ **Phase 2**: Core Functionality & Collection Management (100% Complete)  
- ✅ **Phase 3**: Exhibition Builder & Enhanced UX (100% Complete)
- 🚧 **Phase 4**: Polish & Deployment (In Progress)

### Phase 4 Progress
- 🚧 Exhibition sharing (URL-based)
- 🚧 Print-friendly exhibition views
- 🚧 Social media meta tags
- 🚧 PWA features
- 🚧 Performance optimization
- 🚧 Cross-browser testing
- 🚧 Accessibility compliance validation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

*Built with ❤️ for art enthusiasts and museum lovers*
