import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import MainCard from 'components/MainCard';
import { patientProfile } from './patientDemoData';

export default function TenantProfilePage() {
  const [form, setForm] = useState(patientProfile);
  const [saved, setSaved] = useState(false);

  const updateField = (field) => (event) => {
    setSaved(false);
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  return (
    <Stack spacing={3} sx={{ px: 1, pb: 6 }}>
      <MainCard sx={{ borderRadius: 4, border: 'none', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)' }}>
        <Stack spacing={2} alignItems="center">
          <Avatar sx={{ width: 84, height: 84, bgcolor: 'primary.main', fontSize: 30, fontWeight: 800 }}>
            {form.firstName[0]}
          </Avatar>
          <Box textAlign="center">
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              {form.firstName} {form.lastName}
            </Typography>
            <Typography color="text.secondary">{form.patientId}</Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            <Chip label={`${form.sex}, ${form.age} yrs`} color="secondary" />
            <Chip label={`Blood Group ${form.bloodGroup}`} color="primary" />
          </Stack>
        </Stack>
      </MainCard>

      <Alert severity="info" sx={{ borderRadius: 3 }}>
        This profile is now hook-free and ready for the patient data hooks you’ll add next.
      </Alert>

      {saved && (
        <Alert severity="success" sx={{ borderRadius: 3 }}>
          Local patient profile draft saved in the view.
        </Alert>
      )}

      <MainCard sx={{ borderRadius: 4 }}>
        <Typography variant="h5" sx={{ mb: 2, fontWeight: 800 }}>
          Personal details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="First name" value={form.firstName} onChange={updateField('firstName')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Last name" value={form.lastName} onChange={updateField('lastName')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Phone number" value={form.phoneNumber} onChange={updateField('phoneNumber')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Email" value={form.email} onChange={updateField('email')} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Allergies" value={form.allergies} onChange={updateField('allergies')} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Chronic notes" value={form.chronicNotes} onChange={updateField('chronicNotes')} multiline minRows={3} />
          </Grid>
        </Grid>
      </MainCard>

      <MainCard sx={{ borderRadius: 4 }}>
        <Typography variant="h5" sx={{ mb: 2, fontWeight: 800 }}>
          Safety contacts
        </Typography>
        <Stack spacing={1.5}>
          <Box display="flex" justifyContent="space-between" gap={2}>
            <Typography color="text.secondary">Emergency contact</Typography>
            <Typography fontWeight={600}>{form.emergencyContact}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" gap={2}>
            <Typography color="text.secondary">Emergency phone</Typography>
            <Typography fontWeight={600}>{form.emergencyPhone}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" gap={2}>
            <Typography color="text.secondary">Insurance</Typography>
            <Typography fontWeight={600}>{form.insuranceProvider}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" gap={2}>
            <Typography color="text.secondary">Insurance number</Typography>
            <Typography fontWeight={600}>{form.insuranceNumber}</Typography>
          </Box>
        </Stack>
      </MainCard>

      <Stack direction="row" spacing={1.5}>
        <Button variant="contained" fullWidth onClick={() => setSaved(true)}>
          Save Draft
        </Button>
        <Button component={RouterLink} to="/patient/reset-password" variant="outlined" fullWidth>
          Reset Password
        </Button>
      </Stack>
    </Stack>
  );
}
