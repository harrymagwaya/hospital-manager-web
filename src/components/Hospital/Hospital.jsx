import { useMemo, useState } from 'react';

// material-ui
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

// icons
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import MedicineBoxOutlined from '@ant-design/icons/MedicineBoxOutlined';

// hooks
import {
  useCreateHospital,
  useDeleteHospital,
  useDiscoverHospitals,
  useHospitalBedOccupancy,
  useHospitalPatients,
  useHospitals,
  useRemoveHospitalBed,
  useUpdateHospital
} from '../../hooks/useHospitals';

const EMERGENCY_TYPES = ['ACCIDENT', 'FIRE', 'MATERNITY', 'CARDIAC', 'STROKE', 'TRAUMA', 'GENERAL'];

const FACILITY_LEVELS = [
  'CLINIC',
  'HEALTH_CENTER_II',
  'HEALTH_CENTER_III',
  'HEALTH_CENTER_IV',
  'GENERAL_HOSPITAL',
  'REGIONAL_REFERRAL',
  'NATIONAL_REFERRAL'
];

const OWNERSHIP_TYPES = ['GOVERNMENT', 'PRIVATE', 'NGO', 'MISSION', 'PUBLIC_PRIVATE'];

function getHospitalId(hospital) {
  return hospital?.id || hospital?.hospitalId;
}

function getHospitalName(hospital) {
  return hospital?.name || hospital?.hospitalName || 'Unnamed Hospital';
}

function getHospitalPhone(hospital) {
  return hospital?.phoneNumber || hospital?.phone || hospital?.contactPhone || 'Not provided';
}

function getHospitalEmail(hospital) {
  return hospital?.email || hospital?.contactEmail || 'Not provided';
}

function getHospitalLocation(hospital) {
  if (hospital?.address?.district) return hospital.address.district;
  if (hospital?.address?.city) return hospital.address.city;
  if (hospital?.location) return hospital.location;
  if (hospital?.district) return hospital.district;
  return 'No location';
}

function getHospitalLevel(hospital) {
  return hospital?.facilityLevel || hospital?.level || 'Not provided';
}

function getHospitalOwnership(hospital) {
  return hospital?.ownershipType || hospital?.ownership || 'Not provided';
}

function getBedId(bed) {
  return bed?.bedId || bed?.id;
}

function getBedNumber(bed) {
  return bed?.bedNumber || bed?.number || 'Bed';
}

function getBedType(bed) {
  return bed?.bedType || bed?.type || 'Not provided';
}

function getBedStatus(bed) {
  return bed?.status || bed?.bedStatus || bed?.occupancyStatus || 'UNKNOWN';
}

function HospitalFormDrawer({ open, onClose, hospital, onSaved }) {
  const isEdit = Boolean(hospital);

  const [form, setForm] = useState({
    name: '',
    licenseNumber: '',
    phoneNumber: '',
    email: '',
    facilityLevel: '',
    ownershipType: '',
    latitude: '',
    longitude: '',
    district: '',
    city: '',
    street: ''
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const createHospital = useCreateHospital();
  const updateHospital = useUpdateHospital();

  useMemo(() => {
    if (!hospital) {
      setForm({
        name: '',
        licenseNumber: '',
        phoneNumber: '',
        email: '',
        facilityLevel: '',
        ownershipType: '',
        latitude: '',
        longitude: '',
        district: '',
        city: '',
        street: ''
      });
      return;
    }

    setForm({
      name: hospital?.name || '',
      licenseNumber: hospital?.licenseNumber || '',
      phoneNumber: hospital?.phoneNumber || hospital?.phone || '',
      email: hospital?.email || '',
      facilityLevel: hospital?.facilityLevel || '',
      ownershipType: hospital?.ownershipType || '',
      latitude: hospital?.latitude ?? hospital?.lat ?? '',
      longitude: hospital?.longitude ?? hospital?.lng ?? '',
      district: hospital?.address?.district || hospital?.district || '',
      city: hospital?.address?.city || hospital?.city || '',
      street: hospital?.address?.street || hospital?.street || ''
    });
  }, [hospital]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const buildPayload = () => {
    return {
      name: form.name,
      licenseNumber: form.licenseNumber,
      phoneNumber: form.phoneNumber,
      email: form.email,
      facilityLevel: form.facilityLevel || null,
      ownershipType: form.ownershipType || null,
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
      address: {
        district: form.district,
        city: form.city,
        street: form.street
      }
    };
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setError('Hospital name is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload = buildPayload();

      if (isEdit) {
        await updateHospital.mutateAsync({ id: getHospitalId(hospital), payload });
      } else {
        await createHospital.mutateAsync(payload);
      }

      await onSaved?.();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save hospital.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 460, p: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          {isEdit ? 'Edit Hospital' : 'Add Hospital'}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Register hospital details used for emergency discovery, admissions, and bed tracking.
        </Typography>

        <Divider sx={{ my: 2 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={2}>
          <TextField label="Hospital Name" value={form.name} onChange={handleChange('name')} fullWidth required />

          <TextField label="License Number" value={form.licenseNumber} onChange={handleChange('licenseNumber')} fullWidth />

          <TextField label="Phone Number" value={form.phoneNumber} onChange={handleChange('phoneNumber')} fullWidth />

          <TextField label="Email" value={form.email} onChange={handleChange('email')} fullWidth />

          <FormControl fullWidth>
            <InputLabel>Facility Level</InputLabel>
            <Select label="Facility Level" value={form.facilityLevel} onChange={handleChange('facilityLevel')}>
              {FACILITY_LEVELS.map((level) => (
                <MenuItem key={level} value={level}>
                  {level.replaceAll('_', ' ')}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Ownership Type</InputLabel>
            <Select label="Ownership Type" value={form.ownershipType} onChange={handleChange('ownershipType')}>
              {OWNERSHIP_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {type.replaceAll('_', ' ')}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField label="Latitude" type="number" value={form.latitude} onChange={handleChange('latitude')} fullWidth />
            </Grid>

            <Grid item xs={6}>
              <TextField label="Longitude" type="number" value={form.longitude} onChange={handleChange('longitude')} fullWidth />
            </Grid>
          </Grid>

          <TextField label="District" value={form.district} onChange={handleChange('district')} fullWidth />

          <TextField label="City" value={form.city} onChange={handleChange('city')} fullWidth />

          <TextField label="Street" value={form.street} onChange={handleChange('street')} fullWidth />

          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button onClick={onClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Hospital'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Drawer>
  );
}

function HospitalDetailsDrawer({ open, onClose, hospital }) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 430, p: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          Hospital Details
        </Typography>

        <Divider sx={{ my: 2 }} />

        {!hospital ? (
          <Alert severity="info">Select a hospital to view details.</Alert>
        ) : (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                {getHospitalName(hospital)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {getHospitalLocation(hospital)}
              </Typography>
            </Box>

            <Divider />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  License Number
                </Typography>
                <Typography fontWeight={600}>{hospital?.licenseNumber || 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Phone
                </Typography>
                <Typography fontWeight={600}>{getHospitalPhone(hospital)}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Email
                </Typography>
                <Typography fontWeight={600}>{getHospitalEmail(hospital)}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Facility Level
                </Typography>
                <Typography fontWeight={600}>{String(getHospitalLevel(hospital)).replaceAll('_', ' ')}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Ownership Type
                </Typography>
                <Typography fontWeight={600}>{String(getHospitalOwnership(hospital)).replaceAll('_', ' ')}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Latitude
                </Typography>
                <Typography fontWeight={600}>{hospital?.latitude ?? hospital?.lat ?? 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Longitude
                </Typography>
                <Typography fontWeight={600}>{hospital?.longitude ?? hospital?.lng ?? 'Not provided'}</Typography>
              </Grid>
            </Grid>
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}

function PatientsDrawer({ open, onClose, hospital }) {
  const hospitalId = getHospitalId(hospital);
  const { patients, isLoading, isError } = useHospitalPatients(open ? hospitalId : null);

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 520, p: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          Patients in Hospital
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {hospital ? getHospitalName(hospital) : 'Selected hospital'}
        </Typography>

        <Divider sx={{ my: 2 }} />

        {isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Failed to load patients.
          </Alert>
        )}

        {isLoading ? (
          <Stack alignItems="center" sx={{ py: 5 }}>
            <CircularProgress size={28} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading patients...
            </Typography>
          </Stack>
        ) : patients.length === 0 ? (
          <Alert severity="info">No patients currently found in this hospital.</Alert>
        ) : (
          <Stack spacing={1.5}>
            {patients.map((patient, index) => (
              <Paper key={patient?.id || patient?.patientId || index} variant="outlined" sx={{ p: 2 }}>
                <Typography fontWeight={700}>
                  {patient?.fullName ||
                    patient?.patientName ||
                    `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim() ||
                    'Patient'}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Status: {patient?.status || patient?.admissionStatus || 'Not provided'}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Bed: {patient?.bedNumber || patient?.bed?.bedNumber || 'Not assigned'}
                </Typography>
              </Paper>
            ))}
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}

function BedOccupancyDrawer({ open, onClose, hospital, onChanged }) {
  const hospitalId = getHospitalId(hospital);
  const { beds, isLoading, isError, mutate } = useHospitalBedOccupancy(open ? hospitalId : null);
  const removeHospitalBed = useRemoveHospitalBed();

  const [actionError, setActionError] = useState('');

  const handleRemoveBed = async (bed) => {
    const confirmed = window.confirm('Remove this bed from the hospital?');
    if (!confirmed) return;

    try {
      setActionError('');
      await removeHospitalBed.mutateAsync({ hospitalId, bedId: getBedId(bed) });
      await mutate();
      await onChanged?.();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to remove bed from hospital.');
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 620, p: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          Bed Occupancy
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {hospital ? getHospitalName(hospital) : 'Selected hospital'}
        </Typography>

        <Divider sx={{ my: 2 }} />

        {actionError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {actionError}
          </Alert>
        )}

        {isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Failed to load bed occupancy.
          </Alert>
        )}

        {isLoading ? (
          <Stack alignItems="center" sx={{ py: 5 }}>
            <CircularProgress size={28} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading beds...
            </Typography>
          </Stack>
        ) : beds.length === 0 ? (
          <Alert severity="info">No beds found for this hospital.</Alert>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Bed</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {beds.map((bed, index) => {
                  const status = getBedStatus(bed);
                  const occupied = status === 'OCCUPIED' || status === 'IN_USE';

                  return (
                    <TableRow key={getBedId(bed) || index}>
                      <TableCell>{getBedNumber(bed)}</TableCell>
                      <TableCell>{getBedType(bed)}</TableCell>
                      <TableCell>
                        <Chip
                          label={status.replaceAll('_', ' ')}
                          size="small"
                          color={occupied ? 'error' : 'success'}
                          variant={occupied ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell>{bed?.patientName || bed?.patient?.fullName || bed?.currentPatientName || 'None'}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Remove bed">
                          <span>
                            <IconButton color="error" onClick={() => handleRemoveBed(bed)} disabled={occupied}>
                              <DeleteOutlined />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          Occupied beds are disabled to avoid removing a bed currently assigned to a patient.
        </Typography>
      </Box>
    </Drawer>
  );
}

function DiscoveryDrawer({ open, onClose }) {
  const [form, setForm] = useState({
    type: 'GENERAL',
    lat: '',
    lng: ''
  });

  const [searchParams, setSearchParams] = useState(null);
  const [error, setError] = useState('');
  const { data: discoveredHospitals = [], isLoading: searching } = useDiscoverHospitals(searchParams || {});
  const results = Array.isArray(discoveredHospitals?.content)
    ? discoveredHospitals.content
    : Array.isArray(discoveredHospitals?.items)
      ? discoveredHospitals.items
      : Array.isArray(discoveredHospitals?.data)
        ? discoveredHospitals.data
        : Array.isArray(discoveredHospitals)
          ? discoveredHospitals
          : [];

  const handleChange = (field) => (event) => {
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSearch = async () => {
    if (!form.type || form.lat === '' || form.lng === '') {
      setError('Emergency type, latitude, and longitude are required.');
      return;
    }

    try {
      setError('');
      setSearchParams({
        type: form.type,
        lat: Number(form.lat),
        lng: Number(form.lng)
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to discover hospitals.');
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 520, p: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          Emergency Discovery
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Find suitable hospitals based on emergency type and patient location.
        </Typography>

        <Divider sx={{ my: 2 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={2}>
          <FormControl fullWidth>
            <InputLabel>Emergency Type</InputLabel>
            <Select label="Emergency Type" value={form.type} onChange={handleChange('type')}>
              {EMERGENCY_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {type.replaceAll('_', ' ')}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField label="Patient Latitude" type="number" value={form.lat} onChange={handleChange('lat')} fullWidth />
            </Grid>

            <Grid item xs={6}>
              <TextField label="Patient Longitude" type="number" value={form.lng} onChange={handleChange('lng')} fullWidth />
            </Grid>
          </Grid>

          <Button variant="contained" startIcon={<SearchOutlined />} onClick={handleSearch} disabled={searching}>
            {searching ? 'Searching...' : 'Discover Hospitals'}
          </Button>

          <Divider />

          {results.length === 0 ? (
            <Alert severity="info">Search results will appear here.</Alert>
          ) : (
            <Stack spacing={1.5}>
              {results.map((hospital, index) => (
                <Paper key={getHospitalId(hospital) || index} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography fontWeight={800}>{getHospitalName(hospital)}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {getHospitalLocation(hospital)}
                      </Typography>
                    </Box>

                    <Chip
                      label={
                        hospital?.estimatedArrivalTimeMinutes
                          ? `${hospital.estimatedArrivalTimeMinutes} min`
                          : hospital?.distanceKm
                            ? `${hospital.distanceKm} km`
                            : 'Match'
                      }
                      color="primary"
                      size="small"
                    />
                  </Stack>

                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Available beds: {hospital?.availableBeds ?? hospital?.availableBedCount ?? 'N/A'}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          )}
        </Stack>
      </Box>
    </Drawer>
  );
}

export default function HospitalsPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  const { hospitals, totalElements, isLoading, isError, mutate } = useHospitals({ page, size });
  const deleteHospital = useDeleteHospital();

  const [selectedHospital, setSelectedHospital] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [patientsOpen, setPatientsOpen] = useState(false);
  const [bedsOpen, setBedsOpen] = useState(false);
  const [discoveryOpen, setDiscoveryOpen] = useState(false);

  const [actionError, setActionError] = useState('');

  const handleAdd = () => {
    setSelectedHospital(null);
    setFormOpen(true);
  };

  const handleEdit = (hospital) => {
    setSelectedHospital(hospital);
    setFormOpen(true);
  };

  const handleView = (hospital) => {
    setSelectedHospital(hospital);
    setDetailsOpen(true);
  };

  const handlePatients = (hospital) => {
    setSelectedHospital(hospital);
    setPatientsOpen(true);
  };

  const handleBeds = (hospital) => {
    setSelectedHospital(hospital);
    setBedsOpen(true);
  };

  const handleDelete = async (hospital) => {
    const confirmed = window.confirm('Delete this hospital?');
    if (!confirmed) return;

    try {
      setActionError('');
      await deleteHospital.mutateAsync(getHospitalId(hospital));
      await mutate();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to delete hospital.');
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Hospitals
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage hospitals, emergency discovery, admitted patients, and bed occupancy.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<SearchOutlined />} onClick={() => setDiscoveryOpen(true)}>
            Discovery
          </Button>

          <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={() => mutate()}>
            Refresh
          </Button>

          <Button variant="contained" startIcon={<PlusOutlined />} onClick={handleAdd}>
            Add Hospital
          </Button>
        </Stack>
      </Stack>

      {actionError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      )}

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load hospitals.
        </Alert>
      )}

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Hospital</TableCell>
                <TableCell>Level</TableCell>
                <TableCell>Ownership</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Location</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Stack alignItems="center" sx={{ py: 5 }}>
                      <CircularProgress size={28} />
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Loading hospitals...
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : hospitals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Alert severity="info">No hospitals found.</Alert>
                  </TableCell>
                </TableRow>
              ) : (
                hospitals.map((hospital) => (
                  <TableRow key={getHospitalId(hospital)} hover>
                    <TableCell>
                      <Stack spacing={0.3}>
                        <Typography fontWeight={800}>{getHospitalName(hospital)}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          License: {hospital?.licenseNumber || 'N/A'}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={String(getHospitalLevel(hospital)).replaceAll('_', ' ')}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </TableCell>

                    <TableCell>{String(getHospitalOwnership(hospital)).replaceAll('_', ' ')}</TableCell>

                    <TableCell>
                      <Stack spacing={0.3}>
                        <Typography variant="body2">{getHospitalPhone(hospital)}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {getHospitalEmail(hospital)}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>{getHospitalLocation(hospital)}</TableCell>

                    <TableCell align="right">
                      <Tooltip title="View details">
                        <IconButton onClick={() => handleView(hospital)}>
                          <EyeOutlined />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Patients">
                        <IconButton onClick={() => handlePatients(hospital)}>
                          <UserOutlined />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Bed occupancy">
                        <IconButton onClick={() => handleBeds(hospital)}>
                          <MedicineBoxOutlined />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEdit(hospital)}>
                          <EditOutlined />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete">
                        <IconButton color="error" onClick={() => handleDelete(hospital)}>
                          <DeleteOutlined />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={totalElements}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={size}
          onRowsPerPageChange={(event) => {
            setSize(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>

      <HospitalFormDrawer open={formOpen} onClose={() => setFormOpen(false)} hospital={selectedHospital} onSaved={mutate} />

      <HospitalDetailsDrawer open={detailsOpen} onClose={() => setDetailsOpen(false)} hospital={selectedHospital} />

      <PatientsDrawer open={patientsOpen} onClose={() => setPatientsOpen(false)} hospital={selectedHospital} />

      <BedOccupancyDrawer open={bedsOpen} onClose={() => setBedsOpen(false)} hospital={selectedHospital} onChanged={mutate} />

      <DiscoveryDrawer open={discoveryOpen} onClose={() => setDiscoveryOpen(false)} />
    </Box>
  );
}
