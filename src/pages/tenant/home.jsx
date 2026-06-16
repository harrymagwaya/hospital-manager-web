import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import MainCard from 'components/MainCard';
import { patientAlerts, patientAppointments, patientProfile, patientVitals } from './patientDemoData';

function getSeverityTone(status) {
  if (status === 'high') return 'error';
  if (status === 'medium') return 'warning';
  return 'info';
}

export default function TenantHomePage() {
  const [selectedAlert, setSelectedAlert] = useState('all');

  const visibleAlerts = useMemo(() => {
    if (selectedAlert === 'all') return patientAlerts;
    return patientAlerts.filter((alert) => alert.status === selectedAlert);
  }, [selectedAlert]);

  return (
    <Stack spacing={3} sx={{ px: 1, pb: 4 }}>
      <MainCard
        sx={{
          borderRadius: 4,
          color: 'common.white',
          border: 'none',
          background: 'linear-gradient(135deg, #7f1d1d 0%, #c62828 55%, #ef4444 100%)'
        }}
      >
        <Stack spacing={1.5}>
          <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.72)', letterSpacing: '0.12em' }}>
            ShanAlert
          </Typography>
          <Typography variant="h3" sx={{ color: 'common.white', fontWeight: 800 }}>
            {patientProfile.firstName}, your care team is tracking today closely.
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)' }}>
            Patient ID {patientProfile.patientId} | Blood Group {patientProfile.bloodGroup}
          </Typography>
          <Box>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
              Recovery progress
            </Typography>
            <LinearProgress
              variant="determinate"
              value={76}
              sx={{
                mt: 1,
                height: 8,
                borderRadius: 999,
                bgcolor: 'rgba(255,255,255,0.18)',
                '& .MuiLinearProgress-bar': { bgcolor: '#fff', borderRadius: 999 }
              }}
            />
          </Box>
        </Stack>
      </MainCard>

      <Grid container spacing={1.5}>
        {patientVitals.map((item) => (
          <Grid item xs={6} key={item.label}>
            <MainCard sx={{ borderRadius: 4 }}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
                {item.label}
              </Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 800 }}>
                {item.value}
              </Typography>
            </MainCard>
          </Grid>
        ))}
      </Grid>

      <MainCard sx={{ borderRadius: 4 }}>
        <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
          <Chip label="All Alerts" color={selectedAlert === 'all' ? 'primary' : 'default'} onClick={() => setSelectedAlert('all')} />
          <Chip label="Critical" color={selectedAlert === 'high' ? 'error' : 'default'} onClick={() => setSelectedAlert('high')} />
          <Chip label="Medium" color={selectedAlert === 'medium' ? 'warning' : 'default'} onClick={() => setSelectedAlert('medium')} />
          <Chip label="Low" color={selectedAlert === 'low' ? 'info' : 'default'} onClick={() => setSelectedAlert('low')} />
        </Stack>

        <Stack spacing={1.5}>
          {visibleAlerts.map((alertItem) => (
            <Alert key={alertItem.id} severity={getSeverityTone(alertItem.status)} sx={{ borderRadius: 3 }}>
              <Typography fontWeight={700}>{alertItem.title}</Typography>
              <Typography variant="body2">{alertItem.detail}</Typography>
            </Alert>
          ))}
        </Stack>
      </MainCard>

      <MainCard sx={{ borderRadius: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
          Upcoming care plan
        </Typography>
        <Stack spacing={1.5}>
          {patientAppointments.map((appointment) => (
            <Box
              key={appointment.id}
              sx={{ p: 2, borderRadius: 3, bgcolor: 'secondary.lighter', border: '1px solid', borderColor: 'divider' }}
            >
              <Typography fontWeight={700}>{appointment.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {appointment.time} | {appointment.unit}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                Assigned clinician: {appointment.doctor}
              </Typography>
            </Box>
          ))}
        </Stack>
      </MainCard>

      <Stack direction="row" spacing={1.5}>
        <Button component={RouterLink} to="/patient/payments" variant="contained" fullWidth>
          View Billing
        </Button>
        <Button component={RouterLink} to="/patient/profile" variant="outlined" fullWidth>
          Open Profile
        </Button>
      </Stack>
    </Stack>
  );
}
