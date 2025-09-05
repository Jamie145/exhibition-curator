import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ArtworkCard } from '../ArtworkCard';
import { mockArtwork } from '../../../test/mocks/artworkMocks';

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('ArtworkCard', () => {
  const mockOnFavorite = vi.fn();
  const mockOnAddToCollection = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders artwork information correctly', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    expect(screen.getByText('Test Artwork')).toBeInTheDocument();
    expect(screen.getByText('Test Artist')).toBeInTheDocument();
    expect(screen.getByText('1900')).toBeInTheDocument();
    expect(screen.getByText('Oil on canvas')).toBeInTheDocument();
  });

  it('displays artwork image with correct alt text', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', mockArtwork.imageUrl);
    expect(image).toHaveAttribute('alt', `${mockArtwork.title} by ${mockArtwork.artist}`);
  });

  it('shows favorite button as unfavorited initially', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    const favoriteButton = screen.getByLabelText('Add to favorites');
    expect(favoriteButton).toBeInTheDocument();
  });

  it('shows favorite button as favorited when isFavorited is true', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={true}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    const favoriteButton = screen.getByLabelText('Remove from favorites');
    expect(favoriteButton).toBeInTheDocument();
  });

  it('calls onFavorite when favorite button is clicked', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    const favoriteButton = screen.getByLabelText('Add to favorites');
    fireEvent.click(favoriteButton);

    expect(mockOnFavorite).toHaveBeenCalledWith(mockArtwork);
  });

  it('calls onAddToCollection when add to collection button is clicked', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    const addButton = screen.getByLabelText('Add to collection');
    fireEvent.click(addButton);

    expect(mockOnAddToCollection).toHaveBeenCalledWith(mockArtwork);
  });

  it('handles missing artwork data gracefully', () => {
    const incompleteArtwork = {
      ...mockArtwork,
      artist: '',
      date: '',
      medium: ''
    };

    renderWithRouter(
      <ArtworkCard
        artwork={incompleteArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    expect(screen.getByText('Test Artwork')).toBeInTheDocument();
    // Should still render the card even with missing data
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('displays public domain indicator when artwork is public domain', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    expect(screen.getByText('Public Domain')).toBeInTheDocument();
  });

  it('handles image loading errors gracefully', () => {
    renderWithRouter(
      <ArtworkCard
        artwork={mockArtwork}
        isFavorited={false}
        onFavorite={mockOnFavorite}
        onAddToCollection={mockOnAddToCollection}
      />
    );

    const image = screen.getByRole('img');
    fireEvent.error(image);

    // Image should still be present even after error
    expect(image).toBeInTheDocument();
  });
});
