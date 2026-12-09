# AddTask Validation and Error Handling Features

## Overview
Enhanced the `AddTask` component with comprehensive input validation and error handling to provide better user feedback.

## Validation Rules

### Task Description Validation
1. **Empty Check**: Task cannot be empty or contain only whitespace
   - Error: "Task description cannot be empty"

2. **Whitespace-Only Check**: Task cannot consist of only spaces/tabs/newlines
   - Error: "Task description cannot be only whitespace"

3. **Maximum Length**: Task description limited to 500 characters
   - Error: "Task description cannot exceed 500 characters"
   - Input field has `maxLength` attribute to prevent typing beyond limit

4. **Automatic Trimming**: Whitespace is trimmed from task before saving to database

### Project Selection Validation
- **Required Project**: A project must be selected (either from context or overlay)
  - Error: "Please select a project"

## Error Handling

### Firebase Error Handling
The component now catches and handles specific Firebase errors:

1. **Permission Denied** (`permission-denied`)
   - Error: "You do not have permission to add tasks"

2. **Network Unavailable** (`unavailable`)
   - Error: "Network error. Please check your connection and try again"

3. **Unauthenticated** (`unauthenticated`)
   - Error: "You must be logged in to add tasks"

4. **Generic Errors**
   - Error: "Failed to add task. Please try again"
   - All errors are logged to console for debugging

## User Experience Improvements

### Loading State
- Submit button shows "Adding..." text while task is being saved
- Submit button is disabled during submission to prevent duplicate requests
- Input field is disabled during submission

### Error Display
- Errors appear in a styled error box below the input field
- Error box has:
  - Red text color (#d93025)
  - Light red background (#fce8e6)
  - Red left border for emphasis
  - Accessible `role="alert"` attribute for screen readers

### Real-time Feedback
- Errors clear automatically when user starts typing
- Form resets completely on successful submission
- Quick add modal closes automatically on success

### Accessibility
- Error messages have `role="alert"` for screen reader announcements
- Input field has `aria-label` for accessibility
- Disabled states are properly indicated

## Technical Implementation

### New State Variables
```javascript
const [error, setError] = useState('');
const [isLoading, setIsLoading] = useState(false);
const MAX_TASK_LENGTH = 500;
```

### Validation Function
```javascript
const validateTask = (taskText) => {
  // Returns boolean, sets error state
}
```

### Async Error Handling
```javascript
const addTask = async () => {
  try {
    // Firebase operation
  } catch (err) {
    // Specific error handling
  } finally {
    setIsLoading(false);
  }
}
```

## Testing Scenarios

### Manual Testing Checklist
- [ ] Try to submit empty task
- [ ] Try to submit task with only spaces
- [ ] Try to submit task with 501+ characters
- [ ] Submit valid task and verify success
- [ ] Test with network disconnected (if possible)
- [ ] Verify error clears when typing
- [ ] Verify loading state during submission
- [ ] Test quick add modal flow
- [ ] Test inline add task flow
- [ ] Verify form resets after successful submission

## CSS Changes

Added styles in `src/App.scss`:

```scss
.add-task__error {
  color: #d93025;
  font-size: 12px;
  margin-top: 8px;
  margin-bottom: 8px;
  padding: 8px 10px;
  background-color: #fce8e6;
  border-radius: 3px;
  border-left: 3px solid #d93025;
}

.add-task__content:disabled,
.add-task__submit:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}
```
