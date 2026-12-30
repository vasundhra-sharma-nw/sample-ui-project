import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface KpiCardProps {
  id: string;
  title: string;
  value: string;
  caption?: string;
  icon: ReactNode;
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'success' | 'info';
  loading?: boolean;
}

export function KpiCard({ id, title, value, caption, icon, color = 'primary', loading = false }: KpiCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <div>
            <Typography variant="overline" color="text.secondary">
              {title}
            </Typography>
            {loading ? (
              <Skeleton width={90} height={44} />
            ) : (
              <Typography variant="h4" data-testid={`kpi-${id}`}>
                {value}
              </Typography>
            )}
            {caption && (
              <Typography variant="body2" color="text.secondary">
                {caption}
              </Typography>
            )}
          </div>
          <Avatar sx={{ bgcolor: `${color}.main`, color: `${color}.contrastText`, width: 44, height: 44 }}>
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );
}
