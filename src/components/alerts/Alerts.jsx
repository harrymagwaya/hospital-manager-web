import { useState } from 'react';
import { Box, Button, Chip, Drawer, IconButton, Stack, Typography, Divider } from '@mui/material';
import { Table, message, Popconfirm } from 'antd';

import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined';
import LocalHospitalOutlined from '@mui/icons-material/LocalHospitalOutlined';
import CancelOutlined from '@mui/icons-material/CancelOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';

import { useAlerts, useCancelAlert, useCheckInToBed, useDeleteAlert, useMarkAlertAsArrived } from 'hooks/useEmergencyAlerts';

function getAlertsFromPage(payload) {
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

function statusColor(status) {
  switch (status) {
    case 'PENDING':
      return 'warning';
    case 'ON_THE_WAY':
      return 'info';
    case 'ARRIVED':
      return 'secondary';
    case 'OCCUPIED':
    case 'COMPLETED':
      return 'success';
    case 'FAILED':
      return 'error';
    case 'CANCELLED':
      return 'default';
    default:
      return 'default';
  }
}

export default function AlertsPage() {
  const [page, setPage] = useState(0);
  const [selectedAlert, setSelectedAlert] = useState(null);

  const actorId = localStorage.getItem('userId');

  const { data, isLoading } = useAlerts({ page, size: 20 });
  const markArrived = useMarkAlertAsArrived();
  const checkIn = useCheckInToBed();
  const cancelAlert = useCancelAlert();
  const deleteAlert = useDeleteAlert();

  const alerts = getAlertsFromPage(data);
  const totalElements = getTotalElements(data);

  const handleAction = async (action, alertId) => {
    try {
      if (action === 'arrive') await markArrived.mutateAsync({ alertId, actorId });
      if (action === 'checkIn') await checkIn.mutateAsync({ alertId, actorId });
      if (action === 'cancel') await cancelAlert.mutateAsync(alertId);
      if (action === 'delete') await deleteAlert.mutateAsync(alertId);

      setSelectedAlert(null);
      message.success('Action completed successfully');
    } catch (error) {
      message.error(error?.response?.data?.message || 'Action failed');
    }
  };

  const columns = [
    {
      title: 'Patient',
      dataIndex: 'patientId',
      render: (id) => (
        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
          {id}
        </Typography>
      )
    },
    {
      title: 'Hospital',
      dataIndex: 'hospitalId',
      render: (id) => id || 'Not selected'
    },
    {
      title: 'Bed Type',
      dataIndex: 'requestedBedType'
    },
    {
      title: 'ETA',
      dataIndex: 'estimatedArrivalTimeMinutes',
      render: (eta) => (eta ? `${eta} mins` : 'N/A')
    },
    {
      title: 'Alert Status',
      dataIndex: 'status',
      render: (status) => <Chip size="small" label={status} color={statusColor(status)} />
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      render: (date) => (date ? new Date(date).toLocaleString() : 'N/A')
    },
    {
      title: 'Action',
      render: (_, alert) => (
        <IconButton size="small" onClick={() => setSelectedAlert(alert)}>
          <VisibilityOutlined fontSize="small" />
        </IconButton>
      )
    }
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h4">Emergency Alerts</Typography>
          <Typography color="text.secondary">View alert status and manage emergency actions.</Typography>
        </Box>

        <Typography color="text.secondary">Total: {totalElements}</Typography>
      </Stack>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={alerts}
        loading={isLoading}
        pagination={{
          current: page + 1,
          pageSize: 20,
          total: totalElements,
          onChange: (newPage) => setPage(newPage - 1)
        }}
      />

      <Drawer anchor="right" open={Boolean(selectedAlert)} onClose={() => setSelectedAlert(null)} PaperProps={{ sx: { width: 460, p: 3 } }}>
        {selectedAlert && (
          <Stack spacing={2}>
            <Box>
              <Typography variant="h5">Alert Details</Typography>
              <Chip sx={{ mt: 1 }} label={selectedAlert.status} color={statusColor(selectedAlert.status)} />
            </Box>

            <Divider />

            <Typography>
              <b>Alert ID:</b> {selectedAlert.id}
            </Typography>
            <Typography>
              <b>Patient ID:</b> {selectedAlert.patientId}
            </Typography>
            <Typography>
              <b>Hospital ID:</b> {selectedAlert.hospitalId || 'Not selected'}
            </Typography>
            <Typography>
              <b>Admission ID:</b> {selectedAlert.admissionId || 'N/A'}
            </Typography>
            <Typography>
              <b>Bed Type:</b> {selectedAlert.requestedBedType}
            </Typography>
            <Typography>
              <b>Bed Number:</b> {selectedAlert.bedNumber || 'N/A'}
            </Typography>
            <Typography>
              <b>ETA:</b> {selectedAlert.estimatedArrivalTimeMinutes || 'N/A'} mins
            </Typography>
            <Typography>
              <b>Created:</b> {selectedAlert.createdAt ? new Date(selectedAlert.createdAt).toLocaleString() : 'N/A'}
            </Typography>
            <Typography>
              <b>Notes:</b> {selectedAlert.patientNotes || 'No notes'}
            </Typography>
            <Typography>
              <b>Message:</b> {selectedAlert.message || 'N/A'}
            </Typography>

            <Divider />

            <Typography variant="h6">Actions</Typography>

            {selectedAlert.status === 'ON_THE_WAY' && (
              <Button variant="contained" startIcon={<DoneAllOutlined />} onClick={() => handleAction('arrive', selectedAlert.id)}>
                Mark Patient Arrived
              </Button>
            )}

            {selectedAlert.status === 'ARRIVED' && (
              <Button
                variant="contained"
                color="success"
                startIcon={<LocalHospitalOutlined />}
                onClick={() => handleAction('checkIn', selectedAlert.id)}
              >
                Check Patient Into Bed
              </Button>
            )}

            {['PENDING', 'ON_THE_WAY', 'ARRIVED'].includes(selectedAlert.status) && (
              <Button
                variant="outlined"
                color="warning"
                startIcon={<CancelOutlined />}
                onClick={() => handleAction('cancel', selectedAlert.id)}
              >
                Cancel Alert
              </Button>
            )}

            {['PENDING', 'FAILED', 'CANCELLED', 'COMPLETED'].includes(selectedAlert.status) && (
              <Popconfirm title="Delete this alert?" onConfirm={() => handleAction('delete', selectedAlert.id)}>
                <Button variant="outlined" color="error" startIcon={<DeleteOutlineOutlined />}>
                  Delete Alert
                </Button>
              </Popconfirm>
            )}

            {['OCCUPIED', 'COMPLETED', 'CANCELLED', 'FAILED'].includes(selectedAlert.status) && (
              <Typography color="text.secondary">No active workflow action available for this alert status.</Typography>
            )}
          </Stack>
        )}
      </Drawer>
    </Box>
  );
}
