import { useState, useMemo } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { alpha, useTheme } from '@mui/material/styles';

// icons
import BellOutlined from '@ant-design/icons/BellOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ExclamationCircleOutlined from '@ant-design/icons/ExclamationCircleOutlined';
import CloseCircleOutlined from '@ant-design/icons/CloseCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import WarningOutlined from '@ant-design/icons/WarningOutlined';
import InfoCircleOutlined from '@ant-design/icons/InfoCircleOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import FilterOutlined from '@ant-design/icons/FilterOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import ArrowRightOutlined from '@ant-design/icons/ArrowRightOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import DashboardOutlined from '@ant-design/icons/DashboardOutlined';
import HospitalOutlined from '@ant-design/icons/HospitalOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';

// ==============================|| CONSTANTS ||============================== //

const ALERT_SEVERITY = {
  CRITICAL: {
    label: 'CRITICAL',
    tone: '#dc2626',
    bg: alpha('#dc2626', 0.06),
    border: alpha('#dc2626', 0.15),
    icon: <CloseCircleOutlined />
  },
  HIGH: {
    label: 'HIGH',
    tone: '#ea580c',
    bg: alpha('#ea580c', 0.06),
    border: alpha('#ea580c', 0.15),
    icon: <ExclamationCircleOutlined />
  },
  MEDIUM: {
    label: 'MEDIUM',
    tone: '#d97706',
    bg: alpha('#d97706', 0.06),
    border: alpha('#d97706', 0.15),
    icon: <WarningOutlined />
  },
  LOW: {
    label: 'LOW',
    tone: '#2563eb',
    bg: alpha('#2563eb', 0.06),
    border: alpha('#2563eb', 0.15),
    icon: <InfoCircleOutlined />
  }
};

const ALERT_STATUS = {
  ACTIVE: {
    label: 'Active',
    tone: '#dc2626',
    bg: alpha('#dc2626', 0.06),
    border: alpha('#dc2626', 0.15)
  },
  ACKNOWLEDGED: {
    label: 'Acknowledged',
    tone: '#d97706',
    bg: alpha('#d97706', 0.06),
    border: alpha('#d97706', 0.15)
  },
  RESOLVED: {
    label: 'Resolved',
    tone: '#059669',
    bg: alpha('#059669', 0.06),
    border: alpha('#059669', 0.15)
  },
  SILENCED: {
    label: 'Silenced',
    tone: '#6b7280',
    bg: alpha('#6b7280', 0.06),
    border: alpha('#6b7280', 0.15)
  }
};

const ALERT_CATEGORIES = [
  { key: 'BED_CAPACITY', label: 'Bed Capacity', color: '#dc2626' },
  { key: 'STAFF_SHORTAGE', label: 'Staff Shortage', color: '#d97706' },
  { key: 'EQUIPMENT_FAILURE', label: 'Equipment', color: '#2563eb' },
  { key: 'SECURITY', label: 'Security', color: '#7c3aed' },
  { key: 'SYSTEM', label: 'System', color: '#6b7280' }
];

// ==============================|| MOCK DATA ||============================== //

const MOCK_ALERTS = [
  {
    id: 'alt-001',
    title: 'ICU bed capacity at 95%',
    message: 'Central General Hospital ICU has only 1 available bed out of 20',
    severity: 'CRITICAL',
    status: 'ACTIVE',
    category: 'BED_CAPACITY',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    triggeredAt: '2026-06-21T09:15:00Z',
    acknowledgedAt: null,
    resolvedAt: null,
    assignedTo: null,
    source: 'BedMonitor'
  },
  {
    id: 'alt-002',
    title: 'Emergency ward staff shortage',
    message: 'Only 2 nurses on duty for 15 patients in ER',
    severity: 'HIGH',
    status: 'ACTIVE',
    category: 'STAFF_SHORTAGE',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    triggeredAt: '2026-06-21T08:30:00Z',
    acknowledgedAt: null,
    resolvedAt: null,
    assignedTo: null,
    source: 'StaffScheduler'
  },
  {
    id: 'alt-003',
    title: 'MRI scanner maintenance overdue',
    message: 'MRI-3 at Metro Medical has exceeded scheduled maintenance by 5 days',
    severity: 'MEDIUM',
    status: 'ACKNOWLEDGED',
    category: 'EQUIPMENT_FAILURE',
    hospitalId: 'hosp-002',
    hospitalName: 'Metro Medical Center',
    triggeredAt: '2026-06-20T14:00:00Z',
    acknowledgedAt: '2026-06-20T15:30:00Z',
    resolvedAt: null,
    assignedTo: 'Dr. Sarah Chen',
    source: 'EquipmentTracker'
  },
  {
    id: 'alt-004',
    title: 'General ward capacity warning',
    message: 'General ward at 82% capacity — 3 beds remaining',
    severity: 'MEDIUM',
    status: 'ACTIVE',
    category: 'BED_CAPACITY',
    hospitalId: 'hosp-002',
    hospitalName: 'Metro Medical Center',
    triggeredAt: '2026-06-21T07:00:00Z',
    acknowledgedAt: null,
    resolvedAt: null,
    assignedTo: null,
    source: 'BedMonitor'
  },
  {
    id: 'alt-005',
    title: 'Unauthorized access attempt',
    message: 'Multiple failed badge swipes at pharmacy entrance',
    severity: 'HIGH',
    status: 'RESOLVED',
    category: 'SECURITY',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    triggeredAt: '2026-06-19T22:00:00Z',
    acknowledgedAt: '2026-06-19T22:15:00Z',
    resolvedAt: '2026-06-19T22:45:00Z',
    assignedTo: 'Security Team',
    source: 'AccessControl'
  },
  {
    id: 'alt-006',
    title: 'Database connection latency',
    message: 'Patient record DB response time > 2000ms for 10 minutes',
    severity: 'LOW',
    status: 'SILENCED',
    category: 'SYSTEM',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    triggeredAt: '2026-06-21T06:00:00Z',
    acknowledgedAt: '2026-06-21T06:05:00Z',
    resolvedAt: null,
    assignedTo: 'DevOps Team',
    source: 'SystemMonitor'
  },
  {
    id: 'alt-007',
    title: 'Maternity ward nearing capacity',
    message: 'Maternity ward at 88% — 2 beds remaining',
    severity: 'MEDIUM',
    status: 'ACTIVE',
    category: 'BED_CAPACITY',
    hospitalId: 'hosp-002',
    hospitalName: 'Metro Medical Center',
    triggeredAt: '2026-06-21T10:00:00Z',
    acknowledgedAt: null,
    resolvedAt: null,
    assignedTo: null,
    source: 'BedMonitor'
  },
  {
    id: 'alt-008',
    title: 'Ventilator V-204 malfunction',
    message: 'Intermittent pressure readings on ventilator in ICU-204',
    severity: 'CRITICAL',
    status: 'ACKNOWLEDGED',
    category: 'EQUIPMENT_FAILURE',
    hospitalId: 'hosp-001',
    hospitalName: 'Central General Hospital',
    triggeredAt: '2026-06-21T05:30:00Z',
    acknowledgedAt: '2026-06-21T06:00:00Z',
    resolvedAt: null,
    assignedTo: 'Biomedical Team',
    source: 'EquipmentTracker'
  }
];

// ==============================|| HELPERS ||============================== //

function getSeverityMeta(severity) {
  return ALERT_SEVERITY[severity] || ALERT_SEVERITY.LOW;
}

function getStatusMeta(status) {
  return ALERT_STATUS[status] || ALERT_STATUS.ACTIVE;
}

function getCategoryMeta(category) {
  return ALERT_CATEGORIES.find((c) => c.key === category) || ALERT_CATEGORIES[4];
}

function formatTimeAgo(date) {
  if (!date) return '—';
  const now = new Date();
  const then = new Date(date);
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatDateTime(date) {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// ==============================|| COMPONENTS ||============================== //

function SeverityBadge({ severity }) {
  const meta = getSeverityMeta(severity);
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
        {meta.label}
      </Typography>
    </Box>
  );
}

function StatusBadge({ status }) {
  const meta = getStatusMeta(status);
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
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

function StatCard({ label, value, subtext, tone, icon }) {
  return (
    <Paper
      sx={{
        p: 2.5,
        borderRadius: 0.5,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        transition: 'border-color 0.2s',
        '&:hover': { borderColor: tone ? alpha(tone, 0.3) : 'divider' }
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Stack spacing={1}>
          <Typography
            variant="caption"
            color="text.secondary"
            fontSize="0.7rem"
            fontWeight={600}
            sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
          >
            {label}
          </Typography>
          <Typography variant="h4" fontWeight={700} fontSize="1.75rem" sx={{ color: tone || 'text.primary' }}>
            {value}
          </Typography>
          {subtext && (
            <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
              {subtext}
            </Typography>
          )}
        </Stack>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 0.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tone ? alpha(tone, 0.08) : alpha('#6b7280', 0.08),
            border: '1px solid',
            borderColor: tone ? alpha(tone, 0.15) : alpha('#6b7280', 0.15)
          }}
        >
          <Box sx={{ color: tone || '#6b7280', fontSize: 18, display: 'flex', alignItems: 'center' }}>{icon}</Box>
        </Box>
      </Stack>
    </Paper>
  );
}

function AlertRow({ alert, onAcknowledge, onResolve }) {
  const severityMeta = getSeverityMeta(alert.severity);
  const statusMeta = getStatusMeta(alert.status);
  const categoryMeta = getCategoryMeta(alert.category);

  return (
    <Stack
      direction="row"
      spacing={2}
      alignItems="flex-start"
      sx={{
        px: 3,
        py: 2.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:hover': { backgroundColor: alpha('#f9fafb', 0.5) },
        transition: 'background-color 0.15s',
        cursor: 'pointer'
      }}
    >
      {/* Severity indicator */}
      <Box
        sx={{
          width: 3,
          height: 48,
          borderRadius: 0.5,
          backgroundColor: severityMeta.tone,
          flexShrink: 0,
          mt: 0.5
        }}
      />

      {/* Content */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" mb={0.5}>
          <SeverityBadge severity={alert.severity} />
          <StatusBadge status={alert.status} />
          <Box
            sx={{
              display: 'inline-flex',
              px: 1,
              py: 0.25,
              borderRadius: 0.5,
              backgroundColor: alpha(categoryMeta.color, 0.08),
              border: '1px solid',
              borderColor: alpha(categoryMeta.color, 0.15)
            }}
          >
            <Typography
              variant="caption"
              fontWeight={700}
              fontSize="0.65rem"
              sx={{ color: categoryMeta.color, textTransform: 'uppercase', letterSpacing: 0.5 }}
            >
              {categoryMeta.label}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" fontSize="0.75rem" sx={{ ml: 'auto' }}>
            {formatTimeAgo(alert.triggeredAt)}
          </Typography>
        </Stack>

        <Typography variant="body1" fontWeight={600} fontSize="0.9375rem" sx={{ mb: 0.5 }}>
          {alert.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" fontSize="0.875rem" sx={{ mb: 1.5, lineHeight: 1.5 }}>
          {alert.message}
        </Typography>

        <Stack direction="row" spacing={2} alignItems="center">
          <Stack direction="row" spacing={0.75} alignItems="center">
            <HospitalOutlined style={{ fontSize: 12, color: '#9ca3af' }} />
            <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
              {alert.hospitalName}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <ClockCircleOutlined style={{ fontSize: 12, color: '#9ca3af' }} />
            <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
              {formatDateTime(alert.triggeredAt)}
            </Typography>
          </Stack>
          {alert.assignedTo && (
            <Stack direction="row" spacing={0.75} alignItems="center">
              <UserOutlined style={{ fontSize: 12, color: '#9ca3af' }} />
              <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                {alert.assignedTo}
              </Typography>
            </Stack>
          )}
          <Typography variant="caption" color="text.secondary" fontSize="0.75rem" fontFamily="monospace">
            {alert.source}
          </Typography>
        </Stack>
      </Box>

      {/* Actions */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
        {alert.status === 'ACTIVE' && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => onAcknowledge?.(alert.id)}
            sx={{
              borderRadius: 0.5,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.75rem',
              borderColor: '#d97706',
              color: '#d97706',
              '&:hover': { backgroundColor: alpha('#d97706', 0.04) }
            }}
          >
            Acknowledge
          </Button>
        )}
        {(alert.status === 'ACTIVE' || alert.status === 'ACKNOWLEDGED') && (
          <Button
            size="small"
            variant="contained"
            onClick={() => onResolve?.(alert.id)}
            sx={{
              borderRadius: 0.5,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.75rem',
              backgroundColor: '#059669',
              '&:hover': { backgroundColor: '#047857' }
            }}
          >
            Resolve
          </Button>
        )}
        <Tooltip title="View details">
          <IconButton size="small" sx={{ borderRadius: 0.5 }}>
            <EyeOutlined style={{ fontSize: 16, color: '#6b7280' }} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Stack>
  );
}

function StatusOverviewBar() {
  const stats = useMemo(() => {
    const total = MOCK_ALERTS.length;
    const active = MOCK_ALERTS.filter((a) => a.status === 'ACTIVE').length;
    const acknowledged = MOCK_ALERTS.filter((a) => a.status === 'ACKNOWLEDGED').length;
    const resolved = MOCK_ALERTS.filter((a) => a.status === 'RESOLVED').length;
    const silenced = MOCK_ALERTS.filter((a) => a.status === 'SILENCED').length;
    return { total, active, acknowledged, resolved, silenced };
  }, []);

  const segments = [
    { key: 'active', value: stats.active, color: '#dc2626', label: 'Active' },
    { key: 'acknowledged', value: stats.acknowledged, color: '#d97706', label: 'Acknowledged' },
    { key: 'resolved', value: stats.resolved, color: '#059669', label: 'Resolved' },
    { key: 'silenced', value: stats.silenced, color: '#6b7280', label: 'Silenced' }
  ];

  return (
    <Paper
      sx={{
        p: 3,
        borderRadius: 0.5,
        border: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={700} fontSize="1rem">
            Alert Status Overview
          </Typography>
          <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
            {stats.total} total alerts
          </Typography>
        </Stack>

        {/* Distribution bar */}
        <Box
          sx={{
            position: 'relative',
            height: 8,
            borderRadius: 0.25,
            backgroundColor: alpha('#e5e7eb', 0.5),
            overflow: 'hidden',
            display: 'flex'
          }}
        >
          {segments.map((seg) => {
            const pct = stats.total > 0 ? (seg.value / stats.total) * 100 : 0;
            return (
              <Tooltip key={seg.key} title={`${seg.label}: ${seg.value} (${Math.round(pct)}%)`}>
                <Box
                  sx={{
                    width: `${pct}%`,
                    height: '100%',
                    backgroundColor: seg.color,
                    transition: 'width 0.5s ease',
                    '&:hover': { opacity: 0.8 }
                  }}
                />
              </Tooltip>
            );
          })}
        </Box>

        {/* Legend */}
        <Stack direction="row" spacing={3}>
          {segments.map((seg) => (
            <Stack key={seg.key} direction="row" spacing={1} alignItems="center">
              <Box sx={{ width: 8, height: 8, borderRadius: 0.5, backgroundColor: seg.color }} />
              <Typography variant="caption" fontWeight={600} fontSize="0.75rem" color="text.secondary">
                {seg.label}
              </Typography>
              <Typography variant="caption" fontWeight={700} fontSize="0.75rem">
                {seg.value}
              </Typography>
            </Stack>
          ))}
        </Stack>

        <Divider />

        {/* Severity breakdown */}
        <Stack spacing={1.5}>
          <Typography
            variant="caption"
            fontWeight={700}
            fontSize="0.7rem"
            sx={{ textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}
          >
            By Severity
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(ALERT_SEVERITY).map(([key, meta]) => {
              const count = MOCK_ALERTS.filter((a) => a.severity === key).length;
              return (
                <Grid size={{ xs: 6, md: 3 }} key={key}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{
                      p: 1.5,
                      borderRadius: 0.5,
                      backgroundColor: meta.bg,
                      border: '1px solid',
                      borderColor: meta.border
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ color: meta.tone, fontSize: 14, display: 'flex', alignItems: 'center' }}>{meta.icon}</Box>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        fontSize="0.75rem"
                        sx={{ color: meta.tone, textTransform: 'uppercase' }}
                      >
                        {meta.label}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" fontWeight={700} fontSize="0.875rem" sx={{ color: meta.tone }}>
                      {count}
                    </Typography>
                  </Stack>
                </Grid>
              );
            })}
          </Grid>
        </Stack>
      </Stack>
    </Paper>
  );
}

// ==============================|| PAGE ||============================== //

export default function AlertDashboard() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState(MOCK_ALERTS);

  const filteredAlerts = useMemo(() => {
    let result = alerts;
    if (activeTab === 1) result = result.filter((a) => a.status === 'ACTIVE');
    if (activeTab === 2) result = result.filter((a) => a.status === 'ACKNOWLEDGED');
    if (activeTab === 3) result = result.filter((a) => a.status === 'RESOLVED');
    if (filterSeverity !== 'ALL') result = result.filter((a) => a.severity === filterSeverity);
    if (searchQuery)
      result = result.filter(
        (a) => a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.message.toLowerCase().includes(searchQuery.toLowerCase())
      );
    return result.sort((a, b) => new Date(b.triggeredAt) - new Date(a.triggeredAt));
  }, [alerts, activeTab, filterSeverity, searchQuery]);

  const stats = useMemo(() => {
    const total = alerts.length;
    const critical = alerts.filter((a) => a.severity === 'CRITICAL' && a.status === 'ACTIVE').length;
    const active = alerts.filter((a) => a.status === 'ACTIVE').length;
    const unacknowledged = alerts.filter((a) => a.status === 'ACTIVE' && !a.acknowledgedAt).length;
    const avgResolution = '2.4h'; // Mock calculation
    return { total, critical, active, unacknowledged, avgResolution };
  }, [alerts]);

  const handleAcknowledge = (id) => {
    setAlerts(alerts.map((a) => (a.id === id ? { ...a, status: 'ACKNOWLEDGED', acknowledgedAt: new Date().toISOString() } : a)));
  };

  const handleResolve = (id) => {
    setAlerts(alerts.map((a) => (a.id === id ? { ...a, status: 'RESOLVED', resolvedAt: new Date().toISOString() } : a)));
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
                backgroundColor: alpha('#dc2626', 0.08),
                border: '1px solid',
                borderColor: alpha('#dc2626', 0.15)
              }}
            >
              <BellOutlined style={{ color: '#dc2626', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700} fontSize="1.25rem">
                Alert Dashboard
              </Typography>
              <Typography variant="caption" color="text.secondary" fontSize="0.75rem">
                Real-time hospital monitoring and incident tracking
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              variant="outlined"
              size="small"
              startIcon={<ReloadOutlined />}
              sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600, fontSize: '0.75rem' }}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<FilterOutlined />}
              sx={{ borderRadius: 0.5, textTransform: 'none', fontWeight: 600, fontSize: '0.75rem' }}
            >
              Configure
            </Button>
          </Stack>
        </Stack>
      </Grid>

      {/* SUMMARY CARDS */}
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard
          label="Active Alerts"
          value={stats.active}
          subtext={`${stats.unacknowledged} unacknowledged`}
          tone="#dc2626"
          icon={<BellOutlined />}
        />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard
          label="Critical"
          value={stats.critical}
          subtext="Requires immediate attention"
          tone="#dc2626"
          icon={<CloseCircleOutlined />}
        />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard label="Total Alerts" value={stats.total} subtext="Last 7 days" tone="#2563eb" icon={<DashboardOutlined />} />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <StatCard
          label="Avg Resolution"
          value={stats.avgResolution}
          subtext="Time to resolve"
          tone="#059669"
          icon={<CheckCircleOutlined />}
        />
      </Grid>

      {/* STATUS OVERVIEW */}
      <Grid size={12}>
        <StatusOverviewBar />
      </Grid>

      {/* RECENT ALERTS */}
      <Grid size={12}>
        <Paper
          sx={{
            borderRadius: 0.5,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden'
          }}
        >
          {/* Tabs + Toolbar */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1.5}
            sx={{
              px: 2,
              pt: 1,
              pb: 0,
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Tabs
              value={activeTab}
              onChange={(_, v) => setActiveTab(v)}
              sx={{
                minHeight: 40,
                '& .MuiTabs-flexContainer': { gap: 1 }
              }}
            >
              <Tab
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2" fontWeight={600}>
                      All
                    </Typography>
                    <Badge
                      badgeContent={stats.total}
                      color="default"
                      sx={{ '& .MuiBadge-badge': { fontSize: '0.65rem', height: 16, minWidth: 16 } }}
                    />
                  </Stack>
                }
                sx={{ textTransform: 'none', fontWeight: 600, minHeight: 40, px: 2 }}
              />
              <Tab
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2" fontWeight={600}>
                      Active
                    </Typography>
                    <Badge
                      badgeContent={stats.active}
                      color="error"
                      sx={{ '& .MuiBadge-badge': { fontSize: '0.65rem', height: 16, minWidth: 16 } }}
                    />
                  </Stack>
                }
                sx={{ textTransform: 'none', fontWeight: 600, minHeight: 40, px: 2 }}
              />
              <Tab label="Acknowledged" sx={{ textTransform: 'none', fontWeight: 600, minHeight: 40, px: 2 }} />
              <Tab label="Resolved" sx={{ textTransform: 'none', fontWeight: 600, minHeight: 40, px: 2 }} />
            </Tabs>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ pb: 1 }}>
              <TextField
                size="small"
                placeholder="Search alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <SearchOutlined style={{ color: '#9ca3af', marginRight: 8, fontSize: 16 }} />
                }}
                sx={{
                  width: 200,
                  '& .MuiOutlinedInput-root': { borderRadius: 0.5, fontSize: '0.875rem' }
                }}
              />
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <Select
                  value={filterSeverity}
                  onChange={(e) => setFilterSeverity(e.target.value)}
                  displayEmpty
                  sx={{ borderRadius: 0.5, fontSize: '0.875rem' }}
                  renderValue={(v) => (v === 'ALL' ? 'Severity' : v)}
                >
                  <MenuItem value="ALL">All Severities</MenuItem>
                  {Object.entries(ALERT_SEVERITY).map(([key, val]) => (
                    <MenuItem key={key} value={key}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box sx={{ color: val.tone, fontSize: 14, display: 'flex' }}>{val.icon}</Box>
                        <Typography variant="body2">{val.label}</Typography>
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Stack>

          {/* Alert List */}
          {filteredAlerts.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No alerts found
              </Typography>
            </Box>
          ) : (
            filteredAlerts.map((alert) => (
              <AlertRow key={alert.id} alert={alert} onAcknowledge={handleAcknowledge} onResolve={handleResolve} />
            ))
          )}
        </Paper>
      </Grid>
    </Grid>
  );
}
