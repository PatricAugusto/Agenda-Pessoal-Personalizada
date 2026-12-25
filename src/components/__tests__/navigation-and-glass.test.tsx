import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { formatDateKey } from '../../lib/appointments';
import { useAppointments } from '../../providers/AppointmentsProvider';
import { PagerContext } from '../../providers/PagerProvider';
import { makeAppointment } from '../../test/fixtures';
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
  it('shows the next appointment of the day and opens the calendar', async () => {
    jest.mocked(useAppointments).mockReturnValue({
      appointments: [
        makeAppointment({
          date: formatDateKey(new Date()),
          time: '23:58',
          endTime: '23:59',
        }),
      ],
      isLoading: false,
    } as unknown as ReturnType<typeof useAppointments>);
    const goToPage = jest.fn();
    await render(
      <PagerContext.Provider value={{ goToPage }}>
        <WelcomeScreen />
      </PagerContext.Provider>,
    );

    expect(screen.getByText('Um dia de cada vez.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Revisão de planejamento'));
    expect(goToPage).toHaveBeenCalledWith('calendar');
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
