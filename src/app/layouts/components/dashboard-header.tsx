import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/shared/constants';
import { SYSTEM_TABS, SYSTEM_TAB_PARAM, useCenterBrand } from '@/features/system-management';
import { useLogout } from '@/features/auth';
import { useProfile, ProfileAvatar } from '@/features/profile';
import { DashboardNotificationsBell } from '@/features/dashboard-notifications';
import { usePermission, useAuthStore } from '@/shared/hooks';
import { setLanguage } from '@/app/config';
import { useDesktopMode } from '@/shared/hooks';
import { Icon } from '@/shared/components';
export function DashboardHeader({ onMenuClick }: { onMenuClick: () => void }): JSX.Element {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const logout = useLogout();
  const profile = useProfile();
  const brand = useCenterBrand();
  const brandLogo = brand.data?.navbarLogoUrl || '/logo-3m2a.svg';
  const user = useAuthStore((state) => state.user);
  const [profileOpen, setProfileOpen] = useState(false);
  const { isDesktopMode, toggleDesktopMode } = useDesktopMode();
  const arabic = i18n.language.startsWith('ar');
  const can = usePermission();
  const allowedTabs = SYSTEM_TABS.filter((tab) => can(tab.read));
  const isSystem =
    location.pathname.startsWith(ROUTES.roles) || location.pathname.startsWith(ROUTES.employees);
  const settingsTab = location.pathname.startsWith(ROUTES.systemManagement)
    ? (allowedTabs.find(
        (tab) => tab.key === new URLSearchParams(location.search).get(SYSTEM_TAB_PARAM),
      ) ?? allowedTabs[0])
    : undefined;
  const section = location.pathname.startsWith(ROUTES.invoices)
    ? 'invoices'
    : location.pathname.startsWith(ROUTES.students)
      ? 'students'
      : location.pathname.startsWith(ROUTES.contactUs)
        ? 'contactUs'
        : location.pathname.startsWith(ROUTES.appointments)
          ? 'appointments'
          : location.pathname.startsWith(ROUTES.classrooms)
            ? 'classrooms'
            : location.pathname.startsWith(ROUTES.profile)
              ? 'profile'
              : location.pathname.startsWith(ROUTES.roles)
                ? 'roles'
                : location.pathname.startsWith(ROUTES.employees)
                  ? 'employees'
                  : location.pathname.startsWith(ROUTES.teachers)
                    ? 'teachers'
                    : location.pathname.startsWith(ROUTES.groups)
                      ? 'groups'
                      : location.pathname.startsWith(ROUTES.subjects)
                        ? 'subjects'
                        : location.pathname.startsWith(ROUTES.attendance)
                          ? 'attendance'
                          : location.pathname.startsWith(ROUTES.banners)
                            ? 'banners'
                            : location.pathname.startsWith(ROUTES.ourTeam)
                              ? 'ourTeam'
                              : location.pathname.startsWith(ROUTES.careerFields)
                                ? 'careerFields'
                                : location.pathname.startsWith(ROUTES.paymentHistory)
                                  ? 'paymentHistory'
                                  : location.pathname.startsWith(ROUTES.materials)
                                    ? 'materials'
                                    : location.pathname.startsWith(ROUTES.notifications)
                                      ? 'notifications'
                                      : 'dashboard';
  return (
    <header className="dashboard-header relative z-20 flex min-h-[77px] shrink-0 flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <button
          type="button"
          aria-label={t('common.toggleNavigation')}
          onClick={onMenuClick}
          className="text-primary lg:pointer-events-none"
        >
          <Icon name="panel" className="size-6" />
        </button>
        {isDesktopMode && (
          <img
            src={brandLogo}
            alt={t('app.logo')}
            className="h-6 w-auto max-w-[80px] rounded bg-primary px-1.5 py-0.5 object-contain lg:hidden"
          />
        )}
        {section === 'banners' ? (
          <>
            <Icon name="banners" className="size-4 text-primary" />
            <span className="font-semibold text-primary">{t('nav.banners')}</span>
          </>
        ) : (
          <>
            <span className="hidden sm:inline">
              {t(
                settingsTab
                  ? 'nav.system'
                  : isSystem
                    ? 'nav.access'
                    : section === 'materials'
                      ? 'nav.materialsManagement'
                      : section === 'paymentHistory' || section === 'invoices'
                        ? 'nav.expensesManagement'
                        : section === 'ourTeam' || section === 'careerFields'
                          ? 'nav.teamManagement'
                          : section === 'profile' ||
                              section === 'contactUs' ||
                              section === 'students' ||
                              section === 'attendance' ||
                              section === 'notifications'
                            ? 'nav.dashboard'
                            : section === 'dashboard'
                              ? 'nav.dashboard'
                              : 'nav.schedule',
              )}
            </span>
            <Icon name="chevronRight" className="size-4 text-primary rtl:rotate-180" />
            <span className="font-semibold text-primary">
              {settingsTab ? t(`systemManagement.tabs.${settingsTab.key}`) : t(`nav.${section}`)}
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={toggleDesktopMode}
          aria-label={isDesktopMode ? t('common.mobileSite') : t('common.desktopSite')}
          title={isDesktopMode ? t('common.mobileSite') : t('common.desktopSite')}
          className={`header-control flex h-10 items-center justify-center gap-2 rounded-[10px] bg-card px-3 text-xs transition hover:bg-card/80 ${
            isDesktopMode ? 'text-primary ring-2 ring-primary/20' : 'text-foreground'
          }`}
        >
          {isDesktopMode ? (
            <div className="flex items-center gap-1.5">
              <img
                src={brandLogo}
                alt={t('app.logo')}
                className="h-5 w-auto max-w-[64px] rounded-sm bg-primary px-1 py-0.5 object-contain"
              />
              <Icon name="monitor" className="size-3.5 text-primary" />
            </div>
          ) : (
            <Icon name="monitor" className="size-4 text-primary" />
          )}
          <span className="hidden md:inline">
            {isDesktopMode ? t('common.mobileSite') : t('common.desktopSite')}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setLanguage(arabic ? 'en' : 'ar')}
          aria-label={t('common.changeLanguage')}
          className="header-control flex h-10 w-[87px] items-center justify-center gap-3 rounded-[10px] bg-card px-3.5 text-xs"
        >
          <img
            src={arabic ? '/images/dashboard/language-ar.svg' : '/images/dashboard/language-en.png'}
            alt=""
            className="h-5 w-8 rounded-sm object-cover"
          />
          <span>{arabic ? 'AR' : 'EN'}</span>
        </button>
        <DashboardNotificationsBell />
        <div className="relative">
          <button
            type="button"
            aria-label={t('profile.openMenu')}
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen(!profileOpen)}
            className="header-control flex h-[45px] items-center gap-1.5 rounded-xl bg-card px-3 sm:w-[181px]"
          >
            <ProfileAvatar
              name={profile.data?.fullName || user?.name || ''}
              imageUrl={profile.data?.imageUrl}
            />
            <span className="hidden min-w-0 flex-1 text-start sm:block">
              <span className="block truncate text-xs font-medium">{user?.name}</span>
              <span className="block text-[10px] text-muted">
                {user?.roleName
                  ? t(`roles.${user.roleName.toLowerCase()}`, { defaultValue: user.roleName })
                  : user?.roles
                      .map((role) => t(`roles.${role}`, { defaultValue: role }))
                      .join(', ')}
              </span>
            </span>
            <Icon name="chevronDown" className="size-3" />
          </button>
          {profileOpen && (
            <div className="absolute end-0 top-full z-20 mt-2 min-w-40 rounded-xl border border-border bg-card p-2 shadow-lg">
              <Link
                to={ROUTES.profile}
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg p-2 text-sm text-primary hover:bg-primary/10"
              >
                <Icon name="users" className="size-4" />
                {t('nav.profile')}
              </Link>
              <button
                type="button"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
                className="flex w-full items-center gap-2 rounded-lg p-2 text-sm text-danger hover:bg-danger/10"
              >
                <Icon name="logout" className="size-4" />
                {logout.isPending ? t('common.loading') : t('common.logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
