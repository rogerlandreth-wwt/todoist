import React, { useState } from 'react';
import { FaRegListAlt, FaRegCalendarAlt } from 'react-icons/fa';
import moment from 'moment';
import PropTypes from 'prop-types';
import { firebase } from '../firebase';
import { useSelectedProjectValue } from '../context';
import { ProjectOverlay } from './ProjectOverlay';
import { TaskDate } from './TaskDate';

export const AddTask = ({
  showAddTaskMain = true,
  shouldShowMain = false,
  showQuickAddTask,
  setShowQuickAddTask,
}) => {
  const [task, setTask] = useState('');
  const [taskDate, setTaskDate] = useState('');
  const [project, setProject] = useState('');
  const [showMain, setShowMain] = useState(shouldShowMain);
  const [showProjectOverlay, setShowProjectOverlay] = useState(false);
  const [showTaskDate, setShowTaskDate] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { selectedProject } = useSelectedProjectValue();

  const MAX_TASK_LENGTH = 500;

  const validateTask = (taskText) => {
    // Clear previous errors
    setError('');

    // Check if task is empty
    if (!taskText || taskText.trim() === '') {
      setError('Task description cannot be empty');
      return false;
    }

    // Check if task is only whitespace
    if (taskText.trim().length === 0) {
      setError('Task description cannot be only whitespace');
      return false;
    }

    // Check maximum length
    if (taskText.length > MAX_TASK_LENGTH) {
      setError(`Task description cannot exceed ${MAX_TASK_LENGTH} characters`);
      return false;
    }

    return true;
  };

  const addTask = async () => {
    // Prevent duplicate submissions
    if (isLoading) {
      return;
    }

    const projectId = project || selectedProject;
    
    // Validate task input
    if (!validateTask(task)) {
      return;
    }

    // Validate project selection
    if (!projectId) {
      setError('Please select a project');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      let collatedDate = '';

      if (projectId === 'TODAY') {
        collatedDate = moment().format('DD/MM/YYYY');
      } else if (projectId === 'NEXT_7') {
        collatedDate = moment().add(7, 'days').format('DD/MM/YYYY');
      }

      await firebase
        .firestore()
        .collection('tasks')
        .add({
          archived: false,
          projectId,
          task: task.trim(), // Trim whitespace before saving
          date: collatedDate || taskDate,
          userId: 'jlIFXIwyAL3tzHMtzRbw',
        });

      // Success - reset form
      setTask('');
      setProject('');
      setTaskDate('');
      setShowMain(false);
      setShowProjectOverlay(false);
      setShowTaskDate(false);
      setError('');

      // Close quick add modal if open
      if (showQuickAddTask && setShowQuickAddTask) {
        setShowQuickAddTask(false);
      }
    } catch (err) {
      // Handle Firebase errors
      console.error('Error adding task:', err);
      
      if (err.code === 'permission-denied') {
        setError('You do not have permission to add tasks');
      } else if (err.code === 'unavailable') {
        setError('Network error. Please check your connection and try again');
      } else if (err.code === 'unauthenticated') {
        setError('You must be logged in to add tasks');
      } else {
        setError('Failed to add task. Please try again');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={showQuickAddTask ? 'add-task add-task__overlay' : 'add-task'}
      data-testid="add-task-comp"
    >
      {showAddTaskMain && (
        <div
          className="add-task__shallow"
          data-testid="show-main-action"
          onClick={() => setShowMain(!showMain)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setShowMain(!showMain);
          }}
          tabIndex={0}
          aria-label="Add task"
          role="button"
        >
          <span className="add-task__plus">+</span>
          <span className="add-task__text">Add Task</span>
        </div>
      )}

      {(showMain || showQuickAddTask) && (
        <div className="add-task__main" data-testid="add-task-main">
          {showQuickAddTask && (
            <>
              <div data-testid="quick-add-task">
                <h2 className="header">Quick Add Task</h2>
                <span
                  className="add-task__cancel-x"
                  data-testid="add-task-quick-cancel"
                  aria-label="Cancel adding task"
                  onClick={() => {
                    setShowMain(false);
                    setShowProjectOverlay(false);
                    setShowQuickAddTask(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setShowMain(false);
                      setShowProjectOverlay(false);
                      setShowQuickAddTask(false);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                >
                  X
                </span>
              </div>
            </>
          )}
          <ProjectOverlay
            setProject={setProject}
            showProjectOverlay={showProjectOverlay}
            setShowProjectOverlay={setShowProjectOverlay}
          />
          <TaskDate
            setTaskDate={setTaskDate}
            showTaskDate={showTaskDate}
            setShowTaskDate={setShowTaskDate}
          />
          <input
            className="add-task__content"
            aria-label="Enter your task"
            data-testid="add-task-content"
            type="text"
            value={task}
            onChange={(e) => {
              setTask(e.target.value);
              // Clear error when user starts typing
              if (error) setError('');
            }}
            disabled={isLoading}
            maxLength={MAX_TASK_LENGTH}
          />
          {error && (
            <div 
              className="add-task__error" 
              data-testid="add-task-error"
              role="alert"
            >
              {error}
            </div>
          )}
          <button
            type="button"
            className="add-task__submit"
            data-testid="add-task"
            onClick={addTask}
            disabled={isLoading}
          >
            {isLoading ? 'Adding...' : 'Add Task'}
          </button>
          {!showQuickAddTask && (
            <span
              className="add-task__cancel"
              data-testid="add-task-main-cancel"
              onClick={() => {
                setShowMain(false);
                setShowProjectOverlay(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setShowMain(false);
                  setShowProjectOverlay(false);
                }
              }}
              aria-label="Cancel adding a task"
              tabIndex={0}
              role="button"
            >
              Cancel
            </span>
          )}
          <span
            className="add-task__project"
            data-testid="show-project-overlay"
            onClick={() => setShowProjectOverlay(!showProjectOverlay)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setShowProjectOverlay(!showProjectOverlay);
            }}
            tabIndex={0}
            role="button"
          >
            <FaRegListAlt />
          </span>
          <span
            className="add-task__date"
            data-testid="show-task-date-overlay"
            onClick={() => setShowTaskDate(!showTaskDate)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setShowTaskDate(!showTaskDate);
            }}
            tabIndex={0}
            role="button"
          >
            <FaRegCalendarAlt />
          </span>
        </div>
      )}
    </div>
  );
};

AddTask.propTypes = {
  showAddTaskMain: PropTypes.bool,
  shouldShowMain: PropTypes.bool,
  showQuickAddTask: PropTypes.bool,
  setShowQuickAddTask: PropTypes.func,
};
