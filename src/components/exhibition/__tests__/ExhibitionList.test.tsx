import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ExhibitionList } from '../ExhibitionList';
import { mockExhibitionList } from '../../../test/mocks/exhibitionMocks';

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('ExhibitionList', () => {
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnPreview = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders list of exhibitions', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={mockExhibitionList}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    expect(screen.getByText('Test Exhibition')).toBeInTheDocument();
    expect(screen.getByText('Second Test Exhibition')).toBeInTheDocument();
  });

  it('displays exhibition details correctly', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={[mockExhibitionList[0]]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    expect(screen.getByText('Test Exhibition')).toBeInTheDocument();
    expect(screen.getByText('A test exhibition for unit testing')).toBeInTheDocument();
    expect(screen.getByText('Modern Art')).toBeInTheDocument();
    expect(screen.getByText('2 artworks')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={[mockExhibitionList[0]]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    const editButton = screen.getByLabelText('Edit exhibition');
    fireEvent.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockExhibitionList[0]);
  });

  it('calls onDelete when delete button is clicked', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={[mockExhibitionList[0]]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    const deleteButton = screen.getByLabelText('Delete exhibition');
    fireEvent.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith(mockExhibitionList[0].id);
  });

  it('calls onPreview when preview button is clicked', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={[mockExhibitionList[0]]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    const previewButton = screen.getByLabelText('Preview exhibition');
    fireEvent.click(previewButton);

    expect(mockOnPreview).toHaveBeenCalledWith(mockExhibitionList[0]);
  });

  it('shows share and print buttons', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={[mockExhibitionList[0]]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    expect(screen.getByLabelText('Share exhibition')).toBeInTheDocument();
    expect(screen.getByLabelText('Print exhibition')).toBeInTheDocument();
  });

  it('displays empty state when no exhibitions provided', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={[]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    expect(screen.getByText('No exhibitions found')).toBeInTheDocument();
  });

  it('formats creation date correctly', () => {
    renderWithRouter(
      <ExhibitionList
        exhibitions={[mockExhibitionList[0]]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    // Should display formatted date
    expect(screen.getByText(/Created:/)).toBeInTheDocument();
  });

  it('handles exhibitions with no artworks', () => {
    const emptyExhibition = {
      ...mockExhibitionList[0],
      artworks: []
    };

    renderWithRouter(
      <ExhibitionList
        exhibitions={[emptyExhibition]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onPreview={mockOnPreview}
      />
    );

    expect(screen.getByText('0 artworks')).toBeInTheDocument();
  });
});
