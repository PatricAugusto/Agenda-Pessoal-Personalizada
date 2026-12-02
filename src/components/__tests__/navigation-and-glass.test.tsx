import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { BottomNavigation } from '../BottomNavigation';
import { GlassCanvas, GlassSurface } from '../GlassSurface';

describe('BottomNavigation', () => {
  it('shows the four tabs and navigates to their routes', async () => {
    await render(<BottomNavigation activeTab="todo" />);

    const tabs = screen.getAllByRole('button');
    expect(tabs.map((tab) => tab.props.accessibilityLabel)).toEqual([
      'Calendário',
      'Pomodoro',
      'Tarefas',
      'Insights',
    ]);
    expect(screen.getByText('Calendário')).toBeTruthy();
    expect(screen.getByText('Pomodoro')).toBeTruthy();
    expect(screen.getByText('Tarefas')).toBeTruthy();
    expect(screen.getByText('Insights')).toBeTruthy();
    expect(tabs[0].props.accessibilityState.selected).toBe(false);
    expect(tabs[2].props.accessibilityState.selected).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Tarefas' }));
    expect(router.navigate).toHaveBeenCalledWith('/');

    await fireEvent.press(screen.getByRole('button', { name: 'Calendário' }));
    expect(router.navigate).toHaveBeenCalledWith('/calendar');

    await fireEvent.press(screen.getByRole('button', { name: 'Insights' }));
    expect(router.navigate).toHaveBeenCalledWith('/insights');
  });
});

describe('Glass components', () => {
  it('renders canvas content and children inside a glass surface', async () => {
    await render(
      <GlassCanvas>
        <GlassSurface intensity={48}>
          <Text>Conteúdo de vidro</Text>
        </GlassSurface>
      </GlassCanvas>,
    );

    expect(screen.getByText('Conteúdo de vidro')).toBeTruthy();
  });
});
