import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { PagerContext } from '../../providers/PagerProvider';
import { WelcomeScreen } from '../WelcomeScreen';
import { PagerIndicator } from '../PagerIndicator';
import { GlassCanvas, GlassSurface } from '../GlassSurface';

describe('PagerIndicator', () => {
  it('shows the current page name and selects the other pages', async () => {
    const onSelectPage = jest.fn();
    await render(
      <PagerIndicator activePage="home" onSelectPage={onSelectPage} />,
    );

    const dots = screen.getAllByRole('button');
    expect(dots.map((dot) => dot.props.accessibilityLabel)).toEqual([
      'Início',
      'Calendário',
      'Pomodoro',
      'Tarefas',
      'Insights',
    ]);
    expect(dots[0].props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('Início')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Tarefas' }));
    expect(onSelectPage).toHaveBeenCalledWith('todo');
  });
});

describe('WelcomeScreen', () => {
  it('presents the animated entry screen and shortcuts', async () => {
    const goToPage = jest.fn();
    await render(
      <PagerContext.Provider value={{ goToPage }}>
        <WelcomeScreen />
      </PagerContext.Provider>,
    );

    expect(screen.getByText('SEU ESPAÇO, SEU RITMO')).toBeTruthy();
    expect(screen.getByText('Com intenção.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Abrir calendário' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Ver minhas tarefas' }),
    ).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Abrir calendário' }));
    expect(goToPage).toHaveBeenCalledWith('calendar');

    await fireEvent.press(
      screen.getByRole('button', { name: 'Ver minhas tarefas' }),
    );
    expect(goToPage).toHaveBeenCalledWith('todo');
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
