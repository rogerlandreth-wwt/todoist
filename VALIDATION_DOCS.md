# Input Validation and Error Handling

This document describes the input validation rules and error handling implemented in the Todoist application.

## Overview

The application now includes comprehensive input validation and error handling for all Firebase operations, providing clear, user-friendly error messages to guide users.

## Validation Rules

### Task Creation (AddTask Component)

#### Input Validation
- **Empty/Whitespace**: Task description cannot be empty or contain only whitespace
- **Minimum Length**: Task description must be at least 3 characters (after trimming)
- **Maximum Length**: Task description cannot exceed 500 characters
- **Project Selection**: A project must be selected before adding a task

#### Error Messages
- `"Task description cannot be empty"` - When input is empty or whitespace-only
- `"Task description must be at least 3 characters"` - When input is too short
- `"Task description cannot exceed 500 characters"` - When input is too long
- `"Please select a project"` - When no project is selected

#### Firebase Error Handling
- `permission-denied`: "Permission denied. Please check your access rights."
- `unavailable`: "Network error. Please check your connection and try again."
- Other errors: "Failed to add task. Please try again."

### Project Creation (AddProject Component)

#### Input Validation
- **Empty/Whitespace**: Project name cannot be empty or contain only whitespace
- **Minimum Length**: Project name must be at least 2 characters (after trimming)
- **Maximum Length**: Project name cannot exceed 100 characters
- **Duplicate Check**: Project names must be unique (case-insensitive comparison)

#### Error Messages
- `"Project name cannot be empty"` - When input is empty or whitespace-only
- `"Project name must be at least 2 characters"` - When input is too short
- `"Project name cannot exceed 100 characters"` - When input is too long
- `"A project with this name already exists"` - When a duplicate name is detected

#### Firebase Error Handling
- `permission-denied`: "Permission denied. Please check your access rights."
- `unavailable`: "Network error. Please check your connection and try again."
- Other errors: "Failed to add project. Please try again."

### Task Archiving (Checkbox Component)

#### Input Validation
- **Task ID**: Validates that a task ID is provided before attempting to archive

#### Error Messages
- `"Invalid task ID"` - When task ID is missing
- `"Task not found"` - When the task doesn't exist in Firebase
- `"Permission denied"` - When user lacks permission to archive
- `"Network error. Please try again."` - When network is unavailable
- `"Failed to archive task"` - For other errors

#### Features
- **Double-click Prevention**: Prevents multiple simultaneous archive requests
- **Visual Feedback**: Opacity change during archiving operation
- **Auto-dismiss**: Error messages automatically clear after 3 seconds

### Task Search (useSearch Hook)

#### Input Validation
- **Empty Query**: Returns empty results for empty or whitespace-only queries
- **Maximum Length**: Search query cannot exceed 200 characters

#### Error Messages
- `"Search query is too long (max 200 characters)"` - When query exceeds limit
- `"Permission denied. Please check your access rights."` - For permission errors
- `"Network error. Please check your connection."` - For network errors
- `"Too many requests. Please try again later."` - For rate limiting
- `"Failed to search tasks. Please try again."` - For other errors

#### Features
- **Null Safety**: Checks for null/undefined task descriptions before filtering
- **Trimmed Search**: Automatically trims whitespace from search queries
- **Case-insensitive**: Search is case-insensitive for better UX

### Task Loading (useTasks Hook)

#### Error Handling
- `permission-denied`: "Permission denied. Please check your access rights."
- `unavailable`: "Network error. Please check your connection."
- Other errors: "Failed to load tasks. Please refresh the page."

### Project Loading (useProjects Hook)

#### Error Handling
- `permission-denied`: "Permission denied. Please check your access rights."
- `unavailable`: "Network error. Please check your connection."
- Other errors: "Failed to load projects. Please refresh the page."

## User Experience Improvements

### Real-time Validation
- Errors clear automatically when the user starts typing
- Input fields have character limits enforced at the HTML level
- Placeholder text provides examples of valid input

### Loading States
- Submit buttons show "Adding..." text during operations
- Buttons are disabled during submission to prevent double-clicks
- Visual feedback (opacity changes) during async operations

### Error Display
- Errors are displayed inline near the relevant input
- Consistent styling across all error messages
- Smooth animations for error appearance
- Errors include specific, actionable guidance

### Accessibility
- All error messages are properly associated with their inputs
- ARIA labels maintained for screen readers
- Keyboard navigation fully supported
- Visual indicators complement text messages

## Technical Implementation

### State Management
Each component maintains:
- `error` state for validation/API error messages
- `isSubmitting`/`isLoading` state for async operations
- Automatic error clearing on user input

### Error Logging
All Firebase errors are logged to the console with `console.error()` for debugging while showing user-friendly messages to the user.

### Validation Functions
Reusable validation functions:
- `validateTask(taskText)` - Returns error message or null
- `validateProjectName(name)` - Returns error message or null

### Promise Handling
All Firebase operations now:
- Return promises with proper error handling
- Use `.catch()` blocks to handle errors gracefully
- Return boolean success indicators for conditional logic

## Testing Considerations

When testing these components, ensure:
1. Empty input validation works
2. Minimum/maximum length validation works
3. Whitespace-only input is rejected
4. Duplicate project names are detected
5. Firebase errors are caught and displayed
6. Loading states are shown during operations
7. Errors clear when user starts typing
8. Double-click prevention works

## Future Enhancements

Potential improvements:
- Character counter showing remaining characters
- Inline validation as user types (debounced)
- Retry buttons for failed operations
- Offline mode detection and messaging
- Toast notifications for success messages
- Form validation summary for multiple errors
