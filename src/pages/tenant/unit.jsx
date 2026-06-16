import { useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import MainCard from 'components/MainCard';
import { patientRoom } from './patientDemoData';

export default function TenantUnitPage() {
  const [showReference, setShowReference] = useState(false);

  return (
    <Stack spacing={3} sx={{ px: 1, pb: 4 }}>
      <MainCard sx={{ borderRadius: 4, border: 'none', bgcolor: 'secondary.lighter' }}>
        <Typography variant="overline" sx={{ letterSpacing: '0.12em', color: 'secondary.dark' }}>
          Admission location
        </Typography>
        <Typography variant="h3" sx={{ fontWeight: 800, mt: 1 }}>
          {patientRoom.room}
        </Typography>
        <Typography variant="body1" sx={{ mt: 1 }}>
          {patientRoom.ward} | {patientRoom.bed}
        </Typography>
        <Chip label="Under active monitoring" color="primary" sx={{ mt: 2, alignSelf: 'flex-start' }} />
      </MainCard>

      <MainCard sx={{ borderRadius: 4 }}>
        <Stack spacing={1.5}>
          <Typography fontWeight={700}>Care assignment</Typography>
          <Divider />
          <Box display="flex" justifyContent="space-between">
            <Typography color="text.secondary">Attending doctor</Typography>
            <Typography fontWeight={600}>{patientRoom.attendingDoctor}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Typography color="text.secondary">Nurse station</Typography>
            <Typography fontWeight={600}>{patientRoom.nurseStation}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Typography color="text.secondary">Admission date</Typography>
            <Typography fontWeight={600}>{patientRoom.admissionDate}</Typography>
          </Box>
          <Box>
            <Typography color="text.secondary">Care plan</Typography>
            <Typography sx={{ mt: 0.75 }}>{patientRoom.carePlan}</Typography>
          </Box>
        </Stack>
      </MainCard>

      <MainCard sx={{ borderRadius: 4 }}>
        <Stack spacing={1.5}>
          <Typography fontWeight={700}>Room reference</Typography>
          <Typography variant="body2" color="text.secondary">
            This stays local for now until the next patient hook set is connected.
          </Typography>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover', fontFamily: 'monospace' }}>
            {showReference ? 'WARD-12B-BED3-HPA20481' : '••••••••••••••••••••••'}
          </Box>
          <Button variant="outlined" onClick={() => setShowReference((value) => !value)}>
            {showReference ? 'Hide Reference' : 'Reveal Reference'}
          </Button>
        </Stack>
      </MainCard>
    </Stack>
  );
}
