import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { firebase } from '../firebase';

export const Checkbox = ({ id, taskDesc }) => {
  const [error, setError] = useState('');
  const [isArchiving, setIsArchiving] = useState(false);

  const archiveTask = () => {
    if (!id) {
      setError('Invalid task ID');
      return;
    }

    if (isArchiving) {
      return; // Prevent double-clicks
    }

    setIsArchiving(true);
    setError('');

    firebase
      .firestore()
      .collection('tasks')
      .doc(id)
      .update({
        archived: true,
      })
      .then(() => {
        setIsArchiving(false);
      })
      .catch((err) => {
        setIsArchiving(false);
        if (err.code === 'not-found') {
          setError('Task not found');
        } else if (err.code === 'permission-denied') {
          setError('Permission denied');
        } else if (err.code === 'unavailable') {
          setError('Network error. Please try again.');
        } else {
          setError('Failed to archive task');
        }
        console.error('Error archiving task:', err);
        
        // Clear error after 3 seconds
        setTimeout(() => setError(''), 3000);
      });
  };

  return (
    <>
      <div
        className="checkbox-holder"
        data-testid="checkbox-action"
        onClick={() => archiveTask()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') archiveTask();
        }}
        aria-label={`Mark ${taskDesc} as done?`}
        role="button"
        tabIndex={0}
        style={{ opacity: isArchiving ? 0.5 : 1 }}
      >
        <span className="checkbox" />
      </div>
      {error && (
        <div className="checkbox-error" data-testid="checkbox-error">
          {error}
        </div>
      )}
    </>
  );
};

Checkbox.propTypes = {
  id: PropTypes.string.isRequired,
  taskDesc: PropTypes.string.isRequired,
};
