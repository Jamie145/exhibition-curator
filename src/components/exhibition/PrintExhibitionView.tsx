import React from 'react';
import type { Exhibition } from '../../types/exhibition';
import '../../styles/print.css';

interface PrintExhibitionViewProps {
  exhibition: Exhibition;
  layout?: 'grid' | 'slideshow';
}

export const PrintExhibitionView: React.FC<PrintExhibitionViewProps> = ({
  exhibition,
  layout = 'grid'
}) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  return (
    <div className={`exhibition-print ${layout === 'slideshow' ? 'artwork-slideshow-print' : ''}`}>
      {/* Exhibition Header */}
      <div className="exhibition-header">
        <h1 className="exhibition-title">{exhibition.title}</h1>
        {exhibition.description && (
          <p className="exhibition-description">{exhibition.description}</p>
        )}
        <div className="exhibition-meta">
          <p>{exhibition.artworks.length} artwork{exhibition.artworks.length !== 1 ? 's' : ''}</p>
          <p>Created: {formatDate(exhibition.createdAt)}</p>
          {exhibition.theme && <p>Theme: {exhibition.theme}</p>}
        </div>
      </div>

      {/* Artworks */}
      <div className={layout === 'slideshow' ? '' : 'artwork-print-grid'}>
        {exhibition.artworks.map((artwork) => (
          <div key={artwork.id} className="artwork-print-item avoid-break">
            {artwork.imageUrl && (
              <img
                src={artwork.imageUrl}
                alt={artwork.title}
                className="artwork-print-image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            )}
            <h3 className="artwork-print-title">{artwork.title}</h3>
            <p className="artwork-print-artist">{artwork.artist}</p>
            <div className="artwork-print-details">
              {artwork.date && <p><strong>Date:</strong> {artwork.date}</p>}
              {artwork.medium && <p><strong>Medium:</strong> {artwork.medium}</p>}
              {artwork.dimensions && <p><strong>Dimensions:</strong> {artwork.dimensions}</p>}
              {artwork.culture && <p><strong>Culture:</strong> {artwork.culture}</p>}
              {artwork.department && <p><strong>Department:</strong> {artwork.department}</p>}
              <p><strong>Source:</strong> {artwork.sourceApi.toUpperCase()}</p>
              {layout === 'slideshow' && artwork.description && (
                <p><strong>Description:</strong> {artwork.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Curator Notes */}
      {exhibition.curatorNotes && (
        <div className="curator-notes-print page-break">
          <h2 className="curator-notes-title">Curator's Notes</h2>
          <div className="curator-notes-content">{exhibition.curatorNotes}</div>
        </div>
      )}

      {/* Exhibition Info Footer */}
      <div className="page-break" style={{ textAlign: 'center', marginTop: '40pt' }}>
        <p style={{ fontSize: '10pt', color: '#666' }}>
          This exhibition was created using Exhibition Curator
        </p>
        <p style={{ fontSize: '10pt', color: '#666' }}>
          Generated on {formatDate(new Date())}
        </p>
      </div>
    </div>
  );
};
