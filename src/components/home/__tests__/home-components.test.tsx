import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  AppointmentReviewList,
} from '../AppointmentReviewList';
import { AppointmentOutcomeModal } from '../AppointmentOutcomeModal';
import { makeAppointment } from '../../../test/fixtures';

describe('AppointmentReviewList', () => {
  it('renders an appointment and passes it to the review callback', async () => {
    const appointment = makeAppointment({ isMeeting: true });
    const onReview = jest.fn();
    await render(
      <AppointmentReviewList
        appointments={[appointment]}
        onReview={onReview}
      />,
    );

    expect(screen.getByText('Revisão de planejamento')).toBeTruthy();
    expect(screen.getByText('REUNIÃO')).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Registrar execução de Revisão de planejamento',
      }),
    );
    expect(onReview).toHaveBeenCalledWith(appointment);
  });

  it('shows an empty state when there is nothing to review', async () => {
    await render(<AppointmentReviewList appointments={[]} onReview={jest.fn()} />);
    expect(screen.getByText('Tudo em dia')).toBeTruthy();
  });
});

describe('AppointmentOutcomeModal', () => {
  it('offers partial execution input and returns the selected outcome', async () => {
    const appointment = makeAppointment();
    const onSave = jest.fn();
    const onPartialMinutesChange = jest.fn();
    await render(
      <AppointmentOutcomeModal
        appointment={appointment}
        selectedOutcome="partial"
        partialMinutesInput="25"
        error={null}
        isSaving={false}
        onClose={jest.fn()}
        onSelectPartial={jest.fn()}
        onPartialMinutesChange={onPartialMinutesChange}
        onSave={onSave}
      />,
    );

    await fireEvent.changeText(
      screen.getByLabelText('Minutos executados'),
      '30',
    );
    await fireEvent.press(screen.getByText('Salvar execução parcial'));

    expect(screen.getByText('Como foi?')).toBeTruthy();
    expect(onPartialMinutesChange).toHaveBeenCalledWith('30');
    expect(onSave).toHaveBeenCalledWith('partial');
  });
});
