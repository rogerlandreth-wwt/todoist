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
      { projectId: 3, name: 'Shopping' },
      { projectId: 4, name: 'Health' },
    ],
  }),
}));

describe('Search Integration Tests', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    hooks.useSearch.mockReturnValue({
      searchResults: [],
      isLoading: false,
    });
  });

  describe('Real-world Search Scenarios', () => {
    it('searches across multiple projects', () => {
      const mockResults = [
        { id: '1', task: 'Team meeting', projectId: 1 },
        { id: '2', task: 'Personal meeting', projectId: 2 },
        { id: '3', task: 'Meeting notes', projectId: 3 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'meeting' } });

      expect(screen.getByText('Team meeting')).toBeInTheDocument();
      expect(screen.getByText('Personal meeting')).toBeInTheDocument();
      expect(screen.getByText('Meeting notes')).toBeInTheDocument();
      expect(screen.getByText('Work')).toBeInTheDocument();
      expect(screen.getByText('Personal')).toBeInTheDocument();
      expect(screen.getByText('Shopping')).toBeInTheDocument();
    });

    it('handles search with special characters and punctuation', () => {
      const mockResults = [
        { id: '1', task: 'Buy @home items (urgent)', projectId: 3 },
        { id: '2', task: 'Email: support@company.com', projectId: 1 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: '@' } });

      expect(screen.getByText('Buy @home items (urgent)')).toBeInTheDocument();
      expect(screen.getByText('Email: support@company.com')).toBeInTheDocument();
    });

    it('handles search with numbers and dates', () => {
      const mockResults = [
        { id: '1', task: 'Call 555-1234', projectId: 2 },
        { id: '2', task: 'Meeting on 2024-01-15', projectId: 1 },
        { id: '3', task: 'Invoice #12345', projectId: 1 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: '2024' } });

      expect(screen.getByText('Meeting on 2024-01-15')).toBeInTheDocument();
    });

    it('handles case-insensitive search across different cases', () => {
      const mockResults = [
        { id: '1', task: 'URGENT: Fix bug', projectId: 1 },
        { id: '2', task: 'urgent meeting', projectId: 2 },
        { id: '3', task: 'Urgent review', projectId: 3 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'URGENT' } });

      expect(screen.getByText('URGENT: Fix bug')).toBeInTheDocument();
      expect(screen.getByText('urgent meeting')).toBeInTheDocument();
      expect(screen.getByText('Urgent review')).toBeInTheDocument();
    });

    it('displays results with correct project associations', () => {
      const mockResults = [
        { id: '1', task: 'Quarterly review', projectId: 1 },
        { id: '2', task: 'Annual review', projectId: 2 },
        { id: '3', task: 'Code review', projectId: 1 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'review' } });

      const resultsList = screen.getByTestId('search-results-list');
      const items = resultsList.querySelectorAll('.search-result-item');

      expect(items).toHaveLength(3);
      expect(items[0].textContent).toContain('Quarterly review');
      expect(items[0].textContent).toContain('Work');
    });
  });

  describe('Search Flow and User Experience', () => {
    it('completes full search workflow: open, search, view results, close', () => {
      const mockResults = [
        { id: '1', task: 'Buy milk', projectId: 3 },
        { id: '2', task: 'Buy bread', projectId: 3 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);

      // Search input should be focused
      expect(screen.getByTestId('search-input')).toHaveFocus();

      // Type search query
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'buy' } });

      // Results should be displayed
      expect(screen.getByTestId('search-results-list')).toBeInTheDocument();
      expect(screen.getByText('Buy milk')).toBeInTheDocument();
      expect(screen.getByText('Buy bread')).toBeInTheDocument();

      // Close search
      fireEvent.click(screen.getByTestId('search-close-button'));
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('handles progressive search refinement', () => {
      const { rerender } = render(<Search onClose={mockOnClose} />);

      // First search: "buy"
      hooks.useSearch.mockReturnValue({
        searchResults: [
          { id: '1', task: 'Buy milk', projectId: 3 },
          { id: '2', task: 'Buy bread', projectId: 3 },
          { id: '3', task: 'Buy eggs', projectId: 3 },
        ],
        isLoading: false,
      });

      let input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'buy' } });
      rerender(<Search onClose={mockOnClose} />);

      expect(screen.getByText('Buy milk')).toBeInTheDocument();
      expect(screen.getByText('Buy bread')).toBeInTheDocument();
      expect(screen.getByText('Buy eggs')).toBeInTheDocument();

      // Refine search: "buy m"
      hooks.useSearch.mockReturnValue({
        searchResults: [
          { id: '1', task: 'Buy milk', projectId: 3 },
        ],
        isLoading: false,
      });

      input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'buy m' } });
      rerender(<Search onClose={mockOnClose} />);

      expect(screen.getByText('Buy milk')).toBeInTheDocument();
      expect(screen.queryByText('Buy bread')).not.toBeInTheDocument();
    });

    it('handles search with no results then adding more results', () => {
      const { rerender } = render(<Search onClose={mockOnClose} />);

      // First search: no results
      hooks.useSearch.mockReturnValue({
        searchResults: [],
        isLoading: false,
      });

      let input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'xyz' } });
      rerender(<Search onClose={mockOnClose} />);

      expect(screen.getByTestId('search-no-results')).toBeInTheDocument();

      // Modify search: now with results
      hooks.useSearch.mockReturnValue({
        searchResults: [
          { id: '1', task: 'Buy milk', projectId: 3 },
        ],
        isLoading: false,
      });

      input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'buy' } });
      rerender(<Search onClose={mockOnClose} />);

      expect(screen.queryByTestId('search-no-results')).not.toBeInTheDocument();
      expect(screen.getByTestId('search-results-list')).toBeInTheDocument();
    });
  });

  describe('Loading States and Transitions', () => {
    it('transitions from empty to loading to results', () => {
      const { rerender } = render(<Search onClose={mockOnClose} />);

      // Initial empty state
      expect(screen.getByTestId('search-empty')).toBeInTheDocument();

      // Transition to loading
      hooks.useSearch.mockReturnValue({
        searchResults: [],
        isLoading: true,
      });
      rerender(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-loading')).toBeInTheDocument();

      // Transition to results
      hooks.useSearch.mockReturnValue({
        searchResults: [
          { id: '1', task: 'Test task', projectId: 1 },
        ],
        isLoading: false,
      });
      rerender(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-results-list')).toBeInTheDocument();
      expect(screen.queryByTestId('search-loading')).not.toBeInTheDocument();
    });

    it('shows loading state during search', () => {
      hooks.useSearch.mockReturnValue({
        searchResults: [],
        isLoading: true,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'test' } });

      expect(screen.getByTestId('search-loading')).toBeInTheDocument();
      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });
  });

  describe('Error Recovery', () => {
    it('recovers from error state to show results', () => {
      const { rerender } = render(<Search onClose={mockOnClose} />);

      // Simulate error state (no results, not loading)
      hooks.useSearch.mockReturnValue({
        searchResults: [],
        isLoading: false,
      });

      let input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'error' } });
      rerender(<Search onClose={mockOnClose} />);

      expect(screen.getByTestId('search-no-results')).toBeInTheDocument();

      // Recover with results
      hooks.useSearch.mockReturnValue({
        searchResults: [
          { id: '1', task: 'Recovered task', projectId: 1 },
        ],
        isLoading: false,
      });

      input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'recovered' } });
      rerender(<Search onClose={mockOnClose} />);

      expect(screen.getByText('Recovered task')).toBeInTheDocument();
    });
  });

  describe('Multiple Projects Display', () => {
    it('correctly displays tasks from all projects', () => {
      const mockResults = [
        { id: '1', task: 'Work task', projectId: 1 },
        { id: '2', task: 'Personal task', projectId: 2 },
        { id: '3', task: 'Shopping task', projectId: 3 },
        { id: '4', task: 'Health task', projectId: 4 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'task' } });

      expect(screen.getByText('Work task')).toBeInTheDocument();
      expect(screen.getByText('Personal task')).toBeInTheDocument();
      expect(screen.getByText('Shopping task')).toBeInTheDocument();
      expect(screen.getByText('Health task')).toBeInTheDocument();

      expect(screen.getByText('Work')).toBeInTheDocument();
      expect(screen.getByText('Personal')).toBeInTheDocument();
      expect(screen.getByText('Shopping')).toBeInTheDocument();
      expect(screen.getByText('Health')).toBeInTheDocument();
    });

    it('handles duplicate project names gracefully', () => {
      const mockResults = [
        { id: '1', task: 'Task 1', projectId: 1 },
        { id: '2', task: 'Task 2', projectId: 1 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'task' } });

      const projectNames = screen.getAllByText('Work');
      expect(projectNames.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Accessibility in Integration', () => {
    it('maintains focus management during search', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');

      expect(input).toHaveFocus();

      fireEvent.change(input, { target: { value: 'test' } });
      expect(input).toHaveFocus();
    });

    it('provides semantic structure for screen readers', () => {
      const mockResults = [
        { id: '1', task: 'Task 1', projectId: 1 },
        { id: '2', task: 'Task 2', projectId: 2 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'task' } });

      const resultsList = screen.getByTestId('search-results-list');
      expect(resultsList.tagName).toBe('UL');

      const items = resultsList.querySelectorAll('li');
      expect(items.length).toBe(2);
    });
  });

  describe('Performance and Large Datasets', () => {
    it('handles large number of search results', () => {
      const mockResults = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        task: `Task ${i}`,
        projectId: (i % 4) + 1,
      }));

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'task' } });

      const resultsList = screen.getByTestId('search-results-list');
      const items = resultsList.querySelectorAll('.search-result-item');
      expect(items).toHaveLength(100);
    });

    it('renders results efficiently without performance issues', () => {
      const mockResults = Array.from({ length: 50 }, (_, i) => ({
        id: `${i}`,
        task: `Task ${i}`,
        projectId: (i % 4) + 1,
      }));

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      const startTime = performance.now();
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'task' } });
      const endTime = performance.now();

      // Should render in reasonable time (less than 1 second)
      expect(endTime - startTime).toBeLessThan(1000);
      expect(screen.getByTestId('search-results-list')).toBeInTheDocument();
    });
  });

  describe('Edge Cases in Integration', () => {
    it('handles search with only whitespace', () => {
      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: '   ' } });

      // Should show empty state or no results
      expect(screen.getByTestId('search-empty')).toBeInTheDocument();
    });

    it('handles rapid open/close cycles', () => {
      const { unmount } = render(<Search onClose={mockOnClose} />);
      expect(screen.getByTestId('search-overlay')).toBeInTheDocument();

      unmount();
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('handles search with mixed content types', () => {
      const mockResults = [
        { id: '1', task: 'Task with 123 numbers', projectId: 1 },
        { id: '2', task: 'Task with @special #chars', projectId: 2 },
        { id: '3', task: 'Task with émojis 🎉', projectId: 3 },
      ];

      hooks.useSearch.mockReturnValue({
        searchResults: mockResults,
        isLoading: false,
      });

      render(<Search onClose={mockOnClose} />);
      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'task' } });

      expect(screen.getByText('Task with 123 numbers')).toBeInTheDocument();
      expect(screen.getByText('Task with @special #chars')).toBeInTheDocument();
    });
  });
});
