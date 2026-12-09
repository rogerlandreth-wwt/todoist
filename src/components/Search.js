import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { FaTimes } from 'react-icons/fa';
import { useSearch } from '../hooks';
import { useProjectsValue } from '../context';
import { getTitle } from '../helpers';

export const Search = ({ onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { searchResults, isLoading } = useSearch(searchQuery);
  const { projects } = useProjectsValue();

  const getProjectName = projectId => {
    const project = projects.find(p => p.projectId === projectId);
    return project ? project.name : 'Unknown Project';
  };

  return (
    <div className="search-overlay" data-testid="search-overlay">
      <div className="search-container" data-testid="search-container">
        <div className="search-header">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            autoFocus
            data-testid="search-input"
            className="search-input"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            data-testid="search-close-button"
            className="search-close-button"
          >
            <FaTimes />
          </button>
        </div>

        <div className="search-results" data-testid="search-results">
          {isLoading && (
            <div className="search-loading" data-testid="search-loading">
              Loading...
            </div>
          )}

          {!isLoading && searchQuery && searchResults.length === 0 && (
            <div className="search-no-results" data-testid="search-no-results">
              No tasks found matching "{searchQuery}"
            </div>
          )}

          {!isLoading && searchResults.length > 0 && (
            <ul className="search-results-list" data-testid="search-results-list">
              {searchResults.map(task => (
                <li key={task.id} className="search-result-item">
                  <div className="search-result-task">{task.task}</div>
                  <div className="search-result-project">
                    {getProjectName(task.projectId)}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!isLoading && !searchQuery && (
            <div className="search-empty" data-testid="search-empty">
              Start typing to search tasks...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

Search.propTypes = {
  onClose: PropTypes.func.isRequired,
};
