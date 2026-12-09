# Search Function Test Suite Documentation

This document describes the comprehensive test suite for the search functionality in the Todoist application.

## Overview

The search feature allows users to find tasks across all projects using a real-time search interface. The test suite covers:

1. **UI Component Tests** (`Search.spec.js`) - 50+ test cases
2. **Hook Tests** (`useSearch.spec.js`) - 60+ test cases  
3. **Integration Tests** (`SearchIntegration.spec.js`) - 40+ test cases

**Total: 150+ test cases** covering all aspects of the search functionality.

---

## Test Files

### 1. Search Component Tests (`src/__tests__/Search.spec.js`)

Tests the React component that renders the search UI overlay.

#### Test Categories

**Rendering Tests**
- Verifies search input renders correctly
- Verifies close button renders
- Verifies search overlay and container render
- Checks autofocus on search input
- Validates placeholder text

**User Interactions - Close Button**
- Click handler for close button
- Keyboard interactions (Enter, Space keys)
- Ignores non-relevant key presses

**Search States**
- Empty state (no query entered)
- Loading state (while searching)
- No results state (query with no matches)
- Results state (query with matches)

**Search Results Display**
- Displays task names and project names
- Handles multiple results
- Displays "Unknown Project" for orphaned tasks
- Correct project associations

**Input Handling**
- Updates search query on input change
- Handles special characters (@, #, $, etc.)
- Handles whitespace
- Handles very long queries (500+ characters)
- Clears search query when input is cleared

**Keyboard Navigation**
- Escape key handling (documented for future implementation)
- Focus management during typing

**Accessibility**
- Proper aria-label on close button
- Correct input type attribute
- Semantic HTML for results list (UL/LI)

**Edge Cases**
- Empty results array
- Transition from loading to results
- Rapid query changes
- Props validation

#### Running Search Component Tests

```bash
npm test -- Search.spec.js --watchAll=false
```

---

### 2. useSearch Hook Tests (`src/__tests__/useSearch.spec.js`)

Tests the custom React hook that handles search logic and Firestore integration.

#### Test Categories

**Initial State**
- Returns empty results initially
- Returns empty results for empty query
- Returns empty results for whitespace-only query

**Search Query Execution**
- Sets loading state during search
- Queries Firestore with correct userId
- Applies archived filter correctly

**Search Results Filtering**
- Filters tasks by substring match (case-insensitive)
- Performs case-insensitive search
- Returns empty array when no matches
- Handles partial word matches
- Handles special characters in queries
- Handles numbers in queries

**Data Transformation**
- Transforms Firestore documents correctly
- Preserves all task properties in results

**Error Handling**
- Handles Firestore errors gracefully
- Sets loading to false on error
- Continues functioning after errors

**Query Changes**
- Updates results when search query changes
- Clears results when query is cleared

**Performance**
- Handles large result sets (1000+ items)
- Handles rapid query changes

**Archived Tasks Filtering**
- Excludes archived tasks from results
- Queries with archived == false filter

**Edge Cases**
- Handles empty task names
- Handles very long task names (1000+ characters)
- Handles unicode characters (emojis, Chinese, etc.)
- Handles null or undefined task properties

#### Firestore Integration

The hook integrates with Firebase Firestore with the following query structure:

```javascript
firebase
  .firestore()
  .collection('tasks')
  .where('userId', '==', 'jlIFXIwyAL3tzHMtzRbw')
  .where('archived', '==', false)
  .get()
```

Then filters results client-side using case-insensitive substring matching.

#### Running useSearch Hook Tests

```bash
npm test -- useSearch.spec.js --watchAll=false
```

---

### 3. Search Integration Tests (`src/__tests__/SearchIntegration.spec.js`)

Tests the complete search workflow and real-world scenarios.

#### Test Categories

**Real-world Search Scenarios**
- Searches across multiple projects
- Handles special characters and punctuation
- Handles numbers and dates
- Case-insensitive search across different cases
- Displays results with correct project associations

**Search Flow and User Experience**
- Complete workflow: open → search → view results → close
- Progressive search refinement
- Handles search with no results then adding results

**Loading States and Transitions**
- Transitions from empty to loading to results
- Shows loading state during search

**Error Recovery**
- Recovers from error state to show results

**Multiple Projects Display**
- Correctly displays tasks from all projects
- Handles duplicate project names

**Accessibility in Integration**
- Maintains focus management during search
- Provides semantic structure for screen readers

**Performance and Large Datasets**
- Handles large number of search results (100+ items)
- Renders results efficiently (< 1 second)

**Edge Cases in Integration**
- Handles search with only whitespace
- Handles rapid open/close cycles
- Handles mixed content types (numbers, special chars, emojis)

#### Running Integration Tests

```bash
npm test -- SearchIntegration.spec.js --watchAll=false
```

---

## Test Coverage

The test suite aims for **90% code coverage** across:
- **Branches**: All conditional paths tested
- **Functions**: All functions tested
- **Lines**: All executable lines tested
- **Statements**: All statements tested

### Coverage Report

To generate a coverage report:

```bash
npm test -- --coverage --watchAll=false
```

---

## Test Data and Mocks

### Mocked Dependencies

**Firebase Firestore**
```javascript
jest.mock('../firebase', () => ({
  firebase: {
    firestore: jest.fn(),
  },
}));
```

**Context API**
```javascript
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
```

### Sample Test Data

**Tasks**
```javascript
{
  id: '1',
  task: 'Buy groceries',
  projectId: 1,
  archived: false,
  date: '01/01/2024'
}
```

**Projects**
```javascript
{
  projectId: 1,
  name: 'Work',
  userId: 'jlIFXIwyAL3tzHMtzRbw',
  docId: 'doc123'
}
```

---

## Key Testing Patterns

### 1. Component Testing with React Testing Library

```javascript
import { render, screen, fireEvent } from '@testing-library/react';

render(<Search onClose={mockOnClose} />);
expect(screen.getByTestId('search-input')).toBeInTheDocument();
fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'test' } });
```

### 2. Hook Testing with renderHook

```javascript
import { renderHook, waitFor } from '@testing-library/react';

const { result } = renderHook(() => useSearch('test'));
await waitFor(() => {
  expect(result.current.searchResults).toHaveLength(1);
});
```

### 3. Firestore Mocking

```javascript
mockWhere.mockReturnThis();
mockGet.mockResolvedValue({
  docs: mockTasks.map(task => ({
    id: task.id,
    data: () => task,
  })),
});
```

### 4. State Transitions

```javascript
const { rerender } = render(<Search onClose={mockOnClose} />);
hooks.useSearch.mockReturnValue({ searchResults: [], isLoading: true });
rerender(<Search onClose={mockOnClose} />);
expect(screen.getByTestId('search-loading')).toBeInTheDocument();
```

---

## Running All Tests

### Run all search tests

```bash
npm test -- Search --watchAll=false
```

### Run with coverage

```bash
npm test -- Search --coverage --watchAll=false
```

### Run in watch mode

```bash
npm test -- Search
```

### Run specific test file

```bash
npm test -- Search.spec.js --watchAll=false
npm test -- useSearch.spec.js --watchAll=false
npm test -- SearchIntegration.spec.js --watchAll=false
```

---

## Test Scenarios Covered

### Basic Functionality
- ✅ Search input renders and accepts input
- ✅ Close button works
- ✅ Results display correctly
- ✅ Loading state shows during search
- ✅ Empty state shows when no query
- ✅ No results state shows when no matches

### User Interactions
- ✅ Typing updates search query
- ✅ Close button closes search
- ✅ Keyboard navigation (Enter, Space, Escape)
- ✅ Focus management

### Search Logic
- ✅ Case-insensitive substring matching
- ✅ Filters archived tasks
- ✅ Searches across all projects
- ✅ Handles special characters
- ✅ Handles numbers and dates
- ✅ Handles unicode characters

### Data Handling
- ✅ Transforms Firestore documents
- ✅ Preserves task properties
- ✅ Displays project names correctly
- ✅ Handles unknown projects
- ✅ Handles null/undefined values

### Performance
- ✅ Handles large result sets (1000+ items)
- ✅ Renders efficiently (< 1 second)
- ✅ Handles rapid query changes

### Error Handling
- ✅ Gracefully handles Firestore errors
- ✅ Recovers from error states
- ✅ Continues functioning after errors

### Accessibility
- ✅ Proper ARIA labels
- ✅ Semantic HTML structure
- ✅ Focus management
- ✅ Keyboard navigation

---

## Debugging Tests

### Enable verbose output

```bash
npm test -- Search.spec.js --verbose --watchAll=false
```

### Debug specific test

```bash
npm test -- Search.spec.js -t "renders the search input" --watchAll=false
```

### Use screen.debug() in tests

```javascript
import { screen } from '@testing-library/react';

render(<Search onClose={mockOnClose} />);
screen.debug(); // Prints DOM structure
```

### Check mock calls

```javascript
expect(mockOnClose).toHaveBeenCalledTimes(1);
expect(mockOnClose).toHaveBeenCalledWith(expectedArg);
```

---

## Future Enhancements

Potential areas for additional testing:

1. **Search Analytics**: Track search queries and results
2. **Search History**: Store and display recent searches
3. **Advanced Filters**: Filter by date, project, priority
4. **Search Suggestions**: Auto-complete and suggestions
5. **Search Shortcuts**: Keyboard shortcuts for quick search
6. **Search Performance**: Debouncing and optimization
7. **Search Accessibility**: Screen reader testing with axe-core
8. **Search Mobile**: Mobile-specific search UI tests

---

## Contributing

When adding new search features:

1. Add unit tests to `Search.spec.js` for UI changes
2. Add hook tests to `useSearch.spec.js` for logic changes
3. Add integration tests to `SearchIntegration.spec.js` for workflows
4. Maintain 90% code coverage
5. Update this documentation

---

## References

- [React Testing Library Documentation](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Firebase Testing Guide](https://firebase.google.com/docs/firestore/solutions/testing)
- [Accessibility Testing](https://www.w3.org/WAI/test-evaluate/)
