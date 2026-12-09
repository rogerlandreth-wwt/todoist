import React from 'react';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { TaskDate } from '../components/TaskDate';

beforeEach(cleanup);

describe('<TaskDate />', () => {
  describe('Success', () => {
    it('renders the task date component when showTaskDate is true', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      expect(queryByTestId('task-date-overlay')).toBeTruthy();
      expect(queryByTestId('task-date-today')).toBeTruthy();
      expect(queryByTestId('task-date-tomorrow')).toBeTruthy();
      expect(queryByTestId('task-date-next-week')).toBeTruthy();
    });

    it('does not render the task date component when showTaskDate is false', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate={false}
          setShowTaskDate={setShowTaskDate}
        />
      );

      expect(queryByTestId('task-date-overlay')).toBeFalsy();
    });

    it('sets task date to today when today option is clicked', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.click(queryByTestId('task-date-today'));
      expect(setShowTaskDate).toHaveBeenCalledWith(false);
      expect(setTaskDate).toHaveBeenCalled();
    });

    it('sets task date to today when today option is activated with Enter key', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.keyDown(queryByTestId('task-date-today'), {
        key: 'Enter',
        code: 13,
      });
      expect(setShowTaskDate).toHaveBeenCalledWith(false);
      expect(setTaskDate).toHaveBeenCalled();
    });

    it('does not set task date to today when today option is activated with non-Enter key', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.keyDown(queryByTestId('task-date-today'), {
        key: 'a',
        code: 65,
      });
      expect(setShowTaskDate).not.toHaveBeenCalled();
      expect(setTaskDate).not.toHaveBeenCalled();
    });

    it('sets task date to tomorrow when tomorrow option is clicked', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.click(queryByTestId('task-date-tomorrow'));
      expect(setShowTaskDate).toHaveBeenCalledWith(false);
      expect(setTaskDate).toHaveBeenCalled();
    });

    it('sets task date to tomorrow when tomorrow option is activated with Enter key', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.keyDown(queryByTestId('task-date-tomorrow'), {
        key: 'Enter',
        code: 13,
      });
      expect(setShowTaskDate).toHaveBeenCalledWith(false);
      expect(setTaskDate).toHaveBeenCalled();
    });

    it('does not set task date to tomorrow when tomorrow option is activated with non-Enter key', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.keyDown(queryByTestId('task-date-tomorrow'), {
        key: 'a',
        code: 65,
      });
      expect(setShowTaskDate).not.toHaveBeenCalled();
      expect(setTaskDate).not.toHaveBeenCalled();
    });

    it('sets task date to next week when next week option is clicked', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.click(queryByTestId('task-date-next-week'));
      expect(setShowTaskDate).toHaveBeenCalledWith(false);
      expect(setTaskDate).toHaveBeenCalled();
    });

    it('sets task date to next week when next week option is activated with Enter key', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.keyDown(queryByTestId('task-date-next-week'), {
        key: 'Enter',
        code: 13,
      });
      expect(setShowTaskDate).toHaveBeenCalledWith(false);
      expect(setTaskDate).toHaveBeenCalled();
    });

    it('does not set task date to next week when next week option is activated with non-Enter key', () => {
      const setTaskDate = jest.fn();
      const setShowTaskDate = jest.fn();

      const { queryByTestId } = render(
        <TaskDate
          setTaskDate={setTaskDate}
          showTaskDate
          setShowTaskDate={setShowTaskDate}
        />
      );

      fireEvent.keyDown(queryByTestId('task-date-next-week'), {
        key: 'a',
        code: 65,
      });
      expect(setShowTaskDate).not.toHaveBeenCalled();
      expect(setTaskDate).not.toHaveBeenCalled();
    });
  });
});
