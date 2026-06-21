import { useMemo, useState } from 'react';

// material-ui
import {
  Avatar,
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
  Typography,
  Alert
} from '@mui/material';

// icons
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import LinkOutlined from '@ant-design/icons/LinkOutlined';
import DisconnectOutlined from '@ant-design/icons/DisconnectOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';

// hooks
import { useDeleteDoctor, useDoctors, useLinkDoctorToHospital, useUnlinkDoctorFromHospital, useUpdateDoctor } from '../../hooks/useDoctors';
import { useHospitals } from '../../hooks/useHospitals';

function getDoctorId(doctor) {
  return doctor?.id || doctor?.doctorId || doctor?.userId || doctor?.user?.id;
}

function getUserId(doctor) {
  return doctor?.userId || doctor?.user?.id || doctor?.id;
}

function getName(doctor) {
  const user = doctor?.user;

  return doctor?.fullName || user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || doctor?.name || 'Doctor';
}

function getEmail(doctor) {
  return doctor?.email || doctor?.user?.email || 'No email';
}

function getInitials(name) {
  return name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function getHospitals(doctor) {
  if (Array.isArray(doctor?.hospitals)) return doctor.hospitals;
  if (doctor?.hospital) return [doctor.hospital];
  return [];
}

function getHospitalName(hospital) {
  return hospital?.name || hospital?.hospitalName || 'Hospital';
}

function DoctorDetailsDrawer({ open, onClose, doctor, onEdit }) {
  const hospitals = getHospitals(doctor);

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 430, p: 3 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Typography variant="h5" fontWeight={700}>
            Doctor Details
          </Typography>

          <Button size="small" variant="outlined" onClick={onEdit}>
            Edit
          </Button>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {!doctor ? (
          <Alert severity="info">Select a doctor to view details.</Alert>
        ) : (
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar sx={{ width: 56, height: 56 }}>{getInitials(getName(doctor))}</Avatar>

              <Box>
                <Typography variant="h6" fontWeight={700}>
                  {getName(doctor)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {getEmail(doctor)}
                </Typography>
              </Box>
            </Stack>

            <Divider />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Specialization
                </Typography>
                <Typography fontWeight={600}>{doctor?.specialization || 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  License Number
                </Typography>
                <Typography fontWeight={600}>{doctor?.licenseNumber || 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Department
                </Typography>
                <Typography fontWeight={600}>{doctor?.department || 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Qualification
                </Typography>
                <Typography fontWeight={600}>{doctor?.qualification || doctor?.qualifications || 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Experience
                </Typography>
                <Typography fontWeight={600}>{doctor?.yearsOfExperience ?? doctor?.experience ?? 'Not provided'}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Availability
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    label={doctor?.available || doctor?.availability ? 'Available' : 'Not marked available'}
                    color={doctor?.available || doctor?.availability ? 'success' : 'default'}
                    size="small"
                  />
                </Box>
              </Grid>
            </Grid>

            <Divider />

            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                Linked Hospitals
              </Typography>

              {hospitals.length === 0 ? (
                <Alert severity="warning">This doctor is not linked to any hospital.</Alert>
              ) : (
                <Stack spacing={1}>
                  {hospitals.map((hospital) => (
                    <Paper key={hospital.id} variant="outlined" sx={{ p: 1.5 }}>
                      <Typography fontWeight={600}>{getHospitalName(hospital)}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {hospital?.address?.district || hospital?.location || 'No location'}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Box>
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}

function DoctorEditDrawer({ open, onClose, doctor, actorId, onSaved }) {
  const [form, setForm] = useState({
    specialization: '',
    licenseNumber: '',
    department: '',
    qualification: '',
    yearsOfExperience: '',
    available: false
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const updateDoctor = useUpdateDoctor();

  useMemo(() => {
    if (!doctor) return;

    setForm({
      specialization: doctor?.specialization || '',
      licenseNumber: doctor?.licenseNumber || '',
      department: doctor?.department || '',
      qualification: doctor?.qualification || doctor?.qualifications || '',
      yearsOfExperience: doctor?.yearsOfExperience ?? doctor?.experience ?? '',
      available: Boolean(doctor?.available || doctor?.availability)
    });
  }, [doctor]);

  const handleChange = (field) => (event) => {
    const value = field === 'available' ? event.target.value === 'true' : event.target.value;

    setForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!doctor) return;

    try {
      setSaving(true);
      setError('');

      const payload = {
        specialization: form.specialization,
        licenseNumber: form.licenseNumber,
        department: form.department,
        qualification: form.qualification,
        yearsOfExperience: form.yearsOfExperience === '' ? null : Number(form.yearsOfExperience),
        available: form.available
      };

      await updateDoctor.mutateAsync({ userId: getUserId(doctor), payload, actorId });
      await onSaved?.();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update doctor profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 430, p: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Edit Doctor Profile
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Update doctor professional details.
        </Typography>

        <Divider sx={{ my: 2 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={2}>
          <TextField label="Specialization" value={form.specialization} onChange={handleChange('specialization')} fullWidth />

          <TextField label="License Number" value={form.licenseNumber} onChange={handleChange('licenseNumber')} fullWidth />

          <TextField label="Department" value={form.department} onChange={handleChange('department')} fullWidth />

          <TextField
            label="Qualification"
            value={form.qualification}
            onChange={handleChange('qualification')}
            fullWidth
            multiline
            minRows={2}
          />

          <TextField
            label="Years of Experience"
            type="number"
            value={form.yearsOfExperience}
            onChange={handleChange('yearsOfExperience')}
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel>Availability</InputLabel>
            <Select label="Availability" value={String(form.available)} onChange={handleChange('available')}>
              <MenuItem value="true">Available</MenuItem>
              <MenuItem value="false">Not Available</MenuItem>
            </Select>
          </FormControl>

          <Stack direction="row" spacing={1} justifyContent="flex-end">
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

function LinkHospitalDrawer({ open, onClose, doctor, onSaved }) {
  const { hospitals = [], isLoading } = useHospitals?.() || {};
  const [hospitalId, setHospitalId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const linkDoctorToHospital = useLinkDoctorToHospital();

  const linkedHospitalIds = getHospitals(doctor).map((hospital) => hospital.id);

  const availableHospitals = hospitals.filter((hospital) => !linkedHospitalIds.includes(hospital.id));

  const handleLink = async () => {
    if (!doctor || !hospitalId) return;

    try {
      setSaving(true);
      setError('');

      await linkDoctorToHospital.mutateAsync({ userId: getUserId(doctor), hospitalId });
      await onSaved?.();

      setHospitalId('');
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to link doctor to hospital.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 430, p: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Link Doctor to Hospital
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Assign {doctor ? getName(doctor) : 'doctor'} to a hospital.
        </Typography>

        <Divider sx={{ my: 2 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={2}>
          <FormControl fullWidth>
            <InputLabel>Hospital</InputLabel>
            <Select label="Hospital" value={hospitalId} onChange={(event) => setHospitalId(event.target.value)} disabled={isLoading}>
              {availableHospitals.map((hospital) => (
                <MenuItem key={hospital.id} value={hospital.id}>
                  {getHospitalName(hospital)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {availableHospitals.length === 0 && (
            <Alert severity="info">No available hospital found or this doctor is already linked to all listed hospitals.</Alert>
          )}

          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button onClick={onClose}>Cancel</Button>
            <Button variant="contained" onClick={handleLink} disabled={!hospitalId || saving}>
              {saving ? 'Linking...' : 'Link Hospital'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Drawer>
  );
}

export default function DoctorsPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  const { doctors, totalElements, isLoading, isError, mutate } = useDoctors({ page, size });

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [actionError, setActionError] = useState('');
  const unlinkDoctorFromHospital = useUnlinkDoctorFromHospital();
  const deleteDoctor = useDeleteDoctor();

  // Replace this with your logged-in user id from auth context.
  const actorId = localStorage.getItem('userId');

  const handleView = (doctor) => {
    setSelectedDoctor(doctor);
    setDetailsOpen(true);
  };

  const handleEdit = (doctor) => {
    setSelectedDoctor(doctor);
    setEditOpen(true);
  };

  const handleLink = (doctor) => {
    setSelectedDoctor(doctor);
    setLinkOpen(true);
  };

  const handleUnlink = async (doctor, hospitalId) => {
    const confirmed = window.confirm('Unlink this doctor from this hospital?');
    if (!confirmed) return;

    try {
      setActionError('');
      await unlinkDoctorFromHospital.mutateAsync({ doctorId: getDoctorId(doctor), hospitalId });
      await mutate();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to unlink doctor from hospital.');
    }
  };

  const handleDelete = async (doctor) => {
    const confirmed = window.confirm('Delete this doctor profile?');
    if (!confirmed) return;

    try {
      setActionError('');
      await deleteDoctor.mutateAsync(getUserId(doctor));
      await mutate();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to delete doctor profile.');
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
            Doctors
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage doctor profiles, hospital assignment, availability, and professional details.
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
          Failed to load doctors.
        </Alert>
      )}

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Doctor</TableCell>
                <TableCell>Specialization</TableCell>
                <TableCell>License</TableCell>
                <TableCell>Hospitals</TableCell>
                <TableCell>Status</TableCell>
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
                        Loading doctors...
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : doctors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Alert severity="info">No doctors found.</Alert>
                  </TableCell>
                </TableRow>
              ) : (
                doctors.map((doctor) => {
                  const name = getName(doctor);
                  const hospitals = getHospitals(doctor);

                  return (
                    <TableRow key={getDoctorId(doctor)} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar>{getInitials(name)}</Avatar>
                          <Box>
                            <Typography fontWeight={700}>{name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {getEmail(doctor)}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>{doctor?.specialization || 'Not provided'}</TableCell>

                      <TableCell>{doctor?.licenseNumber || 'Not provided'}</TableCell>

                      <TableCell>
                        {hospitals.length === 0 ? (
                          <Chip label="Not linked" size="small" />
                        ) : (
                          <Stack spacing={0.5}>
                            {hospitals.slice(0, 2).map((hospital) => (
                              <Stack key={hospital.id} direction="row" spacing={0.5} alignItems="center">
                                <Chip label={getHospitalName(hospital)} size="small" color="primary" variant="outlined" />

                                <Tooltip title="Unlink hospital">
                                  <IconButton size="small" onClick={() => handleUnlink(doctor, hospital.id)}>
                                    <DisconnectOutlined />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            ))}

                            {hospitals.length > 2 && (
                              <Typography variant="caption" color="text.secondary">
                                +{hospitals.length - 2} more
                              </Typography>
                            )}
                          </Stack>
                        )}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={doctor?.available || doctor?.availability ? 'Available' : 'Not Available'}
                          color={doctor?.available || doctor?.availability ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Tooltip title="View">
                          <IconButton onClick={() => handleView(doctor)}>
                            <EyeOutlined />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Edit">
                          <IconButton onClick={() => handleEdit(doctor)}>
                            <EditOutlined />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Link hospital">
                          <IconButton onClick={() => handleLink(doctor)}>
                            <LinkOutlined />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete">
                          <IconButton color="error" onClick={() => handleDelete(doctor)}>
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
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>

      <DoctorDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        doctor={selectedDoctor}
        onEdit={() => {
          setDetailsOpen(false);
          setEditOpen(true);
        }}
      />

      <DoctorEditDrawer open={editOpen} onClose={() => setEditOpen(false)} doctor={selectedDoctor} actorId={actorId} onSaved={mutate} />

      <LinkHospitalDrawer open={linkOpen} onClose={() => setLinkOpen(false)} doctor={selectedDoctor} onSaved={mutate} />
    </Box>
  );
}
