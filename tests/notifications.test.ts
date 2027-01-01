import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  buildNotificationStorageKey,
  buildSmartNotifications,
  countUnreadNotifications,
  isValidTimeHHMM,
  isWithinQuietHours,
  mergeNotifications,
  sanitizeNotificationPreferences,
  shouldFireDailyReminder,
  type AppNotification,
} from '../src/lib/notifications';
import { createDefaultState } from '../src/lib/storage';

test('Quiet hours correctly handle overnight windows (21:00 -> 08:00) and daytime windows', () => {
  const prefs = { ...DEFAULT_NOTIFICATION_PREFERENCES, quietHoursEnabled: true, quietHoursStart: '21:00', quietHoursEnd: '08:00' };

  assert.equal(isWithinQuietHours(new Date(2027, 0, 1, 21, 0), prefs), true);
  assert.equal(isWithinQuietHours(new Date(2027, 0, 1, 23, 45), prefs), true);
  assert.equal(isWithinQuietHours(new Date(2027, 0, 2, 7, 59), prefs), true);
  assert.equal(isWithinQuietHours(new Date(2027, 0, 2, 8, 0), prefs), false);
  assert.equal(isWithinQuietHours(new Date(2027, 0, 2, 15, 30), prefs), false);

  const disabled = { ...prefs, quietHoursEnabled: false };
  assert.equal(isWithinQuietHours(new Date(2027, 0, 1, 23, 0), disabled), false);

  const daytime = { ...prefs, quietHoursStart: '12:00', quietHoursEnd: '14:00' };
  assert.equal(isWithinQuietHours(new Date(2027, 0, 1, 13, 0), daytime), true);
  assert.equal(isWithinQuietHours(new Date(2027, 0, 1, 15, 0), daytime), false);
});

test('Daily reminder obeys time, quiet hours, goal completion, and once-per-day cap', () => {
  const prefs = { ...DEFAULT_NOTIFICATION_PREFERENCES, dailyReminderTime: '18:00', quietHoursStart: '21:00', quietHoursEnd: '08:00' };

  // Before reminder time -> false
  assert.equal(shouldFireDailyReminder(new Date(2027, 0, 1, 17, 59), prefs, 0, 30, null), false);
  // At reminder time, goal not yet reached -> true
  assert.equal(shouldFireDailyReminder(new Date(2027, 0, 1, 18, 0), prefs, 10, 30, null), true);
  // Already fired today -> false
  assert.equal(shouldFireDailyReminder(new Date(2027, 0, 1, 18, 30), prefs, 10, 30, '2027-01-01'), false);
  // Daily goal already reached -> false
  assert.equal(shouldFireDailyReminder(new Date(2027, 0, 1, 18, 30), prefs, 30, 30, null), false);
  // Inside quiet hours -> false
  assert.equal(shouldFireDailyReminder(new Date(2027, 0, 1, 21, 30), prefs, 0, 30, null), false);
});

test('Smart notifications derive only from real learner state and deduplicate cleanly', () => {
  const state = createDefaultState('tr');
  state.currentStreak = 4;
  state.todayXp = 0;
  state.reviewSchedule = {
    'word-cat': {
      vocabId: 'word-cat',
      intervalDays: 1,
      easeFactor: 2.5,
      exposures: 2,
      correctCount: 2,
      incorrectCount: 0,
      avgResponseMs: 1200,
      retentionScore: 85,
      lastReviewedAt: '2026-12-30T10:00:00.000Z',
      nextReviewAt: '2026-12-31T10:00:00.000Z',
    },
  };

  const daytime = new Date(2027, 0, 1, 15, 0);
  const generated = buildSmartNotifications(state, DEFAULT_NOTIFICATION_PREFERENCES, daytime);
  assert.ok(generated.some((n) => n.category === 'streak'));
  assert.ok(generated.some((n) => n.category === 'review'));

  // Merging again preserves read state and avoids duplicates
  const readExisting: AppNotification[] = generated.map((n) => ({ ...n, isRead: true }));
  const merged = mergeNotifications(readExisting, generated);
  assert.equal(merged.length, readExisting.length);
  assert.equal(countUnreadNotifications(merged), 0);
});

test('Preference sanitizer rejects invalid HH:MM strings and profile keys isolate siblings', () => {
  assert.equal(isValidTimeHHMM('08:30'), true);
  assert.equal(isValidTimeHHMM('25:99'), false);
  assert.equal(isValidTimeHHMM('bad'), false);

  const sanitized = sanitizeNotificationPreferences({
    dailyReminderTime: '99:00',
    quietHoursStart: 'not-a-time',
    quietHoursEnd: '07:30',
  });
  assert.equal(sanitized.dailyReminderTime, DEFAULT_NOTIFICATION_PREFERENCES.dailyReminderTime);
  assert.equal(sanitized.quietHoursStart, DEFAULT_NOTIFICATION_PREFERENCES.quietHoursStart);
  assert.equal(sanitized.quietHoursEnd, '07:30');

  assert.notEqual(
    buildNotificationStorageKey('child-1'),
    buildNotificationStorageKey('child-2')
  );
  assert.equal(buildNotificationStorageKey('../bad!key'), 'ogrengo_notifications_v1:badkey');
});
