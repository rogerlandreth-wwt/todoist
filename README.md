# Todoist Clone

A fully-featured task management application built with React, Firebase, and modern web technologies. This project demonstrates best practices in React development including custom hooks, context API, component testing, and real-time database integration.

![Preview](todoist-preview.png?raw=true)

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Setup & Installation](#setup--installation)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Code Style & Linting](#code-style--linting)
- [Testing](#testing)
- [Firebase Configuration](#firebase-configuration)
- [Contributing](#contributing)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Features

- **Task Management**: Create, read, update, and delete tasks with ease
- **Project Organization**: Organize tasks into custom projects
- **Task Scheduling**: Assign due dates to tasks using an intuitive date picker
- **Search Functionality**: Quickly find tasks using the search feature
- **Dark Mode**: Toggle between light and dark themes (click the pizza icon in the top right)
- **Real-time Sync**: All changes sync in real-time with Firebase Firestore
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Accessibility**: Built with accessibility best practices in mind

## Tech Stack

- **Frontend Framework**: React 16.13.1
- **State Management**: React Context API + Custom Hooks
- **Database**: Firebase Firestore (real-time)
- **Styling**: SCSS with CSS modules
- **Testing**: Jest + React Testing Library
- **Code Quality**: ESLint (Airbnb config) + Prettier
- **Build Tool**: Create React App

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v12 or higher)
- **npm** or **yarn** (v1.22.0 or higher)
- **Firebase Account** (free tier available at [firebase.google.com](https://firebase.google.com))

## Setup & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/rogerlandreth-wwt/todoist.git
cd todoist
```

### 2. Install Dependencies

Using npm:
```bash
npm install
```

Or using yarn:
```bash
yarn install
```

### 3. Configure Firebase

1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Enable Firestore Database in your Firebase project
3. Copy `src/firebase.js.example` to `src/firebase.js`:
   ```bash
   cp src/firebase.js.example src/firebase.js
   ```
4. Update `src/firebase.js` with your Firebase configuration:
   ```javascript
   import firebase from 'firebase/app';
   import 'firebase/firestore';

   const firebaseConfig = {
     apiKey: 'YOUR_API_KEY',
     authDomain: 'YOUR_AUTH_DOMAIN',
     projectId: 'YOUR_PROJECT_ID',
     storageBucket: 'YOUR_STORAGE_BUCKET',
     messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
     appId: 'YOUR_APP_ID',
   };

   firebase.initializeApp(firebaseConfig);

   export { firebase };
   ```

### 4. Start the Development Server

```bash
npm start
```

The application will open at `http://localhost:3000`

## Available Scripts

### `npm start` or `yarn start`

Runs the app in development mode with hot reload enabled. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm run build` or `yarn build`

Builds the app for production to the `build` folder. The build is minified and optimized for the best performance.

### `npm test` or `yarn test`

Launches the test runner in interactive watch mode. Tests are run using Jest and React Testing Library.

### `npm test -- --coverage` or `yarn test --coverage`

Runs tests and generates a coverage report. The project maintains a 90% coverage threshold across all metrics (branches, functions, lines, statements).

### `npm run eject` or `yarn eject`

**Note: this is a one-way operation. Once you eject, you can't go back!**

Ejects from Create React App and exposes all configuration files. Only use this if you need full control over the build configuration.

## Project Structure

```
src/
├── __tests__/              # Test files (*.spec.js)
├── components/             # React components
│   ├── layout/            # Layout components (Header, Sidebar, etc.)
│   ├── AddProject.js      # Add project form component
│   ├── AddTask.js         # Add task form component
│   ├── Checkbox.js        # Checkbox component
│   ├── IndividualProject.js
│   ├── ProjectOverlay.js
│   ├── Projects.js
│   ├── Search.js
│   ├── TaskDate.js
│   └── Tasks.js
├── context/               # React Context providers
├── hooks/                 # Custom React hooks
├── helpers/               # Utility functions
├── constants/             # Application constants
├── App.js                 # Root component
├── App.scss               # Global styles
├── index.js               # Application entry point
└── firebase.js            # Firebase configuration (create from firebase.js.example)
```

## Development Workflow

### Component Development

All components are **functional components** using React hooks:

```javascript
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

export const ComponentName = ({ prop1, prop2 }) => {
  const [state, setState] = useState(initialValue);

  useEffect(() => {
    // Side effects
  }, [dependencies]);

  return (
    <div data-testid="component-id">
      {/* JSX */}
    </div>
  );
};

ComponentName.propTypes = {
  prop1: PropTypes.string.isRequired,
  prop2: PropTypes.func,
};
```

### State Management

- Use **React Context API** for global state (projects, tasks, selected project)
- Use **custom hooks** to encapsulate reusable logic
- Use **local state** with `useState` for component-specific state

### Firebase Integration

All Firestore queries include a `userId` filter for data isolation:

```javascript
firebase
  .firestore()
  .collection('tasks')
  .where('userId', '==', 'jlIFXIwyAL3tzHMtzRbw')
  .where('archived', '==', false)
  .onSnapshot(snapshot => {
    const tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    setTasks(tasks);
  });
```

## Code Style & Linting

### ESLint Configuration

The project uses **Airbnb ESLint config** with Prettier integration.

**Key enforced rules:**
- `react-hooks/rules-of-hooks: "error"` — Hooks must follow React rules
- `prefer-const: ["error", { destructuring: "all" }]` — Use `const` for all destructured variables
- `arrow-body-style: [2, "as-needed"]` — Omit braces in arrow functions when possible
- `quotes: [2, "single", { avoidEscape: true }]` — Single quotes required
- `prettier/prettier: ["error", { trailingComma: "es5", singleQuote: true, printWidth: 80 }]` — Prettier formatting enforced

### Run Linting

```bash
npx eslint src/
```

### Prettier Configuration

Prettier is configured to enforce:
- Print width: 80 characters
- Single quotes
- Trailing commas (ES5 compatible)

## Testing

### Test Framework

- **Jest** (via Create React App)
- **React Testing Library** 10.3.0 — Component testing with user-centric queries

### Test File Location & Naming

- Test files in `src/__tests__/` directory
- Naming convention: `ComponentName.spec.js`
- Example: `src/__tests__/AddTask.spec.js` tests `src/components/AddTask.js`

### Test Structure

All test files follow this pattern:

```javascript
import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { ComponentName } from '../path/to/ComponentName';

beforeEach(cleanup);

jest.mock('../context', () => ({
  useSelectedProjectValue: jest.fn(() => ({ selectedProject: '1' })),
}));

describe('<ComponentName />', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component', () => {
    const { queryByTestId } = render(<ComponentName />);
    expect(queryByTestId('component-id')).toBeTruthy();
  });
});
```

### Key Testing Patterns

**Mocking Context:**
```javascript
jest.mock('../context', () => ({
  useSelectedProjectValue: jest.fn(() => ({ selectedProject: '1' })),
}));
```

**Mocking Firebase:**
```javascript
jest.mock('../firebase', () => ({
  firebase: {
    firestore: jest.fn(() => ({
      collection: jest.fn(() => ({
        add: jest.fn(() => Promise.resolve()),
      })),
    })),
  },
}));
```

**Testing User Interactions:**
```javascript
fireEvent.click(queryByTestId('button-id'));
fireEvent.change(queryByTestId('input-id'), { target: { value: 'text' } });
fireEvent.keyDown(queryByTestId('element-id'), { key: 'Enter', code: 13 });
```

**Querying Elements:**
- `queryByTestId('test-id')` — Find by `data-testid` attribute
- `queryByText('text')` — Find by text content
- `queryByRole('button')` — Find by ARIA role

### Coverage Requirements

The project maintains a **90% coverage threshold** across all metrics:
- Branches: 90%
- Functions: 90%
- Lines: 90%
- Statements: 90%

**Excluded from coverage:**
- `src/index.js`
- `src/firebase.prod.js`
- `src/hooks/*.js`
- `src/context/*.js`

**Run tests with coverage:**
```bash
npm test -- --coverage
```

## Firebase Configuration

### Firestore Database Structure

The application uses the following Firestore collections:

**tasks**
```
{
  id: string (auto-generated)
  userId: string
  projectId: string
  task: string
  archived: boolean
  createdAt: timestamp
  dueDate: string (optional)
}
```

**projects**
```
{
  id: string (auto-generated)
  userId: string
  name: string
  color: string
  createdAt: timestamp
}
```

### Security Rules

Ensure your Firestore security rules restrict access to user-specific data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{document=**} {
      allow read, write: if request.auth.uid != null && request.auth.uid == resource.data.userId;
    }
    match /projects/{document=**} {
      allow read, write: if request.auth.uid != null && request.auth.uid == resource.data.userId;
    }
  }
}
```

## Contributing

Contributions are highly encouraged! Here's how you can help:

1. **Fork** the repository
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Areas for Contribution

- **Accessibility improvements** — Enhanced ARIA labels, keyboard navigation, screen reader support
- **Performance optimizations** — Code splitting, lazy loading, memoization
- **Additional features** — Recurring tasks, task priorities, notifications
- **Documentation** — Improved guides, API documentation, examples
- **Testing** — Additional test coverage, edge case testing

### Code Standards

- Follow the existing code style (ESLint + Prettier)
- Write tests for new features (maintain 90% coverage)
- Update documentation as needed
- Use semantic commit messages

## Troubleshooting

### Firebase Connection Issues

**Problem**: "Firebase is not initialized" error

**Solution**:
1. Ensure `src/firebase.js` exists and is properly configured
2. Check that your Firebase credentials are correct
3. Verify Firestore Database is enabled in your Firebase project
4. Check browser console for specific error messages

### Tests Failing

**Problem**: Tests fail with "Cannot find module" errors

**Solution**:
1. Run `npm install` or `yarn install` to ensure all dependencies are installed
2. Clear Jest cache: `npm test -- --clearCache`
3. Verify all mock paths are correct in test files

### Build Errors

**Problem**: `npm run build` fails

**Solution**:
1. Run `npm run lint` to check for linting errors
2. Ensure all dependencies are installed: `npm install`
3. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
4. Check Node.js version: `node --version` (should be v12+)

### Port Already in Use

**Problem**: "Port 3000 is already in use" when running `npm start`

**Solution**:
1. Kill the process using port 3000:
   - **macOS/Linux**: `lsof -ti:3000 | xargs kill -9`
   - **Windows**: `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
2. Or specify a different port: `PORT=3001 npm start`

### Dark Mode Not Working

**Problem**: Dark mode toggle (pizza icon) doesn't work

**Solution**:
1. Check browser console for errors
2. Verify localStorage is enabled in your browser
3. Clear browser cache and reload

## License

This project is licensed under the MIT License — see the [LICENSE.txt](LICENSE.txt) file for details.

---

**Built with ❤️ using React, Firebase, and modern web technologies.**

For questions or support, please open an issue on the [GitHub repository](https://github.com/rogerlandreth-wwt/todoist).
