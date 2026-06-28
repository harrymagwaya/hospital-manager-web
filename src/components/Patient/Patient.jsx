import { useMemo, useState } from 'react';

// material-ui
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Grid,
  IconButton,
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
  Typography,
  FormControl,
  InputLabel
} from '@mui/material';

// icons
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';

// hooks
import { useDeletePatient, usePatient, usePatients, useUpdatePatient } from '../../hooks/usePatients';

const BLOOD_GROUPS = ['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'];

function getPatientId(patient) {
  return patient?.id || patient?.patientId || patient?.userId || patient?.user?.id;
}

function getName(patient) {
  const user = patient?.user;

  return (
    patient?.fullName ||
    patient?.patientName ||
    user?.fullName ||
    `${patient?.firstName || user?.firstName || ''} ${patient?.lastName || user?.lastName || ''}`.trim() ||
    'Patient'
  );
}

function getEmail(patient) {
  return patient?.email || patient?.user?.email || 'No email';
}

function getPhone(patient) {
  return patient?.phoneNumber || patient?.phone || patient?.user?.phoneNumber || 'Not provided';
}

function getGender(patient) {
  return patient?.gender || patient?.user?.gender || 'Not provided';
}

function getBloodGroup(patient) {
  return patient?.bloodGroup || patient?.bloodType || 'Not provided';
}

function getEmergencyContact(patient) {
  return patient?.emergencyContactPhone || patient?.emergencyContact || patient?.nextOfKinPhone || 'Not provided';
}

function getInitials(name) {
  return name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return 'Not provided';
  return String(value).replaceAll('_', ' ');
}

function getCurrentMedications(patient) {
  return patient?.currentMedications || patient?.currentMedication || patient?.medications;
}

function getAddressLine(address) {
  if (!address) return null;

  return [address.line1, address.line2, address.street, address.city, address.district, address.state, address.country, address.postalCode]
    .filter(Boolean)
    .join(', ');
}

function buildPatientExport(patient) {
  return {
    id: getPatientId(patient),
    username: patient?.username || patient?.user?.username || null,
    name: getName(patient),
    email: getEmail(patient),
    phoneNumber: getPhone(patient),
    role: patient?.role || patient?.user?.role || null,
    dateOfBirth: patient?.dateOfBirth || null,
    gender: patient?.gender || patient?.user?.gender || null,
    bloodGroup: patient?.bloodGroup || patient?.bloodType || null,
    weightKg: patient?.weightKg || null,
    heightCm: patient?.heightCm || null,
    medicalRecords: {
      medicalHistory: patient?.medicalHistory || null,
      allergies: patient?.allergies || null,
      chronicConditions: patient?.chronicConditions || patient?.conditions || null,
      currentMedications: getCurrentMedications(patient) || null
    },
    nextOfKin: {
      name: patient?.nextOfKinName || patient?.emergencyContactName || null,
      phone: patient?.nextOfKinPhone || patient?.emergencyContactPhone || patient?.emergencyContact || null,
      relationship: patient?.nextOfKinRelationship || null
    },
    insurance: {
      provider: patient?.insuranceProvider || null,
      policyNumber: patient?.insurancePolicyNumber || null
    },
    address: patient?.address || null
  };
}

function exportPatientRecord(patient) {
  if (!patient) return;

  const payload = buildPatientExport(patient);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `patient-${payload.id || 'record'}-medical-record.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function InfoLine({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={600}>{formatValue(value)}</Typography>
    </Box>
  );
}

function ExpandableRecordSection({ title, children, defaultOpen = false }) {
  return (
    <Paper
      component="details"
      variant="outlined"
      open={defaultOpen}
      sx={{
        borderRadius: 1,
        '& summary': {
          cursor: 'pointer',
          px: 2,
          py: 1.5
        }
      }}
    >
      <Typography component="summary" variant="subtitle2" fontWeight={800}>
        {title}
      </Typography>
      <Box sx={{ px: 2, pb: 2 }}>{children}</Box>
    </Paper>
  );
}

function PatientDetailsDrawer({ open, onClose, patient, onEdit }) {
  const patientId = getPatientId(patient);
  const { data: patientDetails, isLoading, isFetching, isError, error } = usePatient(patientId);
  const fullPatient = patientDetails || patient;

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 460, p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Box>
            <Typography variant="h5" fontWeight={800}>
              Patient Details
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {patientId ? `Loaded with GET /patients/${patientId}` : 'Select a patient record'}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<DownloadOutlined />}
              onClick={() => exportPatientRecord(fullPatient)}
              disabled={!fullPatient}
            >
              Export
            </Button>
            <Button size="small" variant="outlined" onClick={onEdit} disabled={!fullPatient}>
              Edit
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {!patientId ? (
          <Alert severity="info">Select a patient to view details.</Alert>
        ) : isLoading && !fullPatient ? (
          <Stack alignItems="center" sx={{ py: 5 }}>
            <CircularProgress size={28} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading patient record...
            </Typography>
          </Stack>
        ) : (
          <Stack spacing={2.5}>
            {isError && (
              <Alert severity="error">
                {error?.response?.data?.message || 'Failed to load the full patient record. Showing available list data.'}
              </Alert>
            )}

            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar sx={{ width: 56, height: 56 }}>{getInitials(getName(fullPatient)) || <UserOutlined />}</Avatar>

              <Box>
                <Typography variant="h6" fontWeight={800}>
                  {getName(fullPatient)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {getEmail(fullPatient)}
                </Typography>
                {isFetching && <Chip size="small" label="Updating..." sx={{ mt: 0.75 }} />}
              </Box>
            </Stack>

            <Divider />

            <Grid container spacing={2}>
              <Grid size={12}>
                <InfoLine label="Phone Number" value={getPhone(fullPatient)} />
              </Grid>

              <Grid size={6}>
                <InfoLine label="Gender" value={getGender(fullPatient)} />
              </Grid>

              <Grid size={6}>
                <InfoLine label="Blood Group" value={getBloodGroup(fullPatient)} />
              </Grid>

              <Grid size={6}>
                <InfoLine label="Date of Birth" value={fullPatient?.dateOfBirth} />
              </Grid>

              <Grid size={6}>
                <InfoLine label="Emergency Contact" value={getEmergencyContact(fullPatient)} />
              </Grid>
            </Grid>

            <Divider />

            <ExpandableRecordSection title="Medical Records" defaultOpen>
              <Stack spacing={1.5}>
                <InfoLine label="Allergies" value={fullPatient?.allergies} />
                <InfoLine label="Chronic Conditions" value={fullPatient?.chronicConditions || fullPatient?.conditions} />
                <InfoLine label="Current Medications" value={getCurrentMedications(fullPatient)} />
                <InfoLine label="Medical History" value={fullPatient?.medicalHistory} />
              </Stack>
            </ExpandableRecordSection>

            <ExpandableRecordSection title="Vitals">
              <Grid container spacing={2}>
                <Grid size={6}>
                  <InfoLine label="Weight" value={fullPatient?.weightKg ? `${fullPatient.weightKg} kg` : null} />
                </Grid>
                <Grid size={6}>
                  <InfoLine label="Height" value={fullPatient?.heightCm ? `${fullPatient.heightCm} cm` : null} />
                </Grid>
              </Grid>
            </ExpandableRecordSection>

            <ExpandableRecordSection title="Next of Kin">
              <Stack spacing={1.5}>
                <InfoLine label="Name" value={fullPatient?.nextOfKinName || fullPatient?.emergencyContactName} />
                <InfoLine label="Phone" value={getEmergencyContact(fullPatient)} />
                <InfoLine label="Relationship" value={fullPatient?.nextOfKinRelationship} />
              </Stack>
            </ExpandableRecordSection>

            <ExpandableRecordSection title="Insurance and Address">
              <Stack spacing={1.5}>
                <InfoLine label="Insurance Provider" value={fullPatient?.insuranceProvider} />
                <InfoLine label="Policy Number" value={fullPatient?.insurancePolicyNumber} />
                <InfoLine label="Address" value={getAddressLine(fullPatient?.address)} />
              </Stack>
            </ExpandableRecordSection>
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}

function PatientEditDrawer({ open, onClose, patient, onSaved }) {
  const [form, setForm] = useState({
    bloodGroup: '',
    medicalHistory: '',
    allergies: '',
    currentMedication: '',
    chronicConditions: '',
    emergencyContactName: '',
    emergencyContactPhone: ''
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const updatePatient = useUpdatePatient();

  useMemo(() => {
    if (!patient) {
      setForm({
        bloodGroup: '',
        medicalHistory: '',
        allergies: '',
        currentMedication: '',
        chronicConditions: '',
        emergencyContactName: '',
        emergencyContactPhone: ''
      });
      return;
    }

    setForm({
      bloodGroup: patient?.bloodGroup || patient?.bloodType || '',
      medicalHistory: patient?.medicalHistory || '',
      allergies: patient?.allergies || '',
      currentMedication: patient?.currentMedication || patient?.medications || '',
      chronicConditions: patient?.chronicConditions || patient?.conditions || '',
      emergencyContactName: patient?.emergencyContactName || patient?.nextOfKinName || '',
      emergencyContactPhone: patient?.emergencyContactPhone || patient?.emergencyContact || patient?.nextOfKinPhone || ''
    });
  }, [patient]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async () => {
    if (!patient) return;

    try {
      setSaving(true);
      setError('');

      const payload = {
        bloodGroup: form.bloodGroup || null,
        medicalHistory: form.medicalHistory,
        allergies: form.allergies,
        currentMedication: form.currentMedication,
        chronicConditions: form.chronicConditions,
        emergencyContactName: form.emergencyContactName,
        emergencyContactPhone: form.emergencyContactPhone
      };

      await updatePatient.mutateAsync({ id: getPatientId(patient), payload });
      await onSaved?.();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update patient medical data.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 480, p: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          Edit Patient Medical Data
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Update medical history, allergies, medication, and emergency contact details.
        </Typography>

        <Divider sx={{ my: 2 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={2}>
          <FormControl fullWidth>
            <InputLabel>Blood Group</InputLabel>
            <Select label="Blood Group" value={form.bloodGroup} onChange={handleChange('bloodGroup')}>
              {BLOOD_GROUPS.map((group) => (
                <MenuItem key={group} value={group}>
                  {group.replaceAll('_', ' ')}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Medical History"
            value={form.medicalHistory}
            onChange={handleChange('medicalHistory')}
            fullWidth
            multiline
            minRows={3}
          />

          <TextField label="Allergies" value={form.allergies} onChange={handleChange('allergies')} fullWidth multiline minRows={2} />

          <TextField
            label="Current Medication"
            value={form.currentMedication}
            onChange={handleChange('currentMedication')}
            fullWidth
            multiline
            minRows={2}
          />

          <TextField
            label="Chronic Conditions"
            value={form.chronicConditions}
            onChange={handleChange('chronicConditions')}
            fullWidth
            multiline
            minRows={2}
          />

          <TextField
            label="Emergency Contact Name"
            value={form.emergencyContactName}
            onChange={handleChange('emergencyContactName')}
            fullWidth
          />

          <TextField
            label="Emergency Contact Phone"
            value={form.emergencyContactPhone}
            onChange={handleChange('emergencyContactPhone')}
            fullWidth
          />

          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button onClick={onClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Drawer>
  );
}

export default function PatientsPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(15);

  const { patients, totalElements, isLoading, isError, mutate } = usePatients({ page, size });

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [actionError, setActionError] = useState('');
  const deletePatient = useDeletePatient();

  const handleView = (patient) => {
    setSelectedPatient(patient);
    setDetailsOpen(true);
  };

  const handleEdit = (patient) => {
    setSelectedPatient(patient);
    setEditOpen(true);
  };

  const handleDelete = async (patient) => {
    const confirmed = window.confirm('Soft delete this patient profile?');
    if (!confirmed) return;

    try {
      setActionError('');
      await deletePatient.mutateAsync(getPatientId(patient));
      await mutate();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to delete patient profile.');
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
            Patients
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View patient profiles, update medical data, and manage patient records.
          </Typography>
        </Box>

        <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={() => mutate()}>
          Refresh
        </Button>
      </Stack>

      {actionError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      )}

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load patients.
        </Alert>
      )}

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Gender</TableCell>
                <TableCell>Blood Group</TableCell>
                <TableCell>Emergency Contact</TableCell>
                <TableCell>Medical Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Stack alignItems="center" sx={{ py: 5 }}>
                      <CircularProgress size={28} />
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Loading patients...
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : patients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Alert severity="info">No patients found.</Alert>
                  </TableCell>
                </TableRow>
              ) : (
                patients.map((patient) => {
                  const name = getName(patient);
                  const hasMedicalData =
                    patient?.medicalHistory || patient?.allergies || getCurrentMedications(patient) || patient?.chronicConditions;

                  return (
                    <TableRow key={getPatientId(patient)} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar>{getInitials(name)}</Avatar>
                          <Box>
                            <Typography fontWeight={800}>{name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {getEmail(patient)}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>{getPhone(patient)}</TableCell>

                      <TableCell>{formatValue(getGender(patient))}</TableCell>

                      <TableCell>
                        <Chip
                          label={formatValue(getBloodGroup(patient))}
                          size="small"
                          color={getBloodGroup(patient) === 'Not provided' ? 'default' : 'primary'}
                          variant="outlined"
                        />
                      </TableCell>

                      <TableCell>{getEmergencyContact(patient)}</TableCell>

                      <TableCell>
                        <Chip
                          label={hasMedicalData ? 'Updated' : 'Incomplete'}
                          color={hasMedicalData ? 'success' : 'warning'}
                          size="small"
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Tooltip title="View">
                          <IconButton onClick={() => handleView(patient)}>
                            <EyeOutlined />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Edit medical data">
                          <IconButton onClick={() => handleEdit(patient)}>
                            <EditOutlined />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete">
                          <IconButton color="error" onClick={() => handleDelete(patient)}>
                            <DeleteOutlined />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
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
          rowsPerPageOptions={[5, 10, 15, 25, 50]}
        />
      </Paper>

      <PatientDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        patient={selectedPatient}
        onEdit={() => {
          setDetailsOpen(false);
          setEditOpen(true);
        }}
      />

      <PatientEditDrawer open={editOpen} onClose={() => setEditOpen(false)} patient={selectedPatient} onSaved={mutate} />
    </Box>
  );
}
