## Building Todoist from Scratch Using React (Custom Hooks, Context), Firebase & React Testing Library (http://bit.ly/CognitiveSurge)

This application (a Todoist clone) was built using create-react-app as a base, and the technologies used were React (Custom Hooks, Context), Firebase & React Testing Library. I'm hoping this gives people a better understanding of React, and I've also included SCSS in this tutorial, but the main focus is to build a real application using React! If you clone this application, click the Pizza icon on the top right, it enables dark mode!

Subscribe to my YouTube channel here: http://bit.ly/CognitiveSurge where I build projects like this! And don't forget, you can contribute to this project (highly encouraged!). One thing I didn't get time to do was incorporate accessibility into this application, so I'd love to see that added!

![Preview](todoist-preview.png?raw=true)

---

## Architecture & Component-Context Interaction

This application follows a layered architecture with React components at the presentation layer, Context API for state management, custom hooks for business logic, and Firebase as the backend service.

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     React Application                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              App.js (Root Component)                 │   │
│  │  - Manages dark mode state                           │   │
│  │  - Wraps providers                                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                    │
│         ┌────────────────┼────────────────┐                  │
│         │                │                │                  │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌─────▼──────┐           │
│  │ Header      │  │ Content     │  │ Providers  │           │
│  │ - Quick Add │  │ - Sidebar   │  │ - Projects │           │
│  │ - Dark Mode │  │ - Tasks     │  │ - Selected │           │
│  └─────────────┘  └─────────────┘  └────────────┘           │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           Context API (State Management)             │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ ProjectsContext: { projects, setProjects }    │  │   │
│  │  │ SelectedProjectContext: { selectedProject,    │  │   │
│  │  │                          setSelectedProject }  │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           Custom Hooks (Business Logic)             │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ useTasks(selectedProject)                      │  │   │
│  │  │ useProjects()                                  │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                          │
                          │ (Firestore queries)
                          │
        ┌─────────────────▼──────────────────┐
        │      Firebase Firestore            │
        │  ┌──────────────────────────────┐  │
        │  │ Collections:                 │  │
        │  │ - tasks                      │  │
        │  │ - projects                   │  │
        │  └──────────────────────────────┘  │
        └────────────────────────────────────┘
```

### Context Providers

The application uses two Context providers to manage global state:

#### 1. ProjectsContext (`src/context/projects-context.js`)

**Purpose**: Manages the list of all user projects.

**Provides**:
```javascript
{
  projects: Array,      // All user projects
  setProjects: Function // Update projects
}
```

**Used by**:
- `Sidebar.js` — Display project list
- `Tasks.js` — Look up project names
- `AddProject.js` — Add new projects
- `ProjectOverlay.js` — Show project picker

#### 2. SelectedProjectContext (`src/context/selected-project-context.js`)

**Purpose**: Tracks which project or view (Inbox, Today, Next 7 Days) is currently active.

**Provides**:
```javascript
{
  selectedProject: String,      // Current project/view ID
  setSelectedProject: Function  // Update selected project
}
```

**Default**: `'INBOX'`

**Used by**:
- `Sidebar.js` — Update selection when user clicks a project
- `Tasks.js` — Fetch tasks for selected project
- `AddTask.js` — Default project for new tasks

### How Components Consume Context

Components access context values using custom hooks:

```javascript
// Import the hook
import { useProjectsValue } from '../context';
import { useSelectedProjectValue } from '../context';

// Inside a component
const { projects, setProjects } = useProjectsValue();
const { selectedProject, setSelectedProject } = useSelectedProjectValue();
```

### Component-Context Interaction Flow

#### Example 1: User Selects a Project

**Step 1**: User clicks a project in `Sidebar.js`
```javascript
// src/components/layout/Sidebar.js
const { setSelectedProject } = useSelectedProjectValue();

<div
  onClick={() => {
    setActive(project.projectId);
    setSelectedProject(project.projectId);  // ← Updates context
  }}
>
  {project.name}
</div>
```

**Step 2**: Context updates and notifies all subscribers
```javascript
// src/context/selected-project-context.js
const [selectedProject, setSelectedProject] = useState('INBOX');
// setSelectedProject('abc123') triggers re-render in all consuming components
```

**Step 3**: `Tasks.js` re-renders with new selection
```javascript
// src/components/Tasks.js
const { selectedProject } = useSelectedProjectValue();  // ← Reads updated context
const { tasks } = useTasks(selectedProject);  // ← Fetches tasks for new project
```

**Step 4**: Custom hook queries Firestore
```javascript
// src/hooks/index.js
export const useTasks = selectedProject => {
  const [tasks, setTasks] = useState([]);
  
  useEffect(() => {
    let unsubscribe = firebase
      .firestore()
      .collection('tasks')
      .where('userId', '==', 'jlIFXIwyAL3tzHMtzRbw')
      .where('projectId', '==', selectedProject);  // ← Filter by project
    
    unsubscribe = unsubscribe.onSnapshot(snapshot => {
      const newTasks = snapshot.docs.map(task => ({
        id: task.id,
        ...task.data(),
      }));
      
      setTasks(newTasks.filter(task => task.archived !== true));
    });
    
    return () => unsubscribe();
  }, [selectedProject]);  // ← Re-runs when selectedProject changes
  
  return { tasks };
};
```

**Step 5**: UI updates with new tasks

#### Example 2: User Adds a New Task

**Step 1**: User submits task in `AddTask.js`
```javascript
// src/components/AddTask.js
const { selectedProject } = useSelectedProjectValue();  // ← Read current project

const addTask = () => {
  const projectId = project || selectedProject;
  
  return (
    task &&
    projectId &&
    firebase
      .firestore()
      .collection('tasks')
      .add({
        archived: false,
        projectId,
        task,
        date: taskDate,
        userId: 'jlIFXIwyAL3tzHMtzRbw',
      })
  );
};
```

**Step 2**: Firestore creates new document

**Step 3**: Real-time listener in `useTasks()` detects change
```javascript
// src/hooks/index.js
unsubscribe = unsubscribe.onSnapshot(snapshot => {
  const newTasks = snapshot.docs.map(task => ({
    id: task.id,
    ...task.data(),
  }));
  
  setTasks(newTasks.filter(task => task.archived !== true));  // ← Listener fires
});
```

**Step 4**: `Tasks.js` re-renders with new task automatically

### Key Architectural Patterns

1. **Context + Hooks + Real-time Listeners**: The UI stays automatically synchronized with Firestore through real-time subscriptions.

2. **Separation of Concerns**:
   - **Components** (`src/components/`) — Presentation and user interaction
   - **Context** (`src/context/`) — Global state management
   - **Hooks** (`src/hooks/`) — Business logic and data fetching
   - **Helpers** (`src/helpers/`) — Utility functions

3. **Unidirectional Data Flow**:
   ```
   User Action → Context Update → Component Re-render → Hook Re-run → 
   Firestore Query → State Update → UI Update
   ```

4. **Provider Wrapping**: All context providers are wrapped in `App.js`:
   ```javascript
   // src/App.js
   <SelectedProjectProvider>
     <ProjectsProvider>
       <div className="App">
         <Header darkMode={darkMode} setDarkMode={setDarkMode} />
         <Content />
       </div>
     </ProjectsProvider>
   </SelectedProjectProvider>
   ```

### Component-Context Dependency Map

```
Components that READ from Context:
├── Sidebar.js
│   ├── useSelectedProjectValue() → setSelectedProject()
│   └── useProjectsValue() → projects
├── Tasks.js
│   ├── useSelectedProjectValue() → selectedProject
│   └── useProjectsValue() → projects
├── AddTask.js
│   └── useSelectedProjectValue() → selectedProject
├── Projects.js
│   ├── useSelectedProjectValue() → setSelectedProject()
│   └── useProjectsValue() → projects
├── AddProject.js
│   └── useProjectsValue() → setProjects()
└── ProjectOverlay.js
    └── useProjectsValue() → projects

Components that WRITE to Context:
├── Sidebar.js → setSelectedProject()
├── Projects.js → setSelectedProject()
└── AddProject.js → setProjects()
```

---
