import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const mono = {
  color: colors.textMuted,
  fontFamily: fonts.mono,
  fontSize: 11,
};
const heading = {
  color: colors.text,
  fontFamily: fonts.monoBold,
  fontSize: 12,
  textTransform: 'uppercase' as const,
};

export const styles = StyleSheet.create({
  reviewSectionTitle: {
    ...heading,
    marginTop: 28,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
  },
  reviewList: {},
  reviewRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  reviewInfo: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  reviewTitle: {
    ...mono,
    color: colors.text,
    fontSize: 13,
  },
  reviewMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 6,
  },
  reviewMetaText: {
    ...mono,
    marginLeft: 5,
    fontSize: 10,
  },
  meetingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  meetingBadgeText: {
    ...mono,
    marginLeft: 4,
    fontSize: 9,
  },
  reviewDate: {
    ...mono,
    marginLeft: 8,
    fontSize: 10,
  },
  reviewOutcomeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  reviewOutcomeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  completedOutcomeBadge: {
    borderColor: colors.accent,
    backgroundColor: colors.accentWash,
  },
  partialOutcomeBadge: {
    borderColor: colors.accent,
  },
  undoneOutcomeBadge: {
    borderColor: colors.error,
  },
  reviewOutcomeText: {
    color: colors.accent,
    fontFamily: fonts.monoBold,
    fontSize: 9,
  },
  reviewExecutedText: {
    ...mono,
    marginLeft: 7,
    fontSize: 10,
  },
  reviewAction: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  reviewActionText: {
    ...heading,
    color: colors.accent,
    fontSize: 11,
  },
  reviewDivider: {
    height: 1,
    backgroundColor: colors.line,
  },
  emptyReviewCard: {
    alignItems: 'center',
    marginTop: 12,
    padding: 20,
  },
  emptyReviewTitle: {
    ...heading,
    marginTop: 8,
  },
  metricHint: {
    ...mono,
    marginTop: 8,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: colors.backdrop,
  },
  reviewModal: {
    width: '100%',
    maxWidth: 410,
  },
  modalBody: {
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalHeadingCopy: {
    flex: 1,
  },
  sectionEyebrow: {
    ...mono,
    color: colors.accent,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 40,
    textTransform: 'uppercase',
  },
  closeModalButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  modalAppointmentTitle: {
    ...heading,
    marginTop: 12,
    fontSize: 14,
    textTransform: 'none',
  },
  modalAppointmentMeta: {
    ...mono,
    marginTop: 5,
  },
  outcomeOptions: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 18,
  },
  outcomeButton: {
    flex: 1,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
  },
  completedOutcome: {
    borderColor: colors.accent,
  },
  selectedOutcome: {
    borderColor: colors.accent,
    backgroundColor: colors.accentWash,
  },
  completedOutcomeText: {
    ...heading,
    color: colors.accent,
    fontSize: 10,
  },
  outcomeText: {
    ...heading,
    fontSize: 10,
  },
  undoneOutcomeText: {
    ...heading,
    color: colors.error,
    fontSize: 10,
  },
  partialInputGroup: {
    marginTop: 16,
  },
  settingLabel: {
    ...mono,
    marginBottom: 7,
    textTransform: 'uppercase',
  },
  settingInput: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.background,
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 16,
  },
  saveSettingsButton: {
    marginTop: 12,
  },
  formError: {
    ...mono,
    marginTop: 10,
    color: colors.error,
  },
  pressed: {
    opacity: 0.6,
  },
});
