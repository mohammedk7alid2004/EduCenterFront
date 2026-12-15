import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES, SIDEBAR_GROUP } from '@/shared/constants';
import { PERMISSIONS, type IconName } from '@/app/config';
import { usePermission } from '@/shared/hooks';
import { SYSTEM_TABS, useCenterBrand } from '@/features/system-management';
import { Icon } from '@/shared/components';
export function DashboardSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const location = useLocation();
  const can = usePermission();
  const brand = useCenterBrand();
  const isSystem =
    location.pathname.startsWith(ROUTES.roles) || location.pathname.startsWith(ROUTES.employees);
  const isGeographic = [
    ROUTES.centers,
    ROUTES.countries,
    ROUTES.governorates,
    ROUTES.cities,
    ROUTES.villages,
  ].some((route) => location.pathname.startsWith(route));
  const canGeographic =
    Object.values(PERMISSIONS.centers).some((permission) => can(permission)) ||
    Object.values(PERMISSIONS.countries).some((permission) => can(permission)) ||
    Object.values(PERMISSIONS.governorates).some((permission) => can(permission)) ||
    Object.values(PERMISSIONS.cities).some((permission) => can(permission)) ||
    Object.values(PERMISSIONS.villages).some((permission) => can(permission));
  const isSchedule = [
    ROUTES.appointments,
    ROUTES.teachers,
    ROUTES.groups,
    ROUTES.subjects,
    ROUTES.classrooms,
  ].some((route) => location.pathname.startsWith(route));
  const canSchedule =
    can(PERMISSIONS.appointments.read) ||
    can(PERMISSIONS.teachers.read) ||
    can(PERMISSIONS.groups.read) ||
    can(PERMISSIONS.subjects.read) ||
    can(PERMISSIONS.classrooms.read);
  const isMaterials = location.pathname.startsWith(ROUTES.materials);
  const canMaterials = can(PERMISSIONS.materials.read);
  const isTeamManagement =
    location.pathname.startsWith(ROUTES.ourTeam) ||
    location.pathname.startsWith(ROUTES.careerFields);
  const canOurTeam = Object.values(PERMISSIONS.ourTeam).some((permission) => can(permission));
  const canCareerFields = Object.values(PERMISSIONS.careerFields).some((permission) =>
    can(permission),
  );
  const canTeamManagement = canOurTeam || canCareerFields;
  const isExpensesManagement =
    location.pathname.startsWith(ROUTES.paymentHistory) ||
    location.pathname.startsWith(ROUTES.expenses) ||
    location.pathname.startsWith(ROUTES.invoices);
  const canPaymentHistory = Object.values(PERMISSIONS.paymentHistory).some((permission) =>
    can(permission),
  );
  const canInvoices = can(PERMISSIONS.invoices.read);
  const canExpensesManagement =
    canPaymentHistory ||
    canInvoices ||
    Object.values(PERMISSIONS.groupPricing).some((permission) => can(permission));
  const activeGroup = isSystem
    ? SIDEBAR_GROUP.system
    : isMaterials
      ? SIDEBAR_GROUP.materials
      : isExpensesManagement
        ? SIDEBAR_GROUP.expensesManagement
        : isTeamManagement
          ? SIDEBAR_GROUP.teamManagement
          : isSchedule
            ? SIDEBAR_GROUP.schedule
            : isGeographic
              ? SIDEBAR_GROUP.geographic
              : null;
  const [openGroup, setOpenGroup] = useState<string | null>(activeGroup);
  useEffect(() => {
    setOpenGroup(activeGroup);
  }, [activeGroup]);
  const toggleSection = (section: string): void => {
    setOpenGroup((currentSection) => (currentSection === section ? null : section));
  };
  const handleNavigation = (): void => {
    setOpenGroup(null);
    onClose();
  };
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label={t('common.close')}
          onClick={onClose}
          className="fixed inset-0 z-30 bg-overlay/50 lg:hidden"
        />
      )}
      <aside
        className={`${open ? 'flex' : 'hidden'} sidebar-scroll fixed inset-y-0 start-0 z-40 w-[265px] shrink-0 flex-col overflow-y-auto bg-primary text-card lg:sticky lg:top-0 lg:flex lg:h-dvh`}
      >
        <div className="flex h-[125px] shrink-0 items-start justify-center pt-6">
          <img
            src={brand.data?.navbarLogoUrl || '/logo-3m2a.svg'}
            alt={t('app.logo')}
            width={179}
            height={85}
            className="h-[85px] w-[179px] object-contain"
          />
          <button
            type="button"
            aria-label={t('common.close')}
            onClick={handleNavigation}
            className="absolute end-3 top-3 lg:hidden"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>
        <nav
          aria-label={t('common.mainNavigation')}
          className="space-y-[7px] px-[21px] pb-8 text-base"
        >
          {can(PERMISSIONS.dashboard.read) && (
            <NavLink
              to={ROUTES.dashboard}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `flex h-12 items-center gap-3 rounded-xl px-2 ${isActive ? 'bg-card text-primary' : 'text-card hover:bg-card/5'}`
              }
            >
              <Icon name="home" className="size-5" />
              {t('nav.dashboard')}
            </NavLink>
          )}
          {canSchedule && (
            <SidebarSection
              title={t('nav.schedule')}
              icon="schedule"
              expanded={openGroup === SIDEBAR_GROUP.schedule}
              onToggle={() => toggleSection(SIDEBAR_GROUP.schedule)}
            >
              {can(PERMISSIONS.appointments.read) && (
                <SidebarLink
                  route={ROUTES.appointments}
                  icon="clock"
                  label={t('nav.appointments')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.teachers.read) && (
                <SidebarLink
                  route={ROUTES.teachers}
                  icon="teacher"
                  label={t('nav.teachers')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.groups.read) && (
                <SidebarLink
                  route={ROUTES.groups}
                  icon="users"
                  label={t('nav.groups')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.subjects.read) && (
                <SidebarLink
                  route={ROUTES.subjects}
                  icon="graduationCap"
                  label={t('nav.subjects')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.classrooms.read) && (
                <SidebarLink
                  route={ROUTES.classrooms}
                  icon="classroom"
                  label={t('nav.classrooms')}
                  onClick={onClose}
                />
              )}
            </SidebarSection>
          )}
          {can(PERMISSIONS.students.read) && (
            <NavLink
              to={ROUTES.students}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-2 ${isActive ? 'bg-card text-primary' : 'text-card hover:bg-card/5'}`
              }
            >
              <Icon name="students" className="size-5 shrink-0" />
              {t('nav.students')}
            </NavLink>
          )}
          {canMaterials && (
            <SidebarSection
              title={t('nav.materialsManagement')}
              icon="materialsGroup"
              expanded={openGroup === SIDEBAR_GROUP.materials}
              onToggle={() => toggleSection(SIDEBAR_GROUP.materials)}
            >
              {can(PERMISSIONS.materials.read) && (
                <SidebarLink
                  route={ROUTES.materials}
                  icon="materialFile"
                  label={t('nav.materials')}
                  onClick={onClose}
                />
              )}
            </SidebarSection>
          )}
          {can(PERMISSIONS.notifications.read) && (
            <NavLink
              to={ROUTES.notifications}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-2 ${isActive ? 'bg-card text-primary' : 'text-card hover:bg-card/5'}`
              }
            >
              <Icon name="bell" className="size-5 shrink-0" />
              {t('nav.notifications')}
            </NavLink>
          )}
          {can(PERMISSIONS.attendance.read) && (
            <NavLink
              to={ROUTES.attendance}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-2 ${isActive ? 'bg-card text-primary' : 'text-card hover:bg-card/5'}`
              }
            >
              <Icon name="schedule" className="size-5 shrink-0" />
              {t('nav.attendance')}
            </NavLink>
          )}
          {can(PERMISSIONS.banners.read) && (
            <NavLink
              to={ROUTES.banners}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-2 ${isActive ? 'bg-card text-primary' : 'text-card hover:bg-card/5'}`
              }
            >
              <Icon name="banners" className="size-5 shrink-0" />
              {t('nav.banners')}
            </NavLink>
          )}
          {canTeamManagement && (
            <SidebarSection
              title={t('nav.teamManagement')}
              icon="teamManagement"
              expanded={openGroup === SIDEBAR_GROUP.teamManagement}
              onToggle={() => toggleSection(SIDEBAR_GROUP.teamManagement)}
            >
              {canOurTeam && (
                <SidebarLink
                  route={ROUTES.ourTeam}
                  icon="ourTeam"
                  label={t('nav.ourTeam')}
                  onClick={onClose}
                />
              )}
              {canCareerFields && (
                <SidebarLink
                  route={ROUTES.careerFields}
                  icon="careerFields"
                  label={t('nav.careerFields')}
                  onClick={onClose}
                />
              )}
            </SidebarSection>
          )}
          {canExpensesManagement && (
            <SidebarSection
              title={t('nav.expensesManagement')}
              icon="expensesManagement"
              expanded={openGroup === SIDEBAR_GROUP.expensesManagement}
              onToggle={() => toggleSection(SIDEBAR_GROUP.expensesManagement)}
            >
              {canPaymentHistory && (
                <SidebarLink
                  route={ROUTES.paymentHistory}
                  icon="paymentHistory"
                  label={t('nav.paymentHistory')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.groupPricing.read) && (
                <SidebarLink
                  route={ROUTES.expenses}
                  icon="expenses"
                  label={t('nav.expenses')}
                  onClick={onClose}
                />
              )}
              {canInvoices && (
                <SidebarLink
                  route={ROUTES.invoices}
                  icon="invoice"
                  label={t('nav.invoices')}
                  onClick={onClose}
                />
              )}
            </SidebarSection>
          )}

          {(can(PERMISSIONS.roles.read) || can(PERMISSIONS.employees.read)) && (
            <SidebarSection
              title={t('nav.access')}
              icon="system"
              expanded={openGroup === SIDEBAR_GROUP.system}
              onToggle={() => toggleSection(SIDEBAR_GROUP.system)}
            >
              {can(PERMISSIONS.roles.read) && (
                <SidebarLink
                  route={ROUTES.roles}
                  icon="permission"
                  label={t('nav.roles')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.employees.read) && (
                <SidebarLink
                  route={ROUTES.employees}
                  icon="users"
                  label={t('nav.employees')}
                  onClick={onClose}
                />
              )}
            </SidebarSection>
          )}
          {can(PERMISSIONS.contactUs.read) && (
            <NavLink
              to={ROUTES.contactUs}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-2 ${isActive ? 'bg-card text-primary' : 'text-card hover:bg-card/5'}`
              }
            >
              <Icon name="contactUs" className="size-5" />
              {t('nav.contactUs')}
            </NavLink>
          )}
          {SYSTEM_TABS.some((tab) => can(tab.read)) && (
            <NavLink
              to={ROUTES.systemManagement}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-2 text-sm ${isActive ? 'bg-subtle text-primary' : 'text-card hover:bg-card/5'}`
              }
            >
              <Icon name="building" className="size-5 shrink-0" />
              {t('nav.system')}
            </NavLink>
          )}
          {canGeographic && (
            <SidebarSection
              title={t('nav.geographic')}
              icon="globe"
              expanded={openGroup === SIDEBAR_GROUP.geographic}
              onToggle={() => toggleSection(SIDEBAR_GROUP.geographic)}
            >
              {can(PERMISSIONS.centers.read) && (
                <SidebarLink
                  route={ROUTES.centers}
                  icon="building"
                  label={t('centers.title')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.countries.read) && (
                <SidebarLink
                  route={ROUTES.countries}
                  icon="globe"
                  label={t('countries.title')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.governorates.read) && (
                <SidebarLink
                  route={ROUTES.governorates}
                  icon="mapPin"
                  label={t('governorates.title')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.cities.read) && (
                <SidebarLink
                  route={ROUTES.cities}
                  icon="building"
                  label={t('cities.title')}
                  onClick={onClose}
                />
              )}
              {can(PERMISSIONS.villages.read) && (
                <SidebarLink
                  route={ROUTES.villages}
                  icon="home"
                  label={t('villages.title')}
                  onClick={onClose}
                />
              )}
            </SidebarSection>
          )}
        </nav>
      </aside>
    </>
  );
}
function SidebarSection({
  title,
  icon,
  expanded,
  onToggle,
  children,
}: {
  title: string;
  icon: IconName;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <div
      className={`-me-[21px] relative rounded-s-[18px] transition ${expanded ? 'schedule-panel bg-subtle pb-4 text-primary' : 'text-card'}`}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex h-[54px] w-full items-center justify-between gap-2 pe-1 ps-2 text-[15px]"
      >
        <span className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={icon} className="size-5 shrink-0" />
          {title}
        </span>
        <Icon
          name={expanded ? 'chevronDown' : 'chevronRight'}
          className="size-4 shrink-0 rtl:rotate-180"
        />
      </button>
      {expanded && <div className="space-y-1 pe-1 ps-[18px]">{children}</div>}
    </div>
  );
}
function SidebarLink({
  route,
  icon,
  label,
  onClick,
}: {
  route: string;
  icon: IconName;
  label: string;
  onClick: () => void;
}): JSX.Element {
  return (
    <NavLink
      to={route}
      onClick={onClick}
      className="flex h-11 items-center gap-3 rounded-xl pe-0 text-sm text-primary"
    >
      {({ isActive }) => (
        <>
          <span
            className={`size-2 shrink-0 rounded-full ${isActive ? 'bg-primary' : 'bg-primary/25'}`}
          />
          <span
            className={`-ms-1 flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 ${isActive ? 'bg-primary text-card' : 'hover:bg-primary/5'}`}
          >
            <Icon name={icon} className="size-5 shrink-0" />
            <span className="truncate" title={label}>
              {label}
            </span>
          </span>
        </>
      )}
    </NavLink>
  );
}
