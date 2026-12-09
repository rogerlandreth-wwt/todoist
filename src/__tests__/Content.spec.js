import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { Content } from '../components/layout/Content';

beforeEach(cleanup);

jest.mock('../context', () => ({
  useSelectedProjectValue: jest.fn(() => ({ 
    selectedProject: 'INBOX',
    setSelectedProject: jest.fn(),
  })),
  useProjectsValue: jest.fn(() => ({ 
    projects: [],
    setProjects: jest.fn(),
  })),
}));

jest.mock('../hooks', () => ({
  useTasks: jest.fn(() => ({ tasks: [] })),
}));

describe('<Content />', () => {
  describe('Success', () => {
    it('renders the content component', () => {
      const { container } = render(<Content />);
      expect(container.querySelector('.content')).toBeTruthy();
    });

    it('renders the sidebar within the content component', () => {
      const { queryByTestId } = render(<Content />);
      expect(queryByTestId('sidebar')).toBeTruthy();
    });

    it('renders the tasks within the content component', () => {
      const { queryByTestId } = render(<Content />);
      expect(queryByTestId('tasks')).toBeTruthy();
    });
  });
});
