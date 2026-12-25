import { fireEvent, render, screen } from '@testing-library/react-native';
import { PagerScreen } from '../PagerScreen';

jest.mock('../WelcomeScreen', () => ({ WelcomeScreen: () => null }));
jest.mock('../CalendarScreen', () => ({ CalendarScreen: () => null }));
jest.mock('../PomodoroScreen', () => ({ PomodoroScreen: () => null }));
jest.mock('../TodoScreen', () => ({ TodoScreen: () => null }));
jest.mock('../InsightsScreen', () => ({ InsightsScreen: () => null }));

function isSelected(name: string) {
  return screen.getByRole('button', { name }).props.accessibilityState.selected;
}

describe('PagerScreen', () => {
  it('follows both the horizontal swipe and the indicator dots', async () => {
    await render(<PagerScreen />);
    expect(isSelected('Início')).toBe(true);

    const pager = screen.root!.queryAll(
      (node) => node.props.pagingEnabled === true,
    )[0];
    await fireEvent(pager, 'layout', {
      nativeEvent: { layout: { width: 400, height: 800 } },
    });
    await fireEvent.scroll(pager, {
      nativeEvent: { contentOffset: { x: 800, y: 0 } },
    });
    expect(isSelected('Pomodoro')).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Insights' }));
    expect(isSelected('Insights')).toBe(true);
  });
});
