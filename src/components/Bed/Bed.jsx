import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { message } from 'antd';

// material-ui
import Alert from '@mui/material/Alert';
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
import Pagination from '@mui/material/Pagination';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Badge from '@mui/material/Badge';
import { alpha, useTheme } from '@mui/material/styles';

// icons
import DatabaseOutlined from '@ant-design/icons/DatabaseOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import ApartmentOutlined from '@ant-design/icons/ApartmentOutlined';

import { useCreateBeds, useBedsByHospital, useUpdateHospitalBed } from 'hooks/useBeds';
import { useHospitals } from 'hooks/useHospitals';

// ==============================|| CONSTANTS ||============================== //

const BED_TYPES = [
  { value: 'ICU', label: 'ICU', color: '#dc2626', short: 'ICU' },
  { value: 'GENERAL', label: 'General Ward', color: '#059669', short: 'GW' },
  { value: 'PRIVATE', label: 'Private Room', color: '#2563eb', short: 'PR' },
  { value: 'EMERGENCY', label: 'Emergency', color: '#d97706', short: 'ER' },
  { value: 'MATERNITY', label: 'Maternity', color: '#7c3aed', short: 'MAT' }
];

const BED_STATUS = {
  AVAILABLE: { label: 'Available', tone: '#059669', bg: alpha('#059669', 0.06), border: alpha('#059669', 0.15) },
  OCCUPIED: { label: 'Occupied', tone: '#dc2626', bg: alpha('#dc2626', 0.06), border: alpha('#dc2626', 0.15) },
  MAINTENANCE: { label: 'Maintenance', tone: '#d97706', bg: alpha('#d97706', 0.06), border: alpha('#d97706', 0.15) },
  RESERVED: { label: 'Reserved', tone: '#2563eb', bg: alpha('#2563eb', 0.06), border: alpha('#2563eb', 0.15) }
};

// ==============================|| MOCK DATA ||============================== //

const MOCK_BEDS = [
  {
    id: 'bed-001',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'ICU-101',
    type: 'ICU',
    status: 'OCCUPIED',
    floor: '3F',
    wing: 'North'
  },
  {
    id: 'bed-002',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'ICU-102',
    type: 'ICU',
    status: 'AVAILABLE',
    floor: '3F',
    wing: 'North'
  },
  {
    id: 'bed-003',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'GW-201',
    type: 'GENERAL',
    status: 'AVAILABLE',
    floor: '2F',
    wing: 'East'
  },
  {
    id: 'bed-004',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'GW-202',
    type: 'GENERAL',
    status: 'OCCUPIED',
    floor: '2F',
    wing: 'East'
  },
  {
    id: 'bed-005',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'PR-401',
    type: 'PRIVATE',
    status: 'AVAILABLE',
    floor: '4F',
    wing: 'West'
  },
  {
    id: 'bed-006',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'ER-001',
    type: 'EMERGENCY',
    status: 'AVAILABLE',
    floor: '1F',
    wing: 'South'
  },
  {
    id: 'bed-007',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'MAT-105',
    type: 'MATERNITY',
    status: 'RESERVED',
    floor: '2F',
    wing: 'North'
  },
  {
    id: 'bed-008',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    bedNumber: 'ICU-103',
    type: 'ICU',
    status: 'MAINTENANCE',
    floor: '3F',
    wing: 'North'
  },
  {
    id: 'bed-009',
    hospitalId: 'hosp-002',
    hospitalName: 'Metro Medical Center',
    bedNumber: 'ICU-201',
    type: 'ICU',
    status: 'AVAILABLE',
    floor: '2F',
    wing: 'East'
  },
  {
    id: 'bed-010',
    hospitalId: 'hosp-002',
    hospitalName: 'Metro Medical Center',
    bedNumber: 'GW-301',
    type: 'GENERAL',
    status: 'OCCUPIED',
    floor: '3F',
    wing: 'West'
  },
  {
    id: 'bed-011',
    hospitalId: 'hosp-002',
    hospitalName: 'Metro Medical Center',
    bedNumber: 'PR-501',
    type: 'PRIVATE',
    status: 'AVAILABLE',
    floor: '5F',
    wing: 'North'
  },
  {
    id: 'bed-012',
    hospitalId: 'hosp-002',
    hospitalName: 'Metro Medical Center',
    bedNumber: 'ER-101',
    type: 'EMERGENCY',
    status: 'AVAILABLE',
    floor: '1F',
    wing: 'South'
  }
];

const MOCK_CAPACITY = {
  'hosp-001': {
    ICU: { total: 5, available: 2 },
    GENERAL: { total: 20, available: 15 },
    PRIVATE: { total: 8, available: 6 },
    EMERGENCY: { total: 4, available: 3 },
    MATERNITY: { total: 6, available: 4 }
  },
  'hosp-002': {
    ICU: { total: 3, available: 2 },
    GENERAL: { total: 30, available: 22 },
    PRIVATE: { total: 10, available: 8 },
    EMERGENCY: { total: 6, available: 5 },
    MATERNITY: { total: 8, available: 6 }
  }
};

// ==============================|| HELPERS ||============================== //

function getTypeMeta(type) {
  return BED_TYPES.find((t) => t.value === type) || BED_TYPES[1];
}

function getStatusMeta(status) {
  return BED_STATUS[status] || BED_STATUS.AVAILABLE;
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

function normalizeBed(bed, hospitalName) {
  return {
    ...bed,
    hospitalName: bed?.hospitalName || hospitalName,
    type: bed?.type || bed?.bedType || 'GENERAL',
    status: bed?.status || 'AVAILABLE',
    floor: bed?.floor || bed?.floorNumber || bed?.level || 'N/A',
    wing: bed?.wing || bed?.ward || bed?.section || 'N/A',
    bedNumber: bed?.bedNumber || bed?.number || 'N/A'
  };
}

// ==============================|| COMPONENTS ||============================== //

function StatusBadge({ status }) {
  const meta = getStatusMeta(status);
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
      <Box
        sx={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: meta.tone
        }}
      />
      <Typography
        variant="caption"
        fontWeight={700}
        fontSize="0.7rem"
        sx={{ color: meta.tone, textTransform: 'uppercase', letterSpacing: 0.5 }}
      >
        {meta.label}
      </Typography>
    </Box>
  );
}

function CapacityBar({ label, total, available, color }) {
  const pct = total > 0 ? Math.round((available / total) * 100) : 0;
  const used = total - available;
  return (
    <Stack spacing={1}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="body2" fontWeight={600} fontSize="0.875rem">
          {label}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="caption" fontWeight={700} fontSize="0.75rem" sx={{ color }}>
            {available}/{total}
          </Typography>
          <Typography variant="caption" fontSize="0.7rem" color="text.secondary">
            ({pct}% free)
          </Typography>
        </Stack>
      </Stack>
      <Box sx={{ position: 'relative', height: 6, borderRadius: 0.25, backgroundColor: alpha(color, 0.1), overflow: 'hidden' }}>
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: `${pct}%`,
            backgroundColor: color,
            borderRadius: 0.25,
            transition: 'width 0.5s ease'
          }}
        />
      </Box>
      <Typography variant="caption" fontSize="0.7rem" color="text.secondary">
        {used} occupied
      </Typography>
    </Stack>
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

// ==============================|| PAGE ||============================== //

export default function BedInventoryDashboard() {
  const theme = useTheme();
  const { hospitalId: urlHospitalId } = useParams();
  const [hospitalId, setHospitalId] = useState(urlHospitalId || '');
  const [page, setPage] = useState(1);
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [editBed, setEditBed] = useState(null);

  const [createForm, setCreateForm] = useState({
    quantity: 1,
    type: 'GENERAL',
    floor: '',
    wing: ''
  });

  const actorId = localStorage.getItem('userId');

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
    data: bedsData,
    isLoading: bedsLoading,
    isError: bedsError,
    error: bedsErrorValue
  } = useBedsByHospital(hospitalId, {
    page: 0,
    size: 200,
    sort: 'bedNumber,asc'
  });
  const createBeds = useCreateBeds();
  const updateBed = useUpdateHospitalBed();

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
    if (urlHospitalId) {
      setHospitalId(urlHospitalId);
      return;
    }

    if (!hospitalId && hospitalOptions.length > 0) {
      setHospitalId(hospitalOptions[0].id);
    }
  }, [urlHospitalId, hospitalId, hospitalOptions]);

  const hospitalName = useMemo(
    () => hospitalOptions.find((option) => option.id === hospitalId)?.name || 'Selected Hospital',
    [hospitalId, hospitalOptions]
  );

  const hospitalBeds = useMemo(() => {
    const apiBeds = getItemsFromPayload(bedsData);
    return (apiBeds.length ? apiBeds : MOCK_BEDS.filter((bed) => bed.hospitalId === hospitalId)).map((bed) =>
      normalizeBed(bed, hospitalName)
    );
  }, [bedsData, hospitalId, hospitalName]);

  const filteredBeds = useMemo(() => {
    let result = hospitalBeds;
    if (filterType !== 'ALL') result = result.filter((b) => b.type === filterType);
    if (filterStatus !== 'ALL') result = result.filter((b) => b.status === filterStatus);
    if (searchQuery) result = result.filter((b) => b.bedNumber.toLowerCase().includes(searchQuery.toLowerCase()));
    return result;
  }, [hospitalBeds, filterType, filterStatus, searchQuery]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredBeds.length / pageSize));
  const paginatedBeds = filteredBeds.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [hospitalId, filterType, filterStatus, searchQuery]);

  const stats = useMemo(() => {
    const total = hospitalBeds.length;
    const available = hospitalBeds.filter((b) => b.status === 'AVAILABLE').length;
    const occupied = hospitalBeds.filter((b) => b.status === 'OCCUPIED').length;
    const maintenance = hospitalBeds.filter((b) => b.status === 'MAINTENANCE').length;
    const utilization = total > 0 ? Math.round((occupied / total) * 100) : 0;
    return { total, available, occupied, maintenance, utilization };
  }, [hospitalBeds]);

  const capacity = useMemo(() => {
    const derived = BED_TYPES.reduce((acc, type) => {
      const matchingBeds = hospitalBeds.filter((bed) => bed.type === type.value);
      acc[type.value] = {
        total: matchingBeds.length,
        available: matchingBeds.filter((bed) => bed.status === 'AVAILABLE').length
      };
      return acc;
    }, {});

    return Object.values(derived).some((item) => item.total > 0) ? derived : MOCK_CAPACITY[hospitalId] || {};
  }, [hospitalBeds, hospitalId]);

  const handleCreate = async () => {
    if (!hospitalId) {
      message.error('Select a hospital first');
      return;
    }

    try {
      await createBeds.mutateAsync({
        hospitalId,
        payload: {
          quantity: createForm.quantity,
          type: createForm.type,
          floor: createForm.floor,
          wing: createForm.wing
        }
      });

      message.success('Beds created successfully');
      setCreateOpen(false);
      setCreateForm({ quantity: 1, type: 'GENERAL', floor: '', wing: '' });
    } catch (error) {
      message.error(error?.response?.data?.message || 'Failed to create beds');
    }
  };

  const handleUpdate = async () => {
    if (!editBed) return;

    try {
      await updateBed.mutateAsync({
        hospitalId,
        bedId: editBed.id,
        actorId,
        payload: {
          status: editBed.status,
          floor: editBed.floor,
          wing: editBed.wing
        }
      });

      message.success('Bed updated successfully');
      setEditBed(null);
    } catch (error) {
      message.error(error?.response?.data?.message || 'Failed to update bed');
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
              <DatabaseOutlined style={{ color: '#2563eb', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700} fontSize="1.25rem">
                Bed Inventory
              </Typography>
              <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                Manage hospital bed capacity and assignments
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <Select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                displayEmpty
                sx={{ borderRadius: 0.5, fontSize: '0.875rem' }}
                renderValue={(v) => (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ApartmentOutlined style={{ fontSize: 16, color: '#6b7280' }} />
                    <Typography variant="body2" fontWeight={600}>
                      {hospitalOptions.find((option) => option.id === v)?.name || 'Select hospital'}
                    </Typography>
                  </Stack>
                )}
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
              onClick={() => setCreateOpen(true)}
              sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}
            >
              Add Beds
            </Button>
          </Stack>
        </Stack>
      </Grid>

      {/* STATS */}
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Total Beds" value={stats.total} subtext={`${stats.utilization}% utilized`} />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Available" value={stats.available} tone="#059669" subtext="Ready for admission" />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Occupied" value={stats.occupied} tone="#dc2626" subtext="Currently in use" />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Maintenance" value={stats.maintenance} tone="#d97706" subtext="Out of service" />
      </Grid>

      {/* TABS */}
      <Grid size={12}>
        <Paper sx={{ borderRadius: 0.5, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          {(hospitalsError || bedsError) && (
            <Alert severity="error" sx={{ m: 2 }}>
              {hospitalsErrorValue?.response?.data?.message || bedsErrorValue?.response?.data?.message || 'Failed to load bed data.'}
            </Alert>
          )}

          {(hospitalsLoading || bedsLoading) && <LinearProgress />}

          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{
              borderBottom: '1px solid',
              borderColor: 'divider',
              px: 2,
              '& .MuiTabs-flexContainer': { gap: 2 }
            }}
          >
            <Tab label="Bed List" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.875rem' }} />
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" fontWeight={600}>
                    Capacity
                  </Typography>
                  <Badge badgeContent={5} color="primary" sx={{ '& .MuiBadge-badge': { fontSize: '0.65rem', height: 16, minWidth: 16 } }} />
                </Stack>
              }
              sx={{ textTransform: 'none', fontWeight: 600 }}
            />
          </Tabs>

          {activeTab === 0 && (
            <>
              {/* Toolbar */}
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems="center"
                spacing={1.5}
                sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <TextField
                    size="small"
                    placeholder="Search bed number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                      startAdornment: <SearchOutlined style={{ color: '#9ca3af', marginRight: 8, fontSize: 16 }} />
                    }}
                    sx={{
                      width: 240,
                      '& .MuiOutlinedInput-root': { borderRadius: 0.5, fontSize: '0.875rem' }
                    }}
                  />
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Type</InputLabel>
                    <Select
                      value={filterType}
                      label="Type"
                      onChange={(e) => setFilterType(e.target.value)}
                      sx={{ borderRadius: 0.5, fontSize: '0.875rem' }}
                    >
                      <MenuItem value="ALL">All Types</MenuItem>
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
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filterStatus}
                      label="Status"
                      onChange={(e) => setFilterStatus(e.target.value)}
                      sx={{ borderRadius: 0.5, fontSize: '0.875rem' }}
                    >
                      <MenuItem value="ALL">All Status</MenuItem>
                      {Object.entries(BED_STATUS).map(([key, val]) => (
                        <MenuItem key={key} value={key}>
                          {val.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Stack>
                <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                  Showing {paginatedBeds.length} of {filteredBeds.length} beds
                </Typography>
              </Stack>

              {/* Table Header */}
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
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
                  sx={{ width: 80, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                >
                  Bed ID
                </Typography>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  fontSize="0.7rem"
                  sx={{ width: 100, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                >
                  Number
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
                  sx={{ width: 80, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                >
                  Floor
                </Typography>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  fontSize="0.7rem"
                  sx={{ width: 80, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                >
                  Wing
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
                  sx={{ flex: 1, textAlign: 'right', textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
                >
                  Action
                </Typography>
              </Stack>

              {/* Rows */}
              {paginatedBeds.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No beds found
                  </Typography>
                </Box>
              ) : (
                paginatedBeds.map((bed) => {
                  const typeMeta = getTypeMeta(bed.type);
                  return (
                    <Stack
                      key={bed.id ?? bed.bedId ?? bed.bedNumber}
                      direction="row"
                      spacing={2}
                      alignItems="center"
                      sx={{
                        px: 3,
                        py: 2,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '&:hover': { backgroundColor: alpha(theme.palette.grey[50], 0.3) },
                        transition: 'background-color 0.15s'
                      }}
                    >
                      <Typography variant="body2" fontSize="0.875rem" sx={{ width: 80, fontFamily: 'monospace', color: 'text.secondary' }}>
                        {String(bed.id ?? bed.bedId ?? bed.bedNumber ?? 'N/A').slice(-6)}
                      </Typography>
                      <Typography variant="body2" fontWeight={600} fontSize="0.875rem" fontFamily="monospace" sx={{ width: 100 }}>
                        {bed.bedNumber}
                      </Typography>
                      <Box sx={{ width: 100 }}>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            px: 1,
                            py: 0.25,
                            borderRadius: 0.5,
                            backgroundColor: alpha(typeMeta.color, 0.08),
                            border: '1px solid',
                            borderColor: alpha(typeMeta.color, 0.15)
                          }}
                        >
                          <Typography
                            variant="caption"
                            fontWeight={700}
                            fontSize="0.65rem"
                            sx={{ color: typeMeta.color, textTransform: 'uppercase', letterSpacing: 0.5 }}
                          >
                            {typeMeta.short}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="body2" fontSize="0.875rem" color="text.secondary" sx={{ width: 80 }}>
                        {bed.floor}
                      </Typography>
                      <Typography variant="body2" fontSize="0.875rem" color="text.secondary" sx={{ width: 80 }}>
                        {bed.wing}
                      </Typography>
                      <Box sx={{ width: 120 }}>
                        <StatusBadge status={bed.status} />
                      </Box>
                      <Box sx={{ flex: 1, textAlign: 'right' }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<EditOutlined />}
                          onClick={() => setEditBed(bed)}
                          sx={{
                            borderRadius: 0.5,
                            textTransform: 'none',
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}
                        >
                          Edit
                        </Button>
                      </Box>
                    </Stack>
                  );
                })
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <Stack direction="row" justifyContent="center" sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_, v) => setPage(v)}
                    size="small"
                    shape="rounded"
                    sx={{ '& .MuiPaginationItem-root': { borderRadius: 0.5 } }}
                  />
                </Stack>
              )}
            </>
          )}

          {activeTab === 1 && (
            <Box sx={{ p: 3 }}>
              <Grid container spacing={3}>
                {Object.entries(capacity).map(([type, data]) => {
                  const meta = getTypeMeta(type);
                  return (
                    <Grid size={{ xs: 12, md: 6, lg: 4 }} key={type}>
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: 0.5,
                          border: '1px solid',
                          borderColor: 'divider'
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box
                              sx={{
                                width: 32,
                                height: 32,
                                borderRadius: 0.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: alpha(meta.color, 0.08),
                                border: '1px solid',
                                borderColor: alpha(meta.color, 0.15)
                              }}
                            >
                              <DatabaseOutlined style={{ color: meta.color, fontSize: 16 }} />
                            </Box>
                            <Typography variant="body1" fontWeight={700} fontSize="0.875rem">
                              {meta.label}
                            </Typography>
                          </Stack>
                          <Typography variant="caption" fontWeight={700} fontSize="0.75rem" sx={{ color: meta.color }}>
                            {data.available} free
                          </Typography>
                        </Stack>
                        <CapacityBar label="Capacity" total={data.total} available={data.available} color={meta.color} />
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}
        </Paper>
      </Grid>

      {/* CREATE DIALOG */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 0.5 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.125rem', pb: 1 }}>Add Beds</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              value={createForm.quantity}
              onChange={(e) => setCreateForm({ ...createForm, quantity: parseInt(e.target.value) || 1 })}
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
            />
            <FormControl fullWidth size="small">
              <InputLabel>Bed Type</InputLabel>
              <Select
                value={createForm.type}
                label="Bed Type"
                onChange={(e) => setCreateForm({ ...createForm, type: e.target.value })}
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
            <TextField
              fullWidth
              label="Floor"
              value={createForm.floor}
              onChange={(e) => setCreateForm({ ...createForm, floor: e.target.value })}
              placeholder="e.g. 3F"
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
            />
            <TextField
              fullWidth
              label="Wing"
              value={createForm.wing}
              onChange={(e) => setCreateForm({ ...createForm, wing: e.target.value })}
              placeholder="e.g. North"
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCreateOpen(false)} sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleCreate} sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}>
            Create {createForm.quantity} Bed{createForm.quantity > 1 ? 's' : ''}
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={!!editBed} onClose={() => setEditBed(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 0.5 } }}>
        {editBed && (
          <>
            <DialogTitle sx={{ fontWeight: 700, fontSize: '1.125rem', pb: 1 }}>Edit Bed {editBed.bedNumber}</DialogTitle>
            <DialogContent>
              <Stack spacing={2.5} sx={{ pt: 1 }}>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Bed Number"
                    value={editBed.bedNumber}
                    disabled
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
                  />
                  <TextField
                    fullWidth
                    label="Type"
                    value={getTypeMeta(editBed.type).label}
                    disabled
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
                  />
                </Stack>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={editBed.status}
                    label="Status"
                    onChange={(e) => setEditBed({ ...editBed, status: e.target.value })}
                    sx={{ borderRadius: 0.5 }}
                  >
                    {Object.entries(BED_STATUS).map(([key, val]) => (
                      <MenuItem key={key} value={key}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: val.tone }} />
                          <Typography variant="body2">{val.label}</Typography>
                        </Stack>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="Floor"
                    value={editBed.floor}
                    onChange={(e) => setEditBed({ ...editBed, floor: e.target.value })}
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
                  />
                  <TextField
                    fullWidth
                    label="Wing"
                    value={editBed.wing}
                    onChange={(e) => setEditBed({ ...editBed, wing: e.target.value })}
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0.5 } }}
                  />
                </Stack>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={() => setEditBed(null)} sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}>
                Cancel
              </Button>
              <Button variant="contained" onClick={handleUpdate} sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600 }}>
                Save Changes
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Grid>
  );
}
