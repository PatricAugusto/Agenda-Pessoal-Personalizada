import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Text } from 'react-native';
import EntryRoute from '../../app/index';
import { BottomNavigation } from '../BottomNavigation';
import { GlassCanvas, GlassSurface } from '../GlassSurface';

describe('BottomNavigation', () => {
  it('shows the five tabs and navigates to their routes', async () => {
    await render(<BottomNavigation activeTab="home" />);

    const tabs = screen.getAllByRole('button');
    expect(tabs.map((tab) => tab.props.accessibilityLabel)).toEqual([
      'Início',
      'Calendário',
      'Pomodoro',
      'Tarefas',
      'Insights',
    ]);
    expect(tabs[0].props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('Calendário')).toBeTruthy();
    expect(screen.getByText('Pomodoro')).toBeTruthy();
    expect(screen.getByText('Tarefas')).toBeTruthy();
    expect(screen.getByText('Insights')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Início' }));
    expect(router.navigate).toHaveBeenCalledWith('/');

    await fireEvent.press(screen.getByRole('button', { name: 'Calendário' }));
    expect(router.navigate).toHaveBeenCalledWith('/calendar');

    await fireEvent.press(screen.getByRole('button', { name: 'Tarefas' }));
    expect(router.navigate).toHaveBeenCalledWith('/todo');

    await fireEvent.press(screen.getByRole('button', { name: 'Insights' }));
    expect(router.navigate).toHaveBeenCalledWith('/insights');
  });
});

describe('WelcomeScreen', () => {
  it('presents the animated entry screen and shortcuts', async () => {
    await render(<EntryRoute />);

    expect(screen.getByText('SEU ESPAÇO, SEU RITMO')).toBeTruthy();
    expect(screen.getByText('Com intenção.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Abrir calendário' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Ver minhas tarefas' }),
    ).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Abrir calendário' }));
    expect(router.navigate).toHaveBeenCalledWith('/calendar');

    await fireEvent.press(
      screen.getByRole('button', { name: 'Ver minhas tarefas' }),
    );
    expect(router.navigate).toHaveBeenCalledWith('/todo');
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
