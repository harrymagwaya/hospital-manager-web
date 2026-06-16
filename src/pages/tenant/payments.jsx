import { useMemo, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import MainCard from 'components/MainCard';
import { patientBilling } from './patientDemoData';

export default function TenantPaymentsPage() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [reference, setReference] = useState('');

  const filteredBills = useMemo(() => {
    if (activeTab === 'ALL') return patientBilling;
    return patientBilling.filter((bill) => bill.status.toUpperCase() === activeTab);
  }, [activeTab]);

  const pendingTotal = patientBilling
    .filter((bill) => bill.status === 'Pending')
    .reduce((sum, bill) => sum + bill.amount, 0);

  return (
    <Stack spacing={2.5} sx={{ px: 1, pb: 4 }}>
      <MainCard sx={{ borderRadius: 4, border: 'none', bgcolor: 'primary.lighter' }}>
        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
          Outstanding balance
        </Typography>
        <Typography variant="h3" sx={{ mt: 1, fontWeight: 800, color: 'primary.main' }}>
          UGX {pendingTotal.toLocaleString()}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Billing updates appear here while the new payment hooks are being prepared.
        </Typography>
      </MainCard>

      <Alert severity="info" sx={{ borderRadius: 3 }}>
        Temporary static billing view active. We kept the screen ready for your new hook wiring.
      </Alert>

      <MainCard sx={{ borderRadius: 4 }}>
        <Stack spacing={2}>
          <TextField
            label="Payment reference"
            placeholder="Enter receipt or wallet reference"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
          />
          <Button variant="contained" disabled={!reference.trim()}>
            Save Reference
          </Button>
        </Stack>
      </MainCard>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)} variant="fullWidth">
          <Tab value="ALL" label="All" />
          <Tab value="PAID" label="Paid" />
          <Tab value="PENDING" label="Pending" />
        </Tabs>
      </Box>

      <Stack spacing={1.5}>
        {filteredBills.map((bill) => (
          <MainCard key={bill.id} sx={{ borderRadius: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2}>
              <Box>
                <Typography fontWeight={700}>{bill.item}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Invoice {bill.id} | {bill.date}
                </Typography>
              </Box>
              <Chip label={bill.status} color={bill.status === 'Paid' ? 'success' : 'warning'} size="small" />
            </Box>
            <Typography variant="h5" sx={{ mt: 2, fontWeight: 800 }}>
              UGX {bill.amount.toLocaleString()}
            </Typography>
          </MainCard>
        ))}
      </Stack>
    </Stack>
  );
}
