import { useMemo, useState } from 'react';

// material-ui
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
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
  Typography
} from '@mui/material';

// icons
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';

// hooks
import { useOnboardStaff, useUsers } from '../../hooks/useUsers';

const USER_STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];
const USER_ROLES = ['DOCTOR', 'HOSPITAL_ADMIN', 'ADMIN'];

const initialForm = {
  username: '',
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  password: '',
  userRole: 'DOCTOR'
};

function getUsersFromPage(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function getTotalElements(payload) {
  if (typeof payload?.totalElements === 'number') return payload.totalElements;
  if (typeof payload?.total === 'number') return payload.total;
  if (Array.isArray(payload)) return payload.length;
  return 0;
}

function getStatusColor(status) {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'INACTIVE':
      return 'default';
    case 'SUSPENDED':
      return 'error';
    default:
      return 'default';
  }
}

function getFullName(user) {
  const firstName = user?.firstName || '';
  const lastName = user?.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || user?.name || 'Unknown User';
}

export default function UsersPage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [status, setStatus] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const [form, setForm] = useState(initialForm);

  const queryParams = useMemo(
    () => ({
      page,
      size,
      sort: 'createdAt,desc',
      ...(status ? { status } : {})
    }),
    [page, size, status]
  );

  const { data, isLoading, isError, error, refetch, isFetching } = useUsers(queryParams);

  const onboardStaff = useOnboardStaff();

  const users = getUsersFromPage(data);
  const totalElements = getTotalElements(data);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setSize(Number(event.target.value));
    setPage(0);
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(0);
  };

  const handleOpenCreate = () => {
    setForm(initialForm);
    setOpenCreate(true);
  };

  const handleCloseCreate = () => {
    if (onboardStaff.isPending) return;
    setOpenCreate(false);
  };

  const handleFormChange = (field) => (event) => {
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    onboardStaff.mutate(form, {
      onSuccess: () => {
        setOpenCreate(false);
        setForm(initialForm);
      }
    });
  };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Users
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View system users and onboard hospital staff.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => refetch()} disabled={isFetching}>
            Refresh
          </Button>

          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Add User
          </Button>
        </Stack>
      </Stack>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select value={status} label="Status" onChange={handleStatusChange}>
                <MenuItem value="">All</MenuItem>
                {USER_STATUSES.map((item) => (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error?.response?.data?.message || 'Failed to load users.'}
        </Alert>
      )}

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created At</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ py: 4 }}>
                      <CircularProgress size={22} />
                      <Typography>Loading users...</Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography sx={{ py: 4 }} color="text.secondary">
                      No users found.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow hover key={user.id || user.userId}>
                    <TableCell>
                      <Typography fontWeight={600}>{getFullName(user)}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {user.id || user.userId}
                      </Typography>
                    </TableCell>

                    <TableCell>{user.email || '-'}</TableCell>

                    <TableCell>{user.phoneNumber || user.phone || '-'}</TableCell>

                    <TableCell>
                      <Chip size="small" label={user.userRole || user.role || 'UNKNOWN'} variant="outlined" />
                    </TableCell>

                    <TableCell>
                      <Chip size="small" label={user.status || 'UNKNOWN'} color={getStatusColor(user.status)} />
                    </TableCell>

                    <TableCell>{user.createdAt ? new Date(user.createdAt).toLocaleString() : '-'}</TableCell>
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
          onPageChange={handleChangePage}
          rowsPerPage={size}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 20, 50]}
        />
      </Paper>

      <Dialog open={openCreate} onClose={handleCloseCreate} fullWidth maxWidth="sm">
        <DialogTitle>Add User</DialogTitle>

        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent>
            {onboardStaff.isError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {onboardStaff.error?.response?.data?.message || 'Failed to create user.'}
              </Alert>
            )}

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField label="Username" value={form.username} onChange={handleFormChange('username')} fullWidth required />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField label="First Name" value={form.firstName} onChange={handleFormChange('firstName')} fullWidth required />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField label="Last Name" value={form.lastName} onChange={handleFormChange('lastName')} fullWidth required />
              </Grid>

              <Grid item xs={12}>
                <TextField label="Email" type="email" value={form.email} onChange={handleFormChange('email')} fullWidth required />
              </Grid>

              <Grid item xs={12}>
                <TextField label="Phone Number" value={form.phoneNumber} onChange={handleFormChange('phoneNumber')} fullWidth required />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Temporary Password"
                  type="password"
                  value={form.password}
                  onChange={handleFormChange('password')}
                  fullWidth
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>User Role</InputLabel>
                  <Select value={form.userRole} label="User Role" onChange={handleFormChange('userRole')}>
                    {USER_ROLES.map((role) => (
                      <MenuItem key={role} value={role}>
                        {role}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions>
            <Button onClick={handleCloseCreate} disabled={onboardStaff.isPending}>
              Cancel
            </Button>

            <Button type="submit" variant="contained" disabled={onboardStaff.isPending}>
              {onboardStaff.isPending ? 'Saving...' : 'Save User'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
