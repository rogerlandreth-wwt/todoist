import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { firebase } from '../firebase';
import { generatePushId } from '../helpers';
import { useProjectsValue } from '../context';

export const AddProject = ({ shouldShow = false }) => {
  const [show, setShow] = useState(shouldShow);
  const [projectName, setProjectName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const projectId = generatePushId();
  const { projects, setProjects } = useProjectsValue();

  const validateProjectName = (name) => {
    if (!name || name.trim() === '') {
      return 'Project name cannot be empty';
    }
    if (name.trim().length < 2) {
      return 'Project name must be at least 2 characters';
    }
    if (name.length > 100) {
      return 'Project name cannot exceed 100 characters';
    }
    
    // Check for duplicate project names (case-insensitive)
    const normalizedName = name.trim().toLowerCase();
    const isDuplicate = projects.some(
      (project) => project.name.toLowerCase() === normalizedName
    );
    if (isDuplicate) {
      return 'A project with this name already exists';
    }
    
    return null;
  };

  const addProject = () => {
    const trimmedName = projectName.trim();
    
    // Clear previous errors
    setError('');
    
    // Validate project name
    const validationError = validateProjectName(projectName);
    if (validationError) {
      setError(validationError);
      return Promise.resolve(false);
    }

    setIsSubmitting(true);

    return firebase
      .firestore()
      .collection('projects')
      .add({
        projectId,
        name: trimmedName,
        userId: 'jlIFXIwyAL3tzHMtzRbw',
      })
      .then(() => {
        setProjects([...projects]);
        setProjectName('');
        setShow(false);
        setError('');
        setIsSubmitting(false);
        return true;
      })
      .catch((err) => {
        setIsSubmitting(false);
        if (err.code === 'permission-denied') {
          setError('Permission denied. Please check your access rights.');
        } else if (err.code === 'unavailable') {
          setError('Network error. Please check your connection and try again.');
        } else {
          setError('Failed to add project. Please try again.');
        }
        console.error('Error adding project:', err);
        return false;
      });
  };

  return (
    <div className="add-project" data-testid="add-project">
      {show && (
        <div className="add-project__input" data-testid="add-project-inner">
          <input
            value={projectName}
            onChange={(e) => {
              setProjectName(e.target.value);
              if (error) setError(''); // Clear error on input change
            }}
            className="add-project__name"
            data-testid="project-name"
            type="text"
            placeholder="Name your project"
            maxLength={100}
          />
          {error && (
            <div className="add-project__error" data-testid="add-project-error">
              {error}
            </div>
          )}
          <button
            className="add-project__submit"
            type="button"
            onClick={() => addProject()}
            data-testid="add-project-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Adding...' : 'Add Project'}
          </button>
          <span
            aria-label="Cancel adding project"
            data-testid="hide-project-overlay"
            className="add-project__cancel"
            onClick={() => {
              setShow(false);
              setError('');
              setProjectName('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setShow(false);
                setError('');
                setProjectName('');
              }
            }}
            role="button"
            tabIndex={0}
          >
            Cancel
          </span>
        </div>
      )}
      <span className="add-project__plus">+</span>
      <span
        aria-label="Add Project"
        data-testid="add-project-action"
        className="add-project__text"
        onClick={() => setShow(!show)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setShow(!show);
        }}
        role="button"
        tabIndex={0}
      >
        Add Project
      </span>
    </div>
  );
};

AddProject.propTypes = {
  shouldShow: PropTypes.bool,
};
