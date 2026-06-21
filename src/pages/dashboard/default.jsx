import { Link as RouterLink } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import DashboardOutlined from '@ant-design/icons/DashboardOutlined';

import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import MainCard from 'components/MainCard';
import PageHeader from 'components/PageHeader';
import useAuth from 'hooks/useAuth';
import { useDoctors } from 'hooks/useDoctors';
import { useAlerts } from 'hooks/useEmergencyAlerts';
import { useHospitals } from 'hooks/useHospitals';
import { usePatients } from 'hooks/usePatients';
import useUserProfile from 'hooks/useUserProfile';
import { getPathForRole } from 'utils/roles';

function extractList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function getAlertTitle(alert) {
  return alert?.title || alert?.emergencyType || alert?.type || 'Emergency alert';
}

function getPatientName(alert) {
  return alert?.patientName || alert?.patient?.fullName || alert?.patient?.name || 'Patient';
}

export default function DashboardDefault() {
  const { role } = useAuth();
  const { data: userProfile } = useUserProfile();
  const { data: alertsData, error: alertsError, isLoading: alertsLoading } = useAlerts({ size: 20 });
  const { hospitals = [] } = useHospitals({ size: 100 });
  const { doctors = [] } = useDoctors({ size: 100 });
  const { patients = [] } = usePatients({ size: 100 });

  const alerts = extractList(alertsData);
  const activeAlerts = alerts.filter((alert) => !['CANCELLED', 'COMPLETED', 'DISCHARGED'].includes(alert?.status));
  const fullName = userProfile?.fullName || [userProfile?.firstName, userProfile?.lastName].filter(Boolean).join(' ') || userProfile?.name;

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <PageHeader
          title="Hospital Operations Dashboard"
          description={`Welcome back${fullName ? `, ${fullName}` : ''}. Monitor alerts, capacity, patients, and care teams.`}
          icon={DashboardOutlined}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <AnalyticEcommerce title="Active Alerts" count={String(activeAlerts.length)} percentage={0} extra="Requires attention" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <AnalyticEcommerce title="Hospitals" count={String(hospitals.length)} percentage={0} extra="Registered facilities" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <AnalyticEcommerce title="Doctors" count={String(doctors.length)} percentage={0} extra="Clinical staff" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <AnalyticEcommerce title="Patients" count={String(patients.length)} percentage={0} extra="Patient records" />
      </Grid>

      <Grid size={{ xs: 12, lg: 8 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Typography variant="h5">Recent Emergency Alerts</Typography>
          <Button component={RouterLink} to={getPathForRole(role, '/alerts')} size="small">
            View all
          </Button>
        </Stack>

        <MainCard content={false}>
          {alertsError && (
            <Box sx={{ p: 2 }}>
              <Alert severity="error">{alertsError.message || 'Unable to load emergency alerts.'}</Alert>
            </Box>
          )}

          {alertsLoading ? (
            <Stack sx={{ minHeight: 260, alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress />
            </Stack>
          ) : (
            <List sx={{ p: 0 }}>
              {alerts.slice(0, 6).map((alert, index) => (
                <ListItem key={alert?.id || alert?.alertId || `${getAlertTitle(alert)}-${index}`} divider>
                  <ListItemText
                    primary={<Typography variant="subtitle1">{getAlertTitle(alert)}</Typography>}
                    secondary={getPatientName(alert)}
                  />
                  <Chip size="small" color={alert?.status === 'CANCELLED' ? 'default' : 'warning'} label={alert?.status || 'OPEN'} />
                </ListItem>
              ))}

              {!alerts.length && (
                <ListItem>
                  <ListItemText primary="No emergency alerts have been recorded." />
                </ListItem>
              )}
            </List>
          )}
        </MainCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 4 }}>
        <MainCard title="Quick Access">
          <Stack spacing={1.5}>
            <Button component={RouterLink} to={getPathForRole(role, '/beds')} variant="contained">
              Manage Beds
            </Button>
            <Button component={RouterLink} to={getPathForRole(role, '/bed-admissions')} variant="outlined">
              View Admissions
            </Button>
            <Button component={RouterLink} to={getPathForRole(role, '/hospitals')} variant="outlined">
              View Hospitals
            </Button>
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
