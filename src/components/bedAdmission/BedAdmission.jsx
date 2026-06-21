import { useEffect, useMemo, useState } from 'react';
import { message } from 'antd';

// material-ui
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import StepConnector, { stepConnectorClasses } from '@mui/material/StepConnector';
import { alpha, styled, useTheme } from '@mui/material/styles';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';

// icons
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import LogoutOutlined from '@ant-design/icons/LogoutOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import MedicineBoxOutlined from '@ant-design/icons/MedicineBoxOutlined';

import {
  useBedAdmissionsByHospital,
  useConfirmBedAdmission,
  useDischargeBedAdmission,
  useMarkBedAdmissionArrived,
  useReserveBedAdmission
} from 'hooks/useBedAdmissions';
import { useHospitals } from 'hooks/useHospitals';

// ==============================|| CONSTANTS ||============================== //

const BED_TYPES = [
  { value: 'ICU', label: 'ICU', color: '#dc2626' },
  { value: 'GENERAL', label: 'General Ward', color: '#059669' },
  { value: 'PRIVATE', label: 'Private Room', color: '#2563eb' },
  { value: 'EMERGENCY', label: 'Emergency', color: '#d97706' },
  { value: 'MATERNITY', label: 'Maternity', color: '#7c3aed' }
];

const STATUS_STEPS = [
  { key: 'RESERVED', label: 'Reserved', description: 'Bed held for patient' },
  { key: 'ARRIVED', label: 'Arrived', description: 'Patient checked in' },
  { key: 'ADMITTED', label: 'Admitted', description: 'Under care' },
  { key: 'DISCHARGED', label: 'Discharged', description: 'Released' }
];

const STATUS_META = {
  RESERVED: { tone: '#2563eb', bg: alpha('#2563eb', 0.06), border: alpha('#2563eb', 0.15), icon: <ClockCircleOutlined /> },
  ARRIVED: { tone: '#d97706', bg: alpha('#d97706', 0.06), border: alpha('#d97706', 0.15), icon: <UserOutlined /> },
  ADMITTED: { tone: '#059669', bg: alpha('#059669', 0.06), border: alpha('#059669', 0.15), icon: <CheckCircleOutlined /> },
  DISCHARGED: { tone: '#6b7280', bg: alpha('#6b7280', 0.06), border: alpha('#6b7280', 0.15), icon: <LogoutOutlined /> }
};

// ==============================|| STYLED COMPONENTS ||============================== //

const StatusStepConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: { top: 16 },
  [`&.${stepConnectorClasses.active}`]: { [`& .${stepConnectorClasses.line}`]: { borderColor: '#059669' } },
  [`&.${stepConnectorClasses.completed}`]: { [`& .${stepConnectorClasses.line}`]: { borderColor: '#059669' } },
  [`& .${stepConnectorClasses.line}`]: { borderColor: alpha(theme.palette.divider, 0.5), borderTopWidth: 2 }
}));

// ==============================|| HELPERS ||============================== //

function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getStepIndex(status) {
  return STATUS_STEPS.findIndex((s) => s.key === status);
}

function getBedTypeMeta(type) {
  return BED_TYPES.find((t) => t.value === type) || BED_TYPES[1];
}

function getItemsFromPayload(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function getHospitalName(hospital) {
  return hospital?.name || hospital?.hospitalName || hospital?.displayName || hospital?.title || hospital?.id || 'Hospital';
}

function normalizeAdmission(admission, hospitalName) {
  return {
    ...admission,
    hospitalName: admission?.hospitalName || hospitalName,
    patientName: admission?.patientName || admission?.patientFullName || 'Patient',
    patientAge: admission?.patientAge || admission?.age || 'N/A',
    type: admission?.type || admission?.bedType || 'GENERAL',
    status: admission?.status || 'RESERVED',
    reservedAt: admission?.reservedAt || admission?.createdAt || null,
    arrivedAt: admission?.arrivedAt || null,
    admittedAt: admission?.admittedAt || null,
    dischargedAt: admission?.dischargedAt || null,
    bedNumber: admission?.bedNumber || admission?.bed?.bedNumber || 'Pending'
  };
}

// ==============================|| MOCK DATA ||============================== //

const MOCK_ADMISSIONS = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    hospitalId: '550e8400-e29b-41d4-a716-446655440001',
    hospitalName: 'Central General Hospital',
    patientId: '550e8400-e29b-41d4-a716-446655440002',
    patientName: 'John Doe',
    patientAge: 34,
    type: 'ICU',
    status: 'ADMITTED',
    reservedAt: '2026-06-18T09:30:00Z',
    arrivedAt: '2026-06-18T10:15:00Z',
    admittedAt: '2026-06-18T10:45:00Z',
    dischargedAt: null,
    bedNumber: 'ICU-204'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440010',
    hospitalId: '550e8400-e29b-41d4-a716-446655440001',
    hospitalName: 'Central General Hospital',
    patientId: '550e8400-e29b-41d4-a716-446655440012',
    patientName: 'Sarah Kim',
    patientAge: 28,
    type: 'MATERNITY',
    status: 'RESERVED',
    reservedAt: '2026-06-20T14:00:00Z',
    arrivedAt: null,
    admittedAt: null,
    dischargedAt: null,
    bedNumber: 'MAT-105'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440020',
    hospitalId: '550e8400-e29b-41d4-a716-446655440003',
    hospitalName: 'Metro Medical Center',
    patientId: '550e8400-e29b-41d4-a716-446655440022',
    patientName: 'Robert Chen',
    patientAge: 56,
    type: 'GENERAL',
    status: 'ARRIVED',
    reservedAt: '2026-06-19T08:00:00Z',
    arrivedAt: '2026-06-20T09:30:00Z',
    admittedAt: null,
    dischargedAt: null,
    bedNumber: 'GW-312'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440030',
    hospitalId: '550e8400-e29b-41d4-a716-446655440001',
    hospitalName: 'Central General Hospital',
    patientId: '550e8400-e29b-41d4-a716-446655440032',
    patientName: 'Emily Watson',
    patientAge: 67,
    type: 'PRIVATE',
    status: 'DISCHARGED',
    reservedAt: '2026-06-10T11:00:00Z',
    arrivedAt: '2026-06-10T11:30:00Z',
    admittedAt: '2026-06-10T12:00:00Z',
    dischargedAt: '2026-06-18T16:00:00Z',
    bedNumber: 'PR-401'
  }
];

// ==============================|| COMPONENTS ||============================== //

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.RESERVED;
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.5,
        py: 0.5,
        borderRadius: 0.5,
        backgroundColor: meta.bg,
        border: '1px solid',
        borderColor: meta.border
      }}
    >
      <Box sx={{ color: meta.tone, fontSize: 12, display: 'flex', alignItems: 'center' }}>{meta.icon}</Box>
      <Typography
        variant="caption"
        fontWeight={700}
        fontSize="0.7rem"
        sx={{ color: meta.tone, textTransform: 'uppercase', letterSpacing: 0.5 }}
      >
        {status}
      </Typography>
    </Box>
  );
}

function AdmissionStepper({ status }) {
  const activeStep = getStepIndex(status);
  return (
    <Stepper alternativeLabel activeStep={activeStep} connector={<StatusStepConnector />} sx={{ py: 2 }}>
      {STATUS_STEPS.map((step) => (
        <Step key={step.key} completed={getStepIndex(status) > getStepIndex(step.key)}>
          <StepLabel
            StepIconProps={{
              sx: {
                '& .MuiStepIcon-root': {
                  color: alpha('#9ca3af', 0.3),
                  '&.Mui-active': { color: STATUS_META[step.key]?.tone || '#2563eb' },
                  '&.Mui-completed': { color: '#059669' }
                }
              }
            }}
          >
            <Typography variant="caption" fontWeight={600} fontSize="0.7rem" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {step.label}
            </Typography>
          </StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}

function StatCard({ label, value, subtext, tone }) {
  return (
    <Paper
      sx={{
        p: 2.5,
        borderRadius: 0.5,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper'
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        fontSize="0.7rem"
        fontWeight={600}
        sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
      >
        {label}
      </Typography>
      <Typography variant="h4" fontWeight={700} fontSize="1.75rem" mt={0.5} sx={{ color: tone || 'text.primary' }}>
        {value}
      </Typography>
      {subtext && (
        <Typography variant="caption" color="text.secondary" fontSize="0.75rem" mt={0.5}>
          {subtext}
        </Typography>
      )}
    </Paper>
  );
}

function TimelineEvent({ label, time, active }) {
  return (
    <Stack direction="row" spacing={2} alignItems="flex-start">
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          mt: 0.75,
          backgroundColor: active ? '#059669' : alpha('#9ca3af', 0.4),
          flexShrink: 0
        }}
      />
      <Stack spacing={0.25}>
        <Typography variant="body2" fontWeight={600} fontSize="0.875rem">
          {label}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
          {formatDate(time)}
        </Typography>
      </Stack>
    </Stack>
  );
}

// ==============================|| PAGE ||============================== //

export default function BedAdmissionDashboard() {
  const theme = useTheme();
  const [hospitalId, setHospitalId] = useState('');
  const [reserveOpen, setReserveOpen] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const [reserveForm, setReserveForm] = useState({
    hospitalId: '',
    patientId: '',
    type: 'GENERAL'
  });

  const {
    data: hospitalsData,
    isLoading: hospitalsLoading,
    isError: hospitalsError,
    error: hospitalsErrorValue
  } = useHospitals({
    page: 0,
    size: 100,
    sort: 'name,asc'
  });
  const {
    data: admissionsData,
    isLoading: admissionsLoading,
    isError: admissionsError,
    error: admissionsErrorValue
  } = useBedAdmissionsByHospital(hospitalId, {
    page: 0,
    size: 200,
    sort: 'reservedAt,desc'
  });
  const reserveAdmission = useReserveBedAdmission();
  const markArrived = useMarkBedAdmissionArrived();
  const confirmAdmission = useConfirmBedAdmission();
  const dischargeAdmission = useDischargeBedAdmission();

  const hospitals = useMemo(() => getItemsFromPayload(hospitalsData), [hospitalsData]);
  const hospitalOptions = useMemo(
    () =>
      hospitals
        .map((hospital) => ({
          id: hospital?.id || hospital?.hospitalId,
          name: getHospitalName(hospital)
        }))
        .filter((hospital) => hospital.id),
    [hospitals]
  );

  useEffect(() => {
    if (!hospitalId && hospitalOptions.length > 0) {
      const nextHospitalId = hospitalOptions[0].id;
      setHospitalId(nextHospitalId);
      setReserveForm((current) => ({ ...current, hospitalId: current.hospitalId || nextHospitalId }));
    }
  }, [hospitalId, hospitalOptions]);

  const hospitalName = useMemo(
    () => hospitalOptions.find((option) => option.id === hospitalId)?.name || 'Selected Hospital',
    [hospitalId, hospitalOptions]
  );

  const admissions = useMemo(() => {
    const apiAdmissions = getItemsFromPayload(admissionsData);
    return (apiAdmissions.length ? apiAdmissions : MOCK_ADMISSIONS.filter((admission) => admission.hospitalId === hospitalId)).map(
      (admission) => normalizeAdmission(admission, hospitalName)
    );
  }, [admissionsData, hospitalId, hospitalName]);

  const filteredAdmissions = useMemo(() => {
    if (filterStatus === 'ALL') return admissions;
    return admissions.filter((a) => a.status === filterStatus);
  }, [admissions, filterStatus]);

  const stats = useMemo(() => {
    const total = admissions.length;
    const occupied = admissions.filter((a) => a.status === 'ADMITTED').length;
    const reserved = admissions.filter((a) => a.status === 'RESERVED').length;
    const discharged = admissions.filter((a) => a.status === 'DISCHARGED').length;
    const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;
    return { total, occupied, reserved, discharged, occupancyRate };
  }, [admissions]);

  const handleReserve = async () => {
    try {
      await reserveAdmission.mutateAsync({
        hospitalId: reserveForm.hospitalId || hospitalId,
        patientId: reserveForm.patientId,
        type: reserveForm.type
      });

      message.success('Bed reserved successfully');
      setReserveOpen(false);
      setReserveForm({ hospitalId, patientId: '', type: 'GENERAL' });
    } catch (error) {
      message.error(error?.response?.data?.message || 'Failed to reserve bed');
    }
  };

  const handleAction = async (admission, action) => {
    try {
      if (action === 'arrive') await markArrived.mutateAsync(admission.id);
      if (action === 'admit') await confirmAdmission.mutateAsync(admission.id);
      if (action === 'discharge') await dischargeAdmission.mutateAsync(admission.id);

      message.success('Admission updated successfully');
      setSelectedAdmission(null);
    } catch (error) {
      message.error(error?.response?.data?.message || 'Failed to update admission');
    }
  };

  const getNextAction = (status) => {
    switch (status) {
      case 'RESERVED':
        return { key: 'arrive', label: 'Mark Arrived', icon: <UserOutlined />, color: '#d97706' };
      case 'ARRIVED':
        return { key: 'admit', label: 'Confirm Admit', icon: <CheckCircleOutlined />, color: '#059669' };
      case 'ADMITTED':
        return { key: 'discharge', label: 'Discharge', icon: <LogoutOutlined />, color: '#6b7280' };
      default:
        return null;
    }
  };

  return (
    <Grid container spacing={2}>
      {/* HEADER */}
      <Grid size={12}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems="center" spacing={2}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: alpha('#2563eb', 0.08),
                border: '1px solid',
                borderColor: alpha('#2563eb', 0.15)
              }}
            >
              <MedicineBoxOutlined style={{ color: '#2563eb', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700} fontSize="1.25rem">
                Bed Admissions
              </Typography>
              <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                Hospital bed management and patient flow
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 220 }}>
              <InputLabel>Hospital</InputLabel>
              <Select
                value={hospitalId}
                label="Hospital"
                onChange={(event) => {
                  const nextHospitalId = event.target.value;
                  setHospitalId(nextHospitalId);
                  setReserveForm((current) => ({ ...current, hospitalId: nextHospitalId }));
                }}
                sx={{ borderRadius: 0.5 }}
              >
                {hospitalOptions.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<PlusOutlined />}
              onClick={() => setReserveOpen(true)}
              sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}
            >
              Reserve Bed
            </Button>
          </Stack>
        </Stack>
      </Grid>

      {/* STATS */}
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Total Admissions" value={stats.total} subtext="All time" />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Currently Admitted" value={stats.occupied} tone="#059669" subtext={`${stats.occupancyRate}% occupancy`} />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Reserved" value={stats.reserved} tone="#2563eb" subtext="Awaiting arrival" />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Discharged" value={stats.discharged} tone="#6b7280" subtext="This month" />
      </Grid>

      {/* FILTERS + LIST */}
      <Grid size={12}>
        <Paper
          sx={{
            borderRadius: 0.5,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden'
          }}
        >
          {(hospitalsError || admissionsError) && (
            <Alert severity="error" sx={{ m: 2 }}>
              {hospitalsErrorValue?.response?.data?.message ||
                admissionsErrorValue?.response?.data?.message ||
                'Failed to load bed admission data.'}
            </Alert>
          )}

          {(hospitalsLoading || admissionsLoading) && <LinearProgress />}

          {/* Toolbar */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1.5}
            sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <Typography variant="h6" fontWeight={600} fontSize="1rem">
              Active Admissions
            </Typography>
            <Stack direction="row" spacing={1}>
              {['ALL', 'RESERVED', 'ARRIVED', 'ADMITTED', 'DISCHARGED'].map((s) => (
                <Button
                  key={s}
                  size="small"
                  variant={filterStatus === s ? 'contained' : 'outlined'}
                  onClick={() => setFilterStatus(s)}
                  sx={{
                    borderRadius: 0.5,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    minWidth: 0,
                    px: 1.5
                  }}
                >
                  {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
                </Button>
              ))}
            </Stack>
          </Stack>

          {/* Table Header */}
          <Stack
            direction="row"
            spacing={2}
            sx={{
              px: 3,
              py: 1.5,
              backgroundColor: alpha(theme.palette.grey[50], 0.5),
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography
              variant="caption"
              fontWeight={700}
              fontSize="0.7rem"
              sx={{ width: 200, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
            >
              Patient
            </Typography>
            <Typography
              variant="caption"
              fontWeight={700}
              fontSize="0.7rem"
              sx={{ width: 120, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
            >
              Bed
            </Typography>
            <Typography
              variant="caption"
              fontWeight={700}
              fontSize="0.7rem"
              sx={{ width: 100, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
            >
              Type
            </Typography>
            <Typography
              variant="caption"
              fontWeight={700}
              fontSize="0.7rem"
              sx={{ width: 120, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
            >
              Status
            </Typography>
            <Typography
              variant="caption"
              fontWeight={700}
              fontSize="0.7rem"
              sx={{ flex: 1, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
            >
              Progress
            </Typography>
            <Typography
              variant="caption"
              fontWeight={700}
              fontSize="0.7rem"
              sx={{ width: 140, textAlign: 'right', textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
            >
              Action
            </Typography>
          </Stack>

          {/* Rows */}
          {filteredAdmissions.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No admissions found
              </Typography>
            </Box>
          ) : (
            filteredAdmissions.map((admission) => {
              const bedMeta = getBedTypeMeta(admission.type);
              const nextAction = getNextAction(admission.status);
              const stepIndex = getStepIndex(admission.status);

              return (
                <Stack
                  key={admission.id}
                  direction="row"
                  spacing={2}
                  alignItems="center"
                  sx={{
                    px: 3,
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:hover': { backgroundColor: alpha(theme.palette.grey[50], 0.3) },
                    transition: 'background-color 0.15s',
                    cursor: 'pointer'
                  }}
                  onClick={() => setSelectedAdmission(admission)}
                >
                  {/* Patient */}
                  <Box sx={{ width: 200, minWidth: 0 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar sx={{ width: 32, height: 32, borderRadius: 0.5, bgcolor: 'grey.200', fontSize: '0.75rem', fontWeight: 600 }}>
                        {admission.patientName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} fontSize="0.875rem" noWrap>
                          {admission.patientName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                          {admission.patientAge} yrs • {admission.hospitalName}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>

                  {/* Bed */}
                  <Box sx={{ width: 120, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} fontSize="0.875rem" fontFamily="monospace">
                      {admission.bedNumber}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                      {formatDate(admission.reservedAt)}
                    </Typography>
                  </Box>

                  {/* Type */}
                  <Box sx={{ width: 100 }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        px: 1,
                        py: 0.25,
                        borderRadius: 0.5,
                        backgroundColor: alpha(bedMeta.color, 0.08),
                        border: '1px solid',
                        borderColor: alpha(bedMeta.color, 0.15)
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        fontSize="0.65rem"
                        sx={{ color: bedMeta.color, textTransform: 'uppercase', letterSpacing: 0.5 }}
                      >
                        {bedMeta.label}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Status */}
                  <Box sx={{ width: 120 }}>
                    <StatusBadge status={admission.status} />
                  </Box>

                  {/* Progress */}
                  <Box sx={{ flex: 1, pr: 2 }}>
                    <Stack spacing={0.5}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary" fontSize="0.7rem">
                          {STATUS_STEPS[stepIndex]?.description || 'Complete'}
                        </Typography>
                        <Typography variant="caption" fontWeight={600} fontSize="0.7rem">
                          {stepIndex + 1}/{STATUS_STEPS.length}
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={((stepIndex + 1) / STATUS_STEPS.length) * 100}
                        sx={{
                          height: 4,
                          borderRadius: 0.25,
                          backgroundColor: alpha(theme.palette.divider, 0.3),
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: admission.status === 'DISCHARGED' ? '#6b7280' : '#059669',
                            borderRadius: 0.25
                          }
                        }}
                      />
                    </Stack>
                  </Box>

                  {/* Action */}
                  <Box sx={{ width: 140, textAlign: 'right' }}>
                    {nextAction ? (
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAction(admission, nextAction.key);
                        }}
                        sx={{
                          borderRadius: 0.5,
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          borderColor: nextAction.color,
                          color: nextAction.color,
                          '&:hover': {
                            borderColor: nextAction.color,
                            backgroundColor: alpha(nextAction.color, 0.04)
                          }
                        }}
                      >
                        {nextAction.label}
                      </Button>
                    ) : (
                      <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                        Completed
                      </Typography>
                    )}
                  </Box>
                </Stack>
              );
            })
          )}
        </Paper>
      </Grid>

      {/* RESERVE DIALOG */}
      <Dialog open={reserveOpen} onClose={() => setReserveOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 0.5 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.125rem', pb: 1 }}>Reserve Bed</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Hospital ID"
              value={reserveForm.hospitalId}
              onChange={(e) => setReserveForm({ ...reserveForm, hospitalId: e.target.value })}
              placeholder="550e8400-e29b-41d4-a716-446655440001"
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
            />
            <TextField
              fullWidth
              label="Patient ID"
              value={reserveForm.patientId}
              onChange={(e) => setReserveForm({ ...reserveForm, patientId: e.target.value })}
              placeholder="550e8400-e29b-41d4-a716-446655440002"
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
            />
            <FormControl fullWidth size="small">
              <InputLabel>Bed Type</InputLabel>
              <Select
                value={reserveForm.type}
                label="Bed Type"
                onChange={(e) => setReserveForm({ ...reserveForm, type: e.target.value })}
                sx={{ borderRadius: 0.5 }}
              >
                {BED_TYPES.map((t) => (
                  <MenuItem key={t.value} value={t.value}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ width: 8, height: 8, borderRadius: 0.5, backgroundColor: t.color }} />
                      <Typography variant="body2">{t.label}</Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setReserveOpen(false)} sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleReserve} sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}>
            Reserve
          </Button>
        </DialogActions>
      </Dialog>

      {/* DETAIL DRAWER / DIALOG */}
      <Dialog
        open={!!selectedAdmission}
        onClose={() => setSelectedAdmission(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 0.5, minHeight: '60vh' } }}
      >
        {selectedAdmission && (
          <>
            <DialogTitle sx={{ pb: 0 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Stack spacing={0.5}>
                  <Typography variant="h6" fontWeight={700} fontSize="1.125rem">
                    Admission #{String(selectedAdmission.id).slice(0, 8)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                    {selectedAdmission.hospitalName}
                  </Typography>
                </Stack>
                <StatusBadge status={selectedAdmission.status} />
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={3} sx={{ pt: 2 }}>
                {/* Stepper */}
                <AdmissionStepper status={selectedAdmission.status} />

                {/* Patient Info */}
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2.5, borderRadius: 0.5, border: '1px solid', borderColor: 'divider' }}>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        fontSize="0.7rem"
                        sx={{ textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                      >
                        Patient
                      </Typography>
                      <Stack direction="row" spacing={2} alignItems="center" mt={1.5}>
                        <Avatar sx={{ width: 48, height: 48, borderRadius: 0.5, bgcolor: 'grey.200', fontWeight: 700 }}>
                          {selectedAdmission.patientName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </Avatar>
                        <Box>
                          <Typography variant="body1" fontWeight={600}>
                            {selectedAdmission.patientName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                            {selectedAdmission.patientAge} years old • ID: {String(selectedAdmission.patientId).slice(0, 8)}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2.5, borderRadius: 0.5, border: '1px solid', borderColor: 'divider' }}>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        fontSize="0.7rem"
                        sx={{ textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                      >
                        Bed Assignment
                      </Typography>
                      <Stack spacing={1} mt={1.5}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary" fontSize="0.875rem">
                            Bed Number
                          </Typography>
                          <Typography variant="body2" fontWeight={600} fontSize="0.875rem" fontFamily="monospace">
                            {selectedAdmission.bedNumber}
                          </Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary" fontSize="0.875rem">
                            Type
                          </Typography>
                          <Box
                            sx={{
                              display: 'inline-flex',
                              px: 1,
                              py: 0.25,
                              borderRadius: 0.5,
                              backgroundColor: alpha(getBedTypeMeta(selectedAdmission.type).color, 0.08),
                              border: '1px solid',
                              borderColor: alpha(getBedTypeMeta(selectedAdmission.type).color, 0.15)
                            }}
                          >
                            <Typography
                              variant="caption"
                              fontWeight={700}
                              fontSize="0.65rem"
                              sx={{ color: getBedTypeMeta(selectedAdmission.type).color, textTransform: 'uppercase' }}
                            >
                              {getBedTypeMeta(selectedAdmission.type).label}
                            </Typography>
                          </Box>
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>
                </Grid>

                {/* Timeline */}
                <Paper sx={{ p: 2.5, borderRadius: 0.5, border: '1px solid', borderColor: 'divider' }}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    fontSize="0.7rem"
                    sx={{ textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                  >
                    Event Timeline
                  </Typography>
                  <Stack spacing={2} mt={2} pl={1}>
                    <TimelineEvent label="Bed Reserved" time={selectedAdmission.reservedAt} active={true} />
                    <TimelineEvent label="Patient Arrived" time={selectedAdmission.arrivedAt} active={!!selectedAdmission.arrivedAt} />
                    <TimelineEvent
                      label="Admission Confirmed"
                      time={selectedAdmission.admittedAt}
                      active={!!selectedAdmission.admittedAt}
                    />
                    <TimelineEvent label="Discharged" time={selectedAdmission.dischargedAt} active={!!selectedAdmission.dischargedAt} />
                  </Stack>
                </Paper>

                {/* Action Bar */}
                {getNextAction(selectedAdmission.status) && (
                  <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                    <Button
                      variant="outlined"
                      onClick={() => setSelectedAdmission(null)}
                      sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}
                    >
                      Close
                    </Button>
                    <Button
                      variant="contained"
                      onClick={() => handleAction(selectedAdmission, getNextAction(selectedAdmission.status).key)}
                      sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}
                    >
                      {getNextAction(selectedAdmission.status).label}
                    </Button>
                  </Stack>
                )}
              </Stack>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Grid>
  );
}
