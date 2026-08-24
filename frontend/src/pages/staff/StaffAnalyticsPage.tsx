'use client';

import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Users, Building2, Stethoscope, Calendar, Activity, BarChart3, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Container, Section, Stack, Grid } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatCurrency } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import { useAuthStore } from '../../store';
import { cn } from '../../lib/utils';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function StaffAnalyticsPage() {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['staff-analytics'],
    queryFn: async () => {
      const response = await api.get(endpoints.staff.analytics);
      return response.data.data;
    },
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <Section className="min-h-[60vh] flex items-center justify-center">
        <Container>
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-vital-500 border-t-transparent rounded-full animate-spin" />
          </div>
        </Container>
      </Section>
    );
  }

  const analytics = data!;

  const barChartData = {
    labels: Object.keys(analytics.appointmentsByStatus),
    datasets: [
      {
        label: 'Appointments',
        data: Object.values(analytics.appointmentsByStatus),
        backgroundColor: ['#3a9d85', '#c8a34d', '#2d7d6a', '#b91c1c', '#3b82f6'],
        borderRadius: 8,
      },
    ],
  };

  const doughnutData = {
    labels: Object.keys(analytics.assessmentsByUrgency),
    datasets: [
      {
        data: Object.values(analytics.assessmentsByUrgency),
        backgroundColor: ['#2d7d6a', '#3a9d85', '#c8a34d', '#b91c1c'],
        borderWidth: 0,
      },
    ],
  };

  const lineChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'New Users',
        data: [120, 150, 180, 220, 190, 250, 280, 300, 270, 320, 350, 380],
        borderColor: '#3a9d85',
        backgroundColor: 'rgba(58, 157, 133, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Appointments',
        data: [80, 100, 130, 160, 140, 190, 210, 230, 200, 240, 260, 280],
        borderColor: '#526980',
        backgroundColor: 'rgba(82, 105, 128, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } },
    },
  };

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Platform Analytics</h1>
                <p className="mt-1 text-body text-text-secondary">Comprehensive platform metrics and insights</p>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <Grid cols={3}>
              {[
                { label: 'Total Users', value: analytics.overview.totalUsers, icon: Users, color: 'vital' },
                { label: 'Hospitals', value: analytics.overview.totalHospitals, icon: Building2, color: 'navy' },
                { label: 'Doctors', value: analytics.overview.totalDoctors, icon: Stethoscope, color: 'warm' },
                { label: 'Appointments', value: analytics.overview.totalAppointments, icon: Calendar, color: 'info' },
                { label: 'Assessments', value: analytics.overview.totalAssessments, icon: Activity, color: 'success' },
                { label: 'Pending Approvals', value: analytics.overview.pendingHospitals, icon: BarChart3, color: 'warning' },
              ].map((stat, i) => (
                <StaggerItem key={stat.label} delay={i * 0.05}>
                  <Card variant="hover" padding="md">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-body-sm text-text-muted">{stat.label}</p>
                        <p className="font-display text-heading-xl text-text-primary font-bold">{stat.value.toLocaleString()}</p>
                      </div>
                      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${stat.color}-100 dark:bg-${stat.color}-900/30`)}>
                        <stat.icon className={cn('w-6 h-6', `text-${stat.color}-600 dark:text-${stat.color}-400`)} />
                      </div>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </Grid>
          </SlideUp>

          <SlideUp delay={0.2}>
            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StaggerItem delay={0}>
                <Card variant="hover" padding="lg" className="h-[400px]">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4">Appointments by Status</h2>
                  <Bar data={barChartData} options={chartOptions} />
                </Card>
              </StaggerItem>

              <StaggerItem delay={0.1}>
                <Card variant="hover" padding="lg" className="h-[400px]">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4">Assessments by Urgency</h2>
                  <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.3}>
            <Card variant="hover" padding="lg" className="h-[400px]">
              <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4">Platform Growth (12 Months)</h2>
              <Line data={lineChartData} options={chartOptions} />
            </Card>
          </SlideUp>

          <SlideUp delay={0.4}>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'User Growth', value: '+23%', trend: 'up', color: 'success' },
                { label: 'Appointment Volume', value: '+18%', trend: 'up', color: 'vital' },
                { label: 'Assessment Accuracy', value: '94.2%', trend: 'up', color: 'info' },
                { label: 'Avg. Response Time', value: '2.3 min', trend: 'down', color: 'warning' },
              ].map((metric, i) => (
                <StaggerItem key={metric.label} delay={i * 0.05}>
                  <Card variant="hover" padding="lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-body-sm text-text-muted">{metric.label}</p>
                      <TrendingUp className={cn('w-5 h-5', metric.trend === 'up' ? 'text-success-500' : 'text-status-error')} />
                    </div>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{metric.value}</p>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}