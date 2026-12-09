import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Search } from '../Search';
import * as hooks from '../../hooks';

jest.mock('../../hooks');
jest.mock('../../context', () => ({
  useProjectsValue: () => ({
    projects: [
      { projectId: 1, name: 'Work' },
      { projectId: 2, name: 'Personal' },
    ],
  }),
}));

describe('Search', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    hooks.useSearch.mockReturnValue({
      searchResults: [],
      isLoading: false,
    });
  });

  it('renders the search input', () => {
    render(<Search onClose={mockOnClose} />);
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<Search onClose={mockOnClose} />);
    expect(screen.getByTestId('search-close-button')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    render(<Search onClose={mockOnClose} />);
    fireEvent.click(screen.getByTestId('search-close-button'));
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('displays empty state message when no search query', () => {
    render(<Search onClose={mockOnClose} />);
    expect(screen.getByTestId('search-empty')).toBeInTheDocument();
    expect(screen.getByText('Start typing to search tasks...')).toBeInTheDocument();
  });

  it('displays loading state', () => {
    hooks.useSearch.mockReturnValue({
      searchResults: [],
      isLoading: true,
    });

    render(<Search onClose={mockOnClose} />);
    expect(screen.getByTestId('search-loading')).toBeInTheDocument();
  });

  it('displays no results message when search returns empty', () => {
    hooks.useSearch.mockReturnValue({
      searchResults: [],
      isLoading: false,
    });

    render(<Search onClose={mockOnClose} />);
    const input = screen.getByTestId('search-input');
    fireEvent.change(input, { target: { value: 'nonexistent' } });

    expect(screen.getByTestId('search-no-results')).toBeInTheDocument();
    expect(screen.getByText(/No tasks found matching/)).toBeInTheDocument();
  });

  it('displays search results', () => {
    const mockResults = [
      { id: '1', task: 'Buy groceries', projectId: 1 },
      { id: '2', task: 'Call mom', projectId: 2 },
    ];

    hooks.useSearch.mockReturnValue({
      searchResults: mockResults,
      isLoading: false,
    });

    render(<Search onClose={mockOnClose} />);
    const input = screen.getByTestId('search-input');
    fireEvent.change(input, { target: { value: 'test' } });

    expect(screen.getByTestId('search-results-list')).toBeInTheDocument();
    expect(screen.getByText('Buy groceries')).toBeInTheDocument();
    expect(screen.getByText('Call mom')).toBeInTheDocument();
    expect(screen.getByText('Work')).toBeInTheDocument();
    expect(screen.getByText('Personal')).toBeInTheDocument();
  });

  it('autofocuses the search input', () => {
    render(<Search onClose={mockOnClose} />);
    expect(screen.getByTestId('search-input')).toHaveFocus();
  });
});
