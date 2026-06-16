import { lazy } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import AuthGuard from './AuthGuard';
import RoleGuard from './RoleGuard';
import RoleRedirect from './RoleRedirect';
import TenantRoutes from './TenantRoutes';
import useAuth from 'hooks/useAuth';
import { getPathForRole, USER_ROLES } from 'utils/roles';

// render- Dashboard
const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/default')));
const LoanReviewPage = Loadable(lazy(() => import('pages/loans/review')));
const AuthLoadingPage = Loadable(lazy(() => import('pages/auth/AuthLoading')));
const UsersPage = Loadable(lazy(() => import('pages/users')));
const PropertyPage = Loadable(lazy(() => import('pages/property/property')));
const PropertyUnitsPage = Loadable(lazy(() => import('pages/property/propertyUnit')));
const RentalProfilesPage = Loadable(lazy(() => import('pages/property/rentalProfile')));
const TenantCapacityPage = Loadable(lazy(() => import('pages/tenantCapacity/tenantCapacity')));
const TenantFinancialRecordsPage = Loadable(lazy(() => import('pages/financialRecord/financialRecord')));
const PaymentOperationsPage = Loadable(lazy(() => import('pages/financialRecord/PaymentHistory')));
const RentRollPage = Loadable(lazy(() => import('pages/financialRecord/rentRoll')));
const LedgerHistoryPage = Loadable(lazy(() => import('pages/financialRecord/ledgerHistory')));

// ==============================|| RISK PAGES ||============================== //

const RiskWeightPage = Loadable(lazy(() => import('pages/riskWeight/riskWeight')));
const AiRiskWeightsPage = Loadable(lazy(() => import('pages/riskWeight/aiRisk')));
const RiskAnalyticsDashboard = Loadable(lazy(() => import('pages/riskWeight/riskAnalytics')));

// ==============================|| ELIGIBILITY PAGE ||============================== //

// render - color
const Color = Loadable(lazy(() => import('pages/component-overview/color')));
const Typography = Loadable(lazy(() => import('pages/component-overview/typography')));
const Shadow = Loadable(lazy(() => import('pages/component-overview/shadows')));

// render - sample page
const SamplePage = Loadable(lazy(() => import('pages/extra-pages/sample-page')));

const ProfilePage = Loadable(lazy(() => import('pages/profile/profile')));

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
    TenantRoutes,
    {
      path: 'admin',
      element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN]} />,
      children: [
        {
          path: '',
          element: <DashboardLayout />,
          children: [
            {
              path: 'dashboard',
              children: [{ path: 'default', element: <DashboardDefault /> }]
            },
            {
              path: 'profile',
              element: <ProfilePage />
            },
            {
              path: 'users',
              element: <UsersPage />
            },
            {
              path: 'properties',
              children: [
                { path: '', element: <PropertyPage /> },
                { path: 'units', element: <PropertyUnitsPage /> }
              ]
            },
            {
              path: 'rental-profiles',
              children: [{ path: '', element: <RentalProfilesPage /> }]
            },
            {
              path: 'risk',
              children: [
                { path: 'weights', element: <RiskWeightPage /> },
                { path: 'ai-weights', element: <AiRiskWeightsPage /> },
                { path: 'analytics', element: <RiskAnalyticsDashboard /> }
              ]
            },
            {
              path: 'financial-capacity',
              children: [
                { path: '', element: <TenantCapacityPage /> },
                { path: 'risk-analysis', element: <RiskAnalyticsDashboard /> }
              ]
            },
            {
              path: 'financial-records',
              children: [
                { path: '', element: <TenantFinancialRecordsPage /> },
                { path: 'my-records', element: <TenantFinancialRecordsPage /> }
              ]
            },
            {
              path: 'payment-operations',
              element: <PaymentOperationsPage />
            },
            {
              path: 'rent-roll',
              element: <RentRollPage />
            },
            {
              path: 'ledger-history',
              element: <LedgerHistoryPage />
            },
            {
              path: 'loans',
              children: [{ path: 'review', element: <LoanReviewPage /> }]
            },
            { path: 'typography', element: <Typography /> },
            { path: 'color', element: <Color /> },
            { path: 'shadow', element: <Shadow /> },
            { path: 'sample-page', element: <SamplePage /> }
          ]
        }
      ]
    },
    {
      path: 'loan',
      element: <RoleGuard allowedRoles={[USER_ROLES.LOAN_ADMIN]} />,
      children: [
        {
          path: '',
          element: <DashboardLayout />,
          children: [
            {
              path: 'dashboard',
              children: [{ path: 'default', element: <DashboardDefault /> }]
            },
            {
              path: 'profile',
              element: <ProfilePage />
            },
            {
              path: 'loans',
              children: [{ path: 'review', element: <LoanReviewPage /> }]
            },
            {
              path: 'risk',
              children: [
                { path: 'weights', element: <RiskWeightPage /> },
                { path: 'ai-weights', element: <AiRiskWeightsPage /> },
                { path: 'analytics', element: <RiskAnalyticsDashboard /> }
              ]
            },
            {
              path: 'financial-capacity',
              children: [
                { path: '', element: <TenantCapacityPage /> },
                { path: 'risk-analysis', element: <RiskAnalyticsDashboard /> }
              ]
            },
            {
              path: 'payment-operations',
              element: <PaymentOperationsPage />
            }
          ]
        }
      ]
    },
    {
      path: 'landlord',
      element: <RoleGuard allowedRoles={[USER_ROLES.LANDLORD]} />,
      children: [
        {
          path: '',
          element: <DashboardLayout />,
          children: [
            {
              path: 'dashboard',
              children: [{ path: 'default', element: <DashboardDefault /> }]
            },
            {
              path: 'profile',
              element: <ProfilePage />
            },
            {
              path: 'users',
              element: <UsersPage />
            },
            {
              path: 'properties',
              children: [
                { path: '', element: <PropertyPage /> },
                { path: 'units', element: <PropertyUnitsPage /> }
              ]
            },
            {
              path: 'rental-profiles',
              children: [{ path: '', element: <RentalProfilesPage /> }]
            },
            {
              path: 'financial-records',
              children: [
                { path: '', element: <TenantFinancialRecordsPage /> },
                { path: 'my-records', element: <TenantFinancialRecordsPage /> }
              ]
            },
            {
              path: 'payment-operations',
              element: <PaymentOperationsPage />
            },
            {
              path: 'rent-roll',
              element: <RentRollPage />
            },
            {
              path: 'ledger-history',
              element: <LedgerHistoryPage />
            }
          ]
        }
      ]
    },
    {
      path: 'profile',
      element: <RolePathRedirect to="/profile" />,
      children: [
        {
          path: '',
          element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LOAN_ADMIN, USER_ROLES.LANDLORD]} />,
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
    },
    {
      path: 'financial-records',
      element: <RolePathRedirect to="/financial-records" />,
      children: [
        {
          path: '',
          element: <RoleGuard allowedRoles={[USER_ROLES.LANDLORD, USER_ROLES.SYSTEM_ADMIN]} />,
          children: [
            {
              path: '',
              element: <DashboardLayout />,
              children: [
                {
                  index: true,
                  element: <TenantFinancialRecordsPage />
                },
                {
                  path: 'my-records',
                  element: <TenantFinancialRecordsPage />
                }
              ]
            }
          ]
        }
      ]
    },
    {
      path: '/',
      element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LOAN_ADMIN, USER_ROLES.LANDLORD]} />,
      children: [
        {
          path: '',
          element: <DashboardLayout />,
          children: [
            // ==============================|| DASHBOARD ||============================== //

            {
              path: 'dashboard',
              children: [
                {
                  path: 'default',
                  element: <DashboardDefault />
                }
              ]
            },

            // ==============================|| COMPONENT PAGES ||============================== //

            {
              path: 'typography',
              element: <Typography />
            },
            {
              path: 'color',
              element: <Color />
            },
            {
              path: 'shadow',
              element: <Shadow />
            },
            {
              path: 'sample-page',
              element: <SamplePage />
            },

            // ==============================|| LOANS ||============================== //

            {
              path: 'loans',
              element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LOAN_ADMIN]} />,
              children: [
                {
                  path: 'review',
                  element: <LoanReviewPage />
                }
              ]
            },

            // ==============================|| USERS ||============================== //

            {
              path: 'users',
              element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LANDLORD]} />,
              children: [
                {
                  path: '',
                  element: <UsersPage />
                }
              ]
            },

            // ==============================|| PROPERTIES ||============================== //

            {
              path: 'properties',
              element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LANDLORD]} />,
              children: [
                {
                  path: '',
                  element: <PropertyPage />
                },
                {
                  path: 'units',
                  element: <PropertyUnitsPage />
                }
              ]
            },
            {
              path: 'rental-profiles',
              element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LANDLORD]} />,
              children: [
                {
                  path: '',
                  element: <RentalProfilesPage />
                }
              ]
            },

            // ==============================|| RISK ENGINE ||============================== //

            {
              path: 'risk',
              element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LOAN_ADMIN]} />,
              children: [
                {
                  path: 'weights',
                  element: <RiskWeightPage />
                },
                {
                  path: 'ai-weights',
                  element: <AiRiskWeightsPage />
                },
                {
                  path: 'analytics',
                  element: <RiskAnalyticsDashboard />
                }
              ]
            },

            // ==============================|| ELIGIBILITY ||============================== //

            {
              path: 'financial-capacity',
              element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LOAN_ADMIN]} />,
              children: [
                {
                  path: '',
                  element: <TenantCapacityPage />
                },
                {
                  path: 'risk-analysis',
                  element: <RiskAnalyticsDashboard />
                }
              ]
            },

            // ==============================|| PAYMENT OPERATIONS ||============================== //

            {
              path: 'payment-operations',
              element: <RoleGuard allowedRoles={[USER_ROLES.SYSTEM_ADMIN, USER_ROLES.LOAN_ADMIN, USER_ROLES.LANDLORD]} />,
              children: [
                {
                  path: '',
                  element: <PaymentOperationsPage />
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
