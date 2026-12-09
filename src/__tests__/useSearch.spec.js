import { renderHook, act, waitFor } from '@testing-library/react';
import { useSearch } from '../hooks';
import { firebase } from '../firebase';

jest.mock('../firebase', () => ({
  firebase: {
    firestore: jest.fn(),
  },
}));

describe('useSearch Hook', () => {
  let mockCollection;
  let mockWhere;
  let mockGet;
  let mockSnapshot;

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup mock Firestore chain
    mockSnapshot = {
      docs: [],
    };

    mockGet = jest.fn().mockResolvedValue(mockSnapshot);
    mockWhere = jest.fn().mockReturnThis();
    mockCollection = jest.fn().mockReturnValue({
      where: mockWhere,
    });

    firebase.firestore.mockReturnValue({
      collection: mockCollection,
    });
  });

  describe('Initial State', () => {
    it('returns empty results and not loading initially', () => {
      const { result } = renderHook(() => useSearch(''));

      expect(result.current.searchResults).toEqual([]);
      expect(result.current.isLoading).toBe(false);
    });

    it('returns empty results when query is empty string', () => {
      const { result } = renderHook(() => useSearch(''));

      expect(result.current.searchResults).toEqual([]);
      expect(result.current.isLoading).toBe(false);
    });

    it('returns empty results when query is only whitespace', () => {
      const { result } = renderHook(() => useSearch('   '));

      expect(result.current.searchResults).toEqual([]);
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('Search Query Execution', () => {
    it('sets loading state to true when searching', async () => {
      mockWhere.mockReturnThis();
      mockGet.mockImplementation(() => {
        return new Promise(resolve => {
          setTimeout(() => resolve(mockSnapshot), 100);
        });
      });

      const { result } = renderHook(() => useSearch('test'));

      // Initially loading should be true
      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('queries Firestore with correct userId', async () => {
      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      renderHook(() => useSearch('test'));

      await waitFor(() => {
        expect(mockCollection).toHaveBeenCalledWith('tasks');
        expect(mockWhere).toHaveBeenCalledWith('userId', '==', 'jlIFXIwyAL3tzHMtzRbw');
      });
    });

    it('queries Firestore with archived filter', async () => {
      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      renderHook(() => useSearch('test'));

      await waitFor(() => {
        // Should be called twice: once for userId, once for archived
        expect(mockWhere).toHaveBeenCalledWith('archived', '==', false);
      });
    });
  });

  describe('Search Results Filtering', () => {
    it('filters tasks by substring match (case-insensitive)', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy Groceries', projectId: 1, archived: false },
        { id: '2', task: 'Call Mom', projectId: 2, archived: false },
        { id: '3', task: 'Buy Milk', projectId: 1, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('buy'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(2);
        expect(result.current.searchResults[0].task).toBe('Buy Groceries');
        expect(result.current.searchResults[1].task).toBe('Buy Milk');
      });
    });

    it('performs case-insensitive search', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy Groceries', projectId: 1, archived: false },
        { id: '2', task: 'buy milk', projectId: 1, archived: false },
        { id: '3', task: 'BUY BREAD', projectId: 1, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('BUY'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(3);
      });
    });

    it('returns empty array when no matches found', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy Groceries', projectId: 1, archived: false },
        { id: '2', task: 'Call Mom', projectId: 2, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('xyz'));

      await waitFor(() => {
        expect(result.current.searchResults).toEqual([]);
      });
    });

    it('handles partial word matches', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy Groceries', projectId: 1, archived: false },
        { id: '2', task: 'Grocery Shopping', projectId: 2, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('grocer'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(2);
      });
    });

    it('handles special characters in search query', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy @home items', projectId: 1, archived: false },
        { id: '2', task: 'Call #support', projectId: 2, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('@home'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1);
        expect(result.current.searchResults[0].task).toBe('Buy @home items');
      });
    });

    it('handles numbers in search query', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy 5 apples', projectId: 1, archived: false },
        { id: '2', task: 'Task 123', projectId: 2, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('123'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1);
        expect(result.current.searchResults[0].task).toBe('Task 123');
      });
    });
  });

  describe('Data Transformation', () => {
    it('transforms Firestore documents to task objects', async () => {
      const mockTasks = [
        {
          id: '1',
          task: 'Buy Groceries',
          projectId: 1,
          archived: false,
          date: '01/01/2024',
        },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('buy'));

      await waitFor(() => {
        expect(result.current.searchResults[0]).toEqual({
          id: '1',
          task: 'Buy Groceries',
          projectId: 1,
          archived: false,
          date: '01/01/2024',
        });
      });
    });

    it('preserves all task properties in results', async () => {
      const mockTasks = [
        {
          id: '1',
          task: 'Test Task',
          projectId: 1,
          archived: false,
          date: '01/01/2024',
          customField: 'customValue',
        },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('test'));

      await waitFor(() => {
        expect(result.current.searchResults[0].customField).toBe('customValue');
      });
    });
  });

  describe('Error Handling', () => {
    it('handles Firestore errors gracefully', async () => {
      mockWhere.mockReturnThis();
      mockGet.mockRejectedValue(new Error('Firestore error'));

      const { result } = renderHook(() => useSearch('test'));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.searchResults).toEqual([]);
      });
    });

    it('sets loading to false on error', async () => {
      mockWhere.mockReturnThis();
      mockGet.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useSearch('test'));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('Query Changes', () => {
    it('updates results when search query changes', async () => {
      const mockTasks1 = [
        { id: '1', task: 'Buy Groceries', projectId: 1, archived: false },
      ];

      const mockTasks2 = [
        { id: '2', task: 'Call Mom', projectId: 2, archived: false },
      ];

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValueOnce({
        docs: mockTasks1.map(task => ({
          id: task.id,
          data: () => task,
        })),
      });

      const { result, rerender } = renderHook(
        ({ query }) => useSearch(query),
        { initialProps: { query: 'buy' } }
      );

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1);
      });

      mockGet.mockResolvedValueOnce({
        docs: mockTasks2.map(task => ({
          id: task.id,
          data: () => task,
        })),
      });

      rerender({ query: 'call' });

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1);
        expect(result.current.searchResults[0].task).toBe('Call Mom');
      });
    });

    it('clears results when query is cleared', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy Groceries', projectId: 1, archived: false },
      ];

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue({
        docs: mockTasks.map(task => ({
          id: task.id,
          data: () => task,
        })),
      });

      const { result, rerender } = renderHook(
        ({ query }) => useSearch(query),
        { initialProps: { query: 'buy' } }
      );

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1);
      });

      rerender({ query: '' });

      expect(result.current.searchResults).toEqual([]);
    });
  });

  describe('Performance', () => {
    it('handles large result sets', async () => {
      const mockTasks = Array.from({ length: 1000 }, (_, i) => ({
        id: `${i}`,
        task: `Task ${i}`,
        projectId: (i % 5) + 1,
        archived: false,
      }));

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('task'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1000);
      });
    });

    it('handles rapid query changes', async () => {
      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { rerender } = renderHook(
        ({ query }) => useSearch(query),
        { initialProps: { query: 'a' } }
      );

      rerender({ query: 'ab' });
      rerender({ query: 'abc' });
      rerender({ query: 'abcd' });

      await waitFor(() => {
        expect(mockGet).toHaveBeenCalled();
      });
    });
  });

  describe('Archived Tasks Filtering', () => {
    it('excludes archived tasks from results', async () => {
      const mockTasks = [
        { id: '1', task: 'Active Task', projectId: 1, archived: false },
        { id: '2', task: 'Archived Task', projectId: 1, archived: true },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('task'));

      await waitFor(() => {
        // Should only include the active task
        expect(result.current.searchResults).toHaveLength(1);
        expect(result.current.searchResults[0].task).toBe('Active Task');
      });
    });

    it('queries with archived == false filter', async () => {
      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      renderHook(() => useSearch('test'));

      await waitFor(() => {
        expect(mockWhere).toHaveBeenCalledWith('archived', '==', false);
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles empty task name', async () => {
      const mockTasks = [
        { id: '1', task: '', projectId: 1, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch(''));

      await waitFor(() => {
        expect(result.current.searchResults).toEqual([]);
      });
    });

    it('handles very long task names', async () => {
      const longTaskName = 'a'.repeat(1000);
      const mockTasks = [
        { id: '1', task: longTaskName, projectId: 1, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('aaa'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1);
      });
    });

    it('handles unicode characters', async () => {
      const mockTasks = [
        { id: '1', task: 'Buy 🍎 apples', projectId: 1, archived: false },
        { id: '2', task: 'Call 妈妈', projectId: 2, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('🍎'));

      await waitFor(() => {
        expect(result.current.searchResults).toHaveLength(1);
        expect(result.current.searchResults[0].task).toBe('Buy 🍎 apples');
      });
    });

    it('handles null or undefined task properties', async () => {
      const mockTasks = [
        { id: '1', task: 'Valid Task', projectId: 1, archived: false },
        { id: '2', task: null, projectId: 1, archived: false },
      ];

      mockSnapshot.docs = mockTasks.map(task => ({
        id: task.id,
        data: () => task,
      }));

      mockWhere.mockReturnThis();
      mockGet.mockResolvedValue(mockSnapshot);

      const { result } = renderHook(() => useSearch('task'));

      await waitFor(() => {
        // Should handle gracefully without crashing
        expect(result.current.searchResults).toBeDefined();
      });
    });
  });
});
