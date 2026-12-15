import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PERMISSIONS } from '@/app/config';
import { ROUTES } from '@/shared/constants';
import { SYSTEM_TABS } from '@/features/system-management';
import { LoginPage, PasswordRecoveryPage } from '@/pages';
import { AppLayout } from '@/app/layouts';
import { RouteErrorBoundary } from '../error-boundary';
import { GuestRoute, ProtectedRoute } from './guards';
import { SimplePage } from './simple-page';

export const router = createBrowserRouter([
  {
    path: ROUTES.login,
    element: (
      <GuestRoute>
        <LoginPage />
      </GuestRoute>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: ROUTES.forgotPassword,
    element: <PasswordRecoveryPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/Login',
    element: <Navigate replace to={ROUTES.login} />,
  },
  {
    path: ROUTES.home,
    element: <Navigate replace to={ROUTES.login} />,
  },
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        path: ROUTES.students,
        lazy: async () => {
          const { StudentsPage } = await import('@/pages/students-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.students.read}>
                <StudentsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.contactUs,
        lazy: async () => {
          const { ContactUsPage } = await import('@/pages/contact-us-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.contactUs.read}>
                <ContactUsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.appointments,
        lazy: async () => {
          const { AppointmentsPage } = await import('@/pages/appointments-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.appointments.read}>
                <AppointmentsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.groups,
        lazy: async () => {
          const { GroupsPage } = await import('@/pages/groups-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.groups.read}>
                <GroupsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.attendance,
        lazy: async () => {
          const { AttendancePage } = await import('@/pages/attendance-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.attendance.read}>
                <AttendancePage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.notifications,
        lazy: async () => {
          const { NotificationsPage } = await import('@/pages/notifications-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.notifications.read}>
                <NotificationsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.materials,
        lazy: async () => {
          const { MaterialsPage } = await import('@/pages/materials-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.materials.read}>
                <MaterialsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.banners,
        lazy: async () => {
          const { BannersPage } = await import('@/pages/banners-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.banners.read}>
                <BannersPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.ourTeam,
        lazy: async () => {
          const { OurTeamPage } = await import('@/pages/our-team-page');
          return {
            Component: () => (
              <ProtectedRoute anyPermissions={Object.values(PERMISSIONS.ourTeam)}>
                <OurTeamPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.careerFields,
        lazy: async () => {
          const { CareerFieldsPage } = await import('@/pages/career-fields-page');
          return {
            Component: () => (
              <ProtectedRoute anyPermissions={Object.values(PERMISSIONS.careerFields)}>
                <CareerFieldsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.paymentHistory,
        lazy: async () => {
          const { PaymentHistoryPage } = await import('@/pages/payment-history-page');
          return {
            Component: () => (
              <ProtectedRoute anyPermissions={Object.values(PERMISSIONS.paymentHistory)}>
                <PaymentHistoryPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.expenses,
        lazy: async () => {
          const { ExpensesPage } = await import('@/pages/expenses-page');
          return {
            Component: () => (
              <ProtectedRoute anyPermissions={Object.values(PERMISSIONS.groupPricing)}>
                <ExpensesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.invoices,
        lazy: async () => {
          const { InvoicesPage } = await import('@/pages/invoices-page');
          return {
            Component: () => (
              <ProtectedRoute anyPermissions={[PERMISSIONS.invoices.read]}>
                <InvoicesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.systemManagement,
        lazy: async () => {
          const { SystemManagementPage } = await import('@/pages/system-management-page');
          return {
            Component: () => (
              <ProtectedRoute anyPermissions={SYSTEM_TABS.map((tab) => tab.read)}>
                <SystemManagementPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.classrooms,
        lazy: async () => {
          const { ClassroomsPage } = await import('@/pages/classrooms-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.classrooms.read}>
                <ClassroomsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.profile,
        lazy: async () => ({ Component: (await import('@/pages/profile-page')).ProfilePage }),
      },
      {
        path: ROUTES.roles,
        lazy: async () => {
          const { RolesPage } = await import('@/pages/roles-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.roles.read}>
                <RolesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.employees,
        lazy: async () => {
          const { EmployeesPage } = await import('@/pages/employees-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.employees.read}>
                <EmployeesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.dashboard,
        lazy: async () => {
          const { DashboardPage } = await import('@/pages/dashboard-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.dashboard.read}>
                <DashboardPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.subjects,
        lazy: async () => {
          const { SubjectsPage } = await import('@/pages/subjects-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.subjects.read}>
                <SubjectsPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.teachers,
        lazy: async () => {
          const { TeachersPage } = await import('@/pages/teachers-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.teachers.read}>
                <TeachersPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.countries,
        lazy: async () => {
          const { CountriesPage } = await import('@/pages/countries-page');
          return {
            Component: () => (
              <ProtectedRoute>
                <CountriesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.governorates,
        lazy: async () => {
          const { GovernoratesPage } = await import('@/pages/governorates-page');
          return {
            Component: () => (
              <ProtectedRoute>
                <GovernoratesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.cities,
        lazy: async () => {
          const { CitiesPage } = await import('@/pages/cities-page');
          return {
            Component: () => (
              <ProtectedRoute>
                <CitiesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.villages,
        lazy: async () => {
          const { VillagesPage } = await import('@/pages/villages-page');
          return {
            Component: () => (
              <ProtectedRoute>
                <VillagesPage />
              </ProtectedRoute>
            ),
          };
        },
      },
      {
        path: ROUTES.centers,
        lazy: async () => {
          const { CentersPage } = await import('@/pages/centers-page');
          return {
            Component: () => (
              <ProtectedRoute permission={PERMISSIONS.centers.read}>
                <CentersPage />
              </ProtectedRoute>
            ),
          };
        },
      },
    ],
  },
  { path: ROUTES.forbidden, element: <SimplePage translationKey="pages.forbidden.title" /> },
  { path: '*', element: <Navigate replace to={ROUTES.login} /> },
]);
