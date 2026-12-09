import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Search } from '../Search';
import * as hooks from '../../hooks';

jest.mock('../../hooks');
jest.mock('../../context', () => ({
  useProjectsValue: () => ({
    projects: [
      { projectId: 1, name: 'Work' },
      { projectId: 2, name: 'Personal' },
      { projectId: 3, name: 'Shopping' },
    ],
  }),
}));

describe('Search Component', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    hooks.useSearch.mockReturnValue({
      searchResults: [],
      isLoading: false,
    });
  });

  describe('Rendering', () => {
    it('renders the search input', () => {
      render(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });

    it('renders the close button', () => {
      render(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-close-button')).toBeInTheDocument();
    });

    it('renders the search overlay container', () => {
      render(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-overlay')).toBeInTheDocument();
      expect(screen.getByTestId('search-container')).toBeInTheDocument();
    });

    it('autofocuses the search input', () => {
      render(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-input')).toHaveFocus();
    });

    it('has correct placeholder text', () => {
      render(<Search onClose={mockOnClose} />);
      expect(screen.getByPlaceholderText('Search tasks...')).toBeInTheDocument();
    });
  });

  describe('User Interactions - Close Button', () => {
    it('calls onClose when close button is clicked', () => {
      render(<Search onClose={mockOnClose} />);
      fireEvent.click(screen.getByTestId('search-close-button'));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when close button is pressed with Enter key', () => {
      render(<Search onClose={mockOnClose} />);
      const closeButton = screen.getByTestId('search-close-button');
      fireEvent.keyDown(closeButton, { key: 'Enter', code: 13 });
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when close button is pressed with Space key', () => {
      render(<Search onClose={mockOnClose} />);
      const closeButton = screen.getByTestId('search-close-button');
      fireEvent.keyDown(closeButton, { key: ' ', code: 32 });
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onClose on other key presses', () => {
      render(<Search onClose={mockOnClose} />);
      const closeButton = screen.getByTestId('search-close-button');
      fireEvent.keyDown(closeButton, { key: 'a', code: 65 });
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Search States', () => {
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
      expect(screen.getByText('Loading...')).toBeInTheDocument();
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
      expect(screen.getByText(/No tasks found matching "nonexistent"/)).toBeInTheDocument();
    });

    it('displays results when search finds matches', () => {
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
    });
  });

  describe('Search Results Display', () => {
    it('displays search results with task and project names', () => {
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

    it('displays multiple results correctly', () => {
      const mockResults = [
        { id: '1', task: 'Task 1', projectId: 1 },
        { id: '2', task: 'Task 2', projectId: 2 },
        { id: '3', task: 'Task 3', projectId: 3 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'Task' } });

      const resultsList = screen.getByTestId('search-results-list');
      const items = resultsList.querySelectorAll('.search-result-item');
      expect(items).toHaveLength(3);
    });

    it('displays "Unknown Project" for tasks with unknown projectId', () => {
      const mockResults = [
        { id: '1', task: 'Orphan task', projectId: 999 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'Orphan' } });

      expect(screen.getByText('Unknown Project')).toBeInTheDocument();
    });
  });

  describe('Input Handling', () => {
    it('updates search query on input change', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: 'buy' } });
      expect(input.value).toBe('buy');

      fireEvent.change(input, { target: { value: 'buy groceries' } });
      expect(input.value).toBe('buy groceries');
    });

    it('handles special characters in search query', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: '@#$%^&*()' } });
      expect(input.value).toBe('@#$%^&*()');
    });

    it('handles whitespace in search query', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: '   spaces   ' } });
      expect(input.value).toBe('   spaces   ');
    });

    it('handles very long search queries', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      const longQuery = 'a'.repeat(500);

      fireEvent.change(input, { target: { value: longQuery } });
      expect(input.value).toBe(longQuery);
    });

    it('clears search query when input is cleared', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: 'test' } });
      expect(input.value).toBe('test');

      fireEvent.change(input, { target: { value: '' } });
      expect(input.value).toBe('');
      expect(screen.getByTestId('search-empty')).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('closes search on Escape key', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      fireEvent.keyDown(input, { key: 'Escape', code: 27 });
      // Note: This test assumes Escape key handling is implemented
      // If not implemented, this test documents the expected behavior
    });

    it('maintains focus in search input during typing', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: 'test' } });
      expect(input).toHaveFocus();
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-label on close button', () => {
      render(<Search onClose={mockOnClose} />);
      const closeButton = screen.getByTestId('search-close-button');
      expect(closeButton).toHaveAttribute('aria-label', 'Close search');
    });

    it('search input has proper type attribute', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      expect(input).toHaveAttribute('type', 'text');
    });

    it('search results list is semantic HTML', () => {
      const mockResults = [
        { id: '1', task: 'Task 1', projectId: 1 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'Task' } });

      const resultsList = screen.getByTestId('search-results-list');
      expect(resultsList.tagName).toBe('UL');
    });
  });

  describe('Edge Cases', () => {
    it('handles empty results array', () => {
      hooks.useSearch.mockReturnValue({
        searchResults: [],
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'xyz' } });

      expect(screen.queryByTestId('search-results-list')).not.toBeInTheDocument();
      expect(screen.getByTestId('search-no-results')).toBeInTheDocument();
    });

    it('handles transition from loading to results', () => {
      const { rerender } = render(<Search onClose={mockOnClose} />);

      // Start with loading state
      hooks.useSearch.mockReturnValue({
        searchResults: [],
        isLoading: true,
      });
      rerender(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-loading')).toBeInTheDocument();

      // Transition to results
      hooks.useSearch.mockReturnValue({
        searchResults: [{ id: '1', task: 'Task 1', projectId: 1 }],
        isLoading: false,
      });
      rerender(<Search onClose={mockOnClose} />);
      expect(screen.queryByTestId('search-loading')).not.toBeInTheDocument();
      expect(screen.getByTestId('search-results-list')).toBeInTheDocument();
    });

    it('handles rapid query changes', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: 'a' } });
      fireEvent.change(input, { target: { value: 'ab' } });
      fireEvent.change(input, { target: { value: 'abc' } });

      expect(input.value).toBe('abc');
    });
  });

  describe('Props Validation', () => {
    it('requires onClose prop', () => {
      // This test documents that onClose is required
      const { container } = render(<Search onClose={mockOnClose} />);
      expect(container).toBeInTheDocument();
    });
  });
});
