import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined';
import AssignmentLateOutlined from '@mui/icons-material/AssignmentLateOutlined';
import FolderOpenOutlined from '@mui/icons-material/FolderOpenOutlined';
import VerifiedOutlined from '@mui/icons-material/VerifiedOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { BarChart } from '@mui/x-charts/BarChart';
import { LineChart } from '@mui/x-charts/LineChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { CASE_PRIORITIES, CASE_STATUSES } from '@/api/types';
import { KpiCard } from '@/components/KpiCard';
import { PriorityChip } from '@/components/StatusChip';
import { useCases } from '@/hooks/useCases';
import { formatCurrency, formatDate, formatDays, formatPercent } from '@/lib/format';
import { PRIORITY_LABELS, STATUS_LABELS } from '@/lib/labels';
import {
  computeKpis,
  countByPriority,
  countByStatus,
  isOverdue,
  weeklyCreated,
  workloadByAssignee,
} from '@/lib/metrics';

const CHART_HEIGHT = 300;

export default function DashboardPage() {
  const { data: cases, isLoading, isError, refetch } = useCases();

  const view = useMemo(() => {
    if (!cases) return null;
    const now = Date.now();
    return {
      kpis: computeKpis(cases, now),
      byStatus: countByStatus(cases, CASE_STATUSES),
      byPriority: countByPriority(
        cases.filter((c) => c.status !== 'resolved' && c.status !== 'closed'),
        CASE_PRIORITIES,
      ),
      weekly: weeklyCreated(cases, now, 8),
      workload: workloadByAssignee(cases, now).slice(0, 6),
      overdue: cases
        .filter((c) => isOverdue(c, now))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 6),
    };
  }, [cases]);

  if (isError) {
    return (
      <Alert severity="error" action={<Button onClick={() => void refetch()}>Try again</Button>}>
        The cases could not be loaded.
      </Alert>
    );
  }

  const kpis = view?.kpis;
  const maxLoad = Math.max(1, ...(view?.workload.map((w) => w.open) ?? [1]));

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5">Operations overview</Typography>
        <Typography color="text.secondary">Live view of open work, service levels and team load.</Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            id="open"
            title="Open cases"
            value={String(kpis?.open ?? 0)}
            caption={kpis ? `${kpis.total} cases in total` : undefined}
            icon={<FolderOpenOutlined />}
            loading={isLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            id="overdue"
            title="Overdue"
            value={String(kpis?.overdue ?? 0)}
            caption={kpis ? `Average open age ${formatDays(kpis.avgOpenAgeDays)}` : undefined}
            icon={<AssignmentLateOutlined />}
            color="error"
            loading={isLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            id="sla"
            title="SLA compliance"
            value={formatPercent(kpis?.slaCompliance ?? null)}
            caption="Finished on or before the due day"
            icon={<VerifiedOutlined />}
            color="success"
            loading={isLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            id="exposure"
            title="Value at risk"
            value={formatCurrency(kpis?.exposure ?? 0)}
            caption="Across open cases"
            icon={<AccountBalanceWalletOutlined />}
            color="warning"
            loading={isLoading}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Cases by status" subheader="All cases, current status" />
            <CardContent>
              {view ? (
                <BarChart
                  height={CHART_HEIGHT}
                  xAxis={[{ scaleType: 'band', data: CASE_STATUSES.map((s) => STATUS_LABELS[s]) }]}
                  series={[{ data: CASE_STATUSES.map((s) => view.byStatus[s]), label: 'Cases' }]}
                  slotProps={{ legend: { hidden: true } }}
                />
              ) : (
                <Skeleton variant="rounded" height={CHART_HEIGHT} />
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Open cases by priority" />
            <CardContent>
              {view ? (
                <PieChart
                  height={CHART_HEIGHT}
                  series={[
                    {
                      innerRadius: 55,
                      paddingAngle: 2,
                      cornerRadius: 4,
                      data: CASE_PRIORITIES.map((p, id) => ({ id, label: PRIORITY_LABELS[p], value: view.byPriority[p] })),
                    },
                  ]}
                />
              ) : (
                <Skeleton variant="rounded" height={CHART_HEIGHT} />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="New cases per week" subheader="Last 8 weeks" />
            <CardContent>
              {view ? (
                <LineChart
                  height={CHART_HEIGHT}
                  xAxis={[{ scaleType: 'point', data: view.weekly.labels }]}
                  series={[{ data: view.weekly.values, area: true, label: 'New cases' }]}
                  slotProps={{ legend: { hidden: true } }}
                />
              ) : (
                <Skeleton variant="rounded" height={CHART_HEIGHT} />
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Team workload" subheader="Open cases per person" />
            <CardContent>
              <Stack spacing={2}>
                {(view?.workload ?? []).map((w) => (
                  <Box key={w.assignee}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">{w.assignee}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {w.open} open{w.overdue > 0 ? `, ${w.overdue} overdue` : ''}
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={(w.open / maxLoad) * 100}
                      color={w.overdue > 0 ? 'warning' : 'primary'}
                      sx={{ height: 8, borderRadius: 4, mt: 0.5 }}
                    />
                  </Box>
                ))}
                {isLoading && <Skeleton variant="rounded" height={160} />}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardHeader title="Most overdue" />
            <CardContent sx={{ flexGrow: 1, pt: 0 }}>
              <List dense disablePadding>
                {(view?.overdue ?? []).map((c) => (
                  <ListItem key={c.id} disableGutters secondaryAction={<PriorityChip priority={c.priority} />}>
                    <ListItemText
                      primary={`${c.id}  ${c.customer}`}
                      secondary={`Due ${formatDate(c.dueDate)}`}
                      primaryTypographyProps={{ noWrap: true }}
                    />
                  </ListItem>
                ))}
              </List>
              {view && view.overdue.length === 0 && <Typography color="text.secondary">Nothing is overdue.</Typography>}
            </CardContent>
            <CardActions>
              <Button component={RouterLink} to="/cases?overdue=1" size="small">
                View all overdue
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
