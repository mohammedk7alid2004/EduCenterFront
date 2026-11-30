import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardNotificationsBell } from './dashboard-notifications-bell';

let mockUnreadCount = 0;

vi.mock('react-i18next', async () => ({
  ...(await vi.importActual<typeof import('react-i18next')>('react-i18next')),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

vi.mock('@/shared/hooks', () => ({
  useAuthStore: (selector: (s: { accessToken: string }) => string) =>
    selector({ accessToken: 'token' }),
  useOnline: () => true,
  usePermission: () => () => true,
}));

vi.mock('../queries', () => ({
  useDashboardNotificationsRealtime: () => 'connected',
  useDashboardNotifications: () => ({
    data: { items: [], unreadCount: mockUnreadCount },
    isPending: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock('../commands', () => ({
  useMarkDashboardNotificationRead: () => ({ mutate: vi.fn(), isPending: false }),
  useMarkAllDashboardNotificationsRead: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('DashboardNotificationsBell', () => {
  beforeEach(() => {
    mockUnreadCount = 0;
  });

  it('hides unread badge when count is 0 and caps badge at 99+', () => {
    const { rerender } = render(
      <MemoryRouter>
        <DashboardNotificationsBell />
      </MemoryRouter>,
    );

    expect(screen.queryByLabelText('dashboardNotifications.unreadBadge')).toBeNull();

    mockUnreadCount = 12;
    rerender(
      <MemoryRouter>
        <DashboardNotificationsBell />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('dashboardNotifications.unreadBadge').textContent).toBe('12');

    mockUnreadCount = 150;
    rerender(
      <MemoryRouter>
        <DashboardNotificationsBell />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('dashboardNotifications.unreadBadge').textContent).toBe('99+');
  });
});
