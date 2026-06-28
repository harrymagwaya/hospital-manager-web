import { lazy } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import AuthGuard from './AuthGuard';
import RoleGuard from './RoleGuard';
import RoleRedirect from './RoleRedirect';
import PatientRoutes from './PatientRoutes';
import useAuth from 'hooks/useAuth';
import { getPathForRole, USER_ROLES } from 'utils/roles';

// render- Dashboard
const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/default')));
const AlertDashboardPage = Loadable(lazy(() => import('pages/dashboard/alerts')));
const AuthLoadingPage = Loadable(lazy(() => import('pages/auth/AuthLoading')));
const UsersPage = Loadable(lazy(() => import('pages/users')));
const EmergencyAlertsPage = Loadable(lazy(() => import('pages/alerts/AlertsPage')));
const HospitalsPage = Loadable(lazy(() => import('pages/hospitals')));
const BedsPage = Loadable(lazy(() => import('pages/beds')));
const BedAdmissionsPage = Loadable(lazy(() => import('pages/bed-admissions')));
const DoctorsPage = Loadable(lazy(() => import('pages/doctors')));
const HospitalAdminsPage = Loadable(lazy(() => import('pages/hospital-admins')));
const PatientsPage = Loadable(lazy(() => import('pages/patients')));
// render - color
const Color = Loadable(lazy(() => import('pages/component-overview/color')));
const Typography = Loadable(lazy(() => import('pages/component-overview/typography')));
const Shadow = Loadable(lazy(() => import('pages/component-overview/shadows')));

// render - sample page
const SamplePage = Loadable(lazy(() => import('pages/extra-pages/sample-page')));

const ProfilePage = Loadable(lazy(() => import('pages/profile/profile')));

function getOperationsRoutes() {
  return [
    {
      path: 'alerts',
      element: <EmergencyAlertsPage />
    },
    {
      path: 'hospitals',
      element: <HospitalsPage />
    },
    {
      path: 'beds',
      element: <BedsPage />
    },
    {
      path: 'bed-admissions',
      element: <BedAdmissionsPage />
    },
    {
      path: 'doctors',
      element: <DoctorsPage />
    },
    {
      path: 'hospital-admins',
      element: <HospitalAdminsPage />
    },
    {
      path: 'patients',
      element: <PatientsPage />
    }
  ];
}

function getDashboardRoutes({ includeUsers = false, includeUtilities = false } = {}) {
  return [
    {
      path: 'dashboard',
      children: [
        { path: 'default', element: <DashboardDefault /> },
        { path: 'alerts', element: <AlertDashboardPage /> }
      ]
    },
    {
      path: 'profile',
      element: <ProfilePage />
    },
    ...(includeUsers
      ? [
          {
            path: 'users',
            element: <UsersPage />
          }
        ]
      : []),
    ...getOperationsRoutes(),
    ...(includeUtilities
      ? [
          { path: 'typography', element: <Typography /> },
          { path: 'color', element: <Color /> },
          { path: 'shadow', element: <Shadow /> },
          { path: 'sample-page', element: <SamplePage /> }
        ]
      : [])
  ];
}

function getRoleDashboardRoute(path, allowedRoles, options) {
  return {
    path,
    element: <RoleGuard allowedRoles={allowedRoles} />,
    children: [
      {
        path: '',
        element: <DashboardLayout />,
        children: getDashboardRoutes(options)
      }
    ]
  };
}

function RolePathRedirect({ to }) {
  const { role } = useAuth();

  if (role) {
    return <Navigate to={getPathForRole(role, to)} replace />;
  }

  return <Outlet />;
}

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/',
  element: <AuthGuard />,
  children: [
    {
      index: true,
      element: <RoleRedirect />
    },
    {
      path: 'auth/loading',
      element: <AuthLoadingPage />
    },
    PatientRoutes,
    getRoleDashboardRoute('admin', [USER_ROLES.ADMIN], { includeUsers: true, includeUtilities: true }),
    getRoleDashboardRoute('doctor', [USER_ROLES.DOCTOR]),
    getRoleDashboardRoute('nurse', [USER_ROLES.NURSE]),
    getRoleDashboardRoute('hospital-admin', [USER_ROLES.HOSPITAL_ADMIN], { includeUsers: true }),
    {
      path: 'profile',
      element: <RolePathRedirect to="/profile" />,
      children: [
        {
          path: '',
          element: <RoleGuard allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.DOCTOR, USER_ROLES.NURSE, USER_ROLES.HOSPITAL_ADMIN]} />,
          children: [
            {
              path: '',
              element: <DashboardLayout />,
              children: [
                {
                  index: true,
                  element: <ProfilePage />
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

export default MainRoutes;
