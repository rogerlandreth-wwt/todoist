/* eslint-disable no-nested-ternary */
import { useState, useEffect } from 'react';
import moment from 'moment';
import { firebase } from '../firebase';
import { collatedTasksExist } from '../helpers';

export const useTasks = selectedProject => {
  const [tasks, setTasks] = useState([]);
  const [archivedTasks, setArchivedTasks] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    
    let unsubscribe = firebase
      .firestore()
      .collection('tasks')
      .where('userId', '==', 'jlIFXIwyAL3tzHMtzRbw');

    unsubscribe =
      selectedProject && !collatedTasksExist(selectedProject)
        ? (unsubscribe = unsubscribe.where('projectId', '==', selectedProject))
        : selectedProject === 'TODAY'
        ? (unsubscribe = unsubscribe.where(
            'date',
            '==',
            moment().format('DD/MM/YYYY')
          ))
        : selectedProject === 'INBOX' || selectedProject === 0
        ? (unsubscribe = unsubscribe.where('date', '==', ''))
        : unsubscribe;

    unsubscribe = unsubscribe.onSnapshot(
      snapshot => {
        const newTasks = snapshot.docs.map(task => ({
          id: task.id,
          ...task.data(),
        }));

        setTasks(
          selectedProject === 'NEXT_7'
            ? newTasks.filter(
                task =>
                  moment(task.date, 'DD-MM-YYYY').diff(moment(), 'days') <= 7 &&
                  task.archived !== true
              )
            : newTasks.filter(task => task.archived !== true)
        );
        setArchivedTasks(newTasks.filter(task => task.archived !== false));
        setError('');
      },
      err => {
        if (err.code === 'permission-denied') {
          setError('Permission denied. Please check your access rights.');
        } else if (err.code === 'unavailable') {
          setError('Network error. Please check your connection.');
        } else {
          setError('Failed to load tasks. Please refresh the page.');
        }
        console.error('Error loading tasks:', err);
      }
    );

    return () => unsubscribe();
  }, [selectedProject]);

  return { tasks, archivedTasks, error };
};

export const useProjects = () => {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    
    firebase
      .firestore()
      .collection('projects')
      .where('userId', '==', 'jlIFXIwyAL3tzHMtzRbw')
      .orderBy('projectId')
      .get()
      .then(snapshot => {
        const allProjects = snapshot.docs.map(project => ({
          ...project.data(),
          docId: project.id,
        }));

        if (JSON.stringify(allProjects) !== JSON.stringify(projects)) {
          setProjects(allProjects);
        }
        setError('');
      })
      .catch(err => {
        if (err.code === 'permission-denied') {
          setError('Permission denied. Please check your access rights.');
        } else if (err.code === 'unavailable') {
          setError('Network error. Please check your connection.');
        } else {
          setError('Failed to load projects. Please refresh the page.');
        }
        console.error('Error loading projects:', err);
      });
  }, [projects]);

  return { projects, setProjects, error };
};

export const useSearch = searchQuery => {
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!searchQuery || searchQuery.trim() === '') {
      setSearchResults([]);
      setError('');
      return;
    }

    // Validate search query
    if (searchQuery.length > 200) {
      setError('Search query is too long (max 200 characters)');
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    setError('');

    firebase
      .firestore()
      .collection('tasks')
      .where('userId', '==', 'jlIFXIwyAL3tzHMtzRbw')
      .where('archived', '==', false)
      .get()
      .then(snapshot => {
        const allTasks = snapshot.docs.map(task => ({
          id: task.id,
          ...task.data(),
        }));

        // Filter tasks by substring match (case-insensitive)
        const query = searchQuery.toLowerCase().trim();
        const results = allTasks.filter(task =>
          task.task && task.task.toLowerCase().includes(query)
        );

        setSearchResults(results);
        setIsLoading(false);
      })
      .catch((err) => {
        setIsLoading(false);
        if (err.code === 'permission-denied') {
          setError('Permission denied. Please check your access rights.');
        } else if (err.code === 'unavailable') {
          setError('Network error. Please check your connection.');
        } else if (err.code === 'resource-exhausted') {
          setError('Too many requests. Please try again later.');
        } else {
          setError('Failed to search tasks. Please try again.');
        }
        console.error('Error searching tasks:', err);
        setSearchResults([]);
      });
  }, [searchQuery]);

  return { searchResults, isLoading, error };
};
