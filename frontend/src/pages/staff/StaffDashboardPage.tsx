'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, Building2, Stethoscope, Calendar, TrendingUp, Shield, BarChart3, Activity, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack, Grid } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatDateTime, formatCurrency } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import { useAuthStore } from '../../store';
import { cn } from '../../lib/utils';

interface StaffDashboardData {
  overview: {
    totalUsers: number;
    totalHospitals: number;
    totalDoctors: number;
    totalAppointments: number;
    totalAssessments: number;
    pendingHospitals: number;
  };
  appointmentsByStatus: Record<string, number>;
  assessmentsByUrgency: Record<string, number>;
  recentAssessments: Array<{
    id: string;
    urgency: string;
    createdAt: string;
    user: { fullName: string; email: string };
  }>;
  recentAppointments: Array<{
    id: string;
    slotDate: string;
    status: string;
    user: { fullName: string };
    doctor: { fullName: string };
    hospital: { name: string };
  }>;
}

export default function StaffDashboardPage() {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'staff'],
    queryFn: async () => {
      const response = await api.get(endpoints.staff.analytics);
      return response.data.data as StaffDashboardData;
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

  const dashboard = data!;

  const statCards = [
    { label: 'Total Users', value: dashboard.overview.totalUsers, icon: Users, color: 'vital' },
    { label: 'Hospitals', value: dashboard.overview.totalHospitals, icon: Building2, color: 'navy' },
    { label: 'Doctors', value: dashboard.overview.totalDoctors, icon: Stethoscope, color: 'warm' },
    { label: 'Appointments', value: dashboard.overview.totalAppointments, icon: Calendar, color: 'info' },
    { label: 'Assessments', value: dashboard.overview.totalAssessments, icon: Activity, color: 'success' },
    { label: 'Pending Approvals', value: dashboard.overview.pendingHospitals, icon: Shield, color: 'warning' },
  ];

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Staff Console</h1>
                <p className="mt-1 text-body text-text-secondary">Platform administration and analytics</p>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <Grid cols={3}>
              {statCards.map((stat, i) => (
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
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Appointments by Status</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/staff/analytics">View Analytics</a>
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {Object.entries(dashboard.appointmentsByStatus).map(([status, count], i) => (
                      <StaggerItem key={status} delay={i * 0.05}>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                          <span className="capitalize font-medium text-text-primary">{status.replace('-', ' ')}</span>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-text-primary">{count}</span>
                            <div className="w-24 h-2 bg-navy-200 dark:bg-navy-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-vital-500 rounded-full transition-all duration-500"
                                style={{ width: `${dashboard.overview.totalAppointments > 0 ? (count / dashboard.overview.totalAppointments) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </StaggerItem>
                    ))}
                  </div>
                </Card>
              </StaggerItem>

              <StaggerItem delay={0.1}>
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Assessments by Urgency</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/staff/analytics">View Analytics</a>
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {Object.entries(dashboard.assessmentsByUrgency).map(([urgency, count], i) => {
                      const urgencyConfig = {
                        low: { label: 'Low', color: 'success' as const },
                        medium: { label: 'Medium', color: 'info' as const },
                        'see-a-doctor-soon': { label: 'See a Doctor Soon', color: 'warning' as const },
                        'seek-immediate-care': { label: 'Seek Immediate Care', color: 'error' as const },
                      };
                      const config = urgencyConfig[urgency as keyof typeof urgencyConfig] || { label: urgency, color: 'neutral' as const };
                      return (
                        <StaggerItem key={urgency} delay={i * 0.05}>
                          <div className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                            <div className="flex items-center gap-3">
                              <Badge variant={config.color} dot>{config.label}</Badge>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-semibold text-text-primary">{count}</span>
                              <div className="w-24 h-2 bg-navy-200 dark:bg-navy-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-vital-500 rounded-full transition-all duration-500"
                                  style={{ width: `${dashboard.overview.totalAssessments > 0 ? (count / dashboard.overview.totalAssessments) * 100 : 0}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </StaggerItem>
                      );
                    })}
                  </div>
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.3}>
            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StaggerItem delay={0}>
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Recent Assessments</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/staff/audit">View All</a>
                    </Button>
                  </div>
                  {dashboard.recentAssessments.length === 0 ? (
                    <p className="text-body text-text-secondary text-center py-4">No recent assessments</p>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.recentAssessments.slice(0, 5).map((assessment, i) => (
                        <StaggerItem key={assessment.id} delay={i * 0.05}>
                          <Link to={`/staff/assessments/${assessment.id}`} className="block">
                            <div className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                              <div>
                                <p className="font-medium text-text-primary">{assessment.user.fullName}</p>
                                <p className="text-body-sm text-text-muted">{assessment.user.email}</p>
                              </div>
                              <div className="text-right">
                                <Badge variant={
                                  assessment.urgency === 'seek-immediate-care' ? 'error' :
                                  assessment.urgency === 'see-a-doctor-soon' ? 'warning' :
                                  assessment.urgency === 'medium' ? 'info' : 'success'
                                }>
                                  {assessment.urgency.replace(/-/g, ' ')}
                                </Badge>
                                <p className="text-body-xs text-text-muted mt-1">{formatDateTime(assessment.createdAt)}</p>
                              </div>
                            </div>
                          </Link>
                        </StaggerItem>
                      ))}
                    </div>
                  )}
                </Card>
              </StaggerItem>

              <StaggerItem delay={0.1}>
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Recent Appointments</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/staff/appointments">View All</a>
                    </Button>
                  </div>
                  {dashboard.recentAppointments.length === 0 ? (
                    <p className="text-body text-text-secondary text-center py-4">No recent appointments</p>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.recentAppointments.slice(0, 5).map((apt, i) => (
                        <StaggerItem key={apt.id} delay={i * 0.05}>
                          <Link to={`/staff/appointments/${apt.id}`} className="block">
                            <div className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                              <div>
                                <p className="font-medium text-text-primary">{apt.user.fullName}</p>
                                <p className="text-body-sm text-text-muted">Dr. {apt.doctor.fullName} • {apt.hospital.name}</p>
                              </div>
                              <div className="text-right">
                                <Badge variant={
                                  apt.status === 'confirmed' ? 'success' :
                                  apt.status === 'pending' ? 'warning' :
                                  apt.status === 'cancelled' ? 'neutral' :
                                  apt.status === 'completed' ? 'info' : 'error'
                                }>
                                  {apt.status.replace('-', ' ')}
                                </Badge>
                                <p className="text-body-xs text-text-muted mt-1">{formatDateTime(apt.slotDate)}</p>
                              </div>
                            </div>
                          </Link>
                        </StaggerItem>
                      ))}
                    </div>
                  )}
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.4}>
            <div className="flex flex-wrap gap-4">
              <Button variant="primary" asChild><a href="/staff/hospitals"><Building2 className="w-4 h-4 mr-2" />Manage Hospitals</a></Button>
              <Button variant="outline" asChild><a href="/staff/analytics"><BarChart3 className="w-4 h-4 mr-2" />Platform Analytics</a></Button>
              <Button variant="outline" asChild><a href="/staff/audit"><Shield className="w-4 h-4 mr-2" />Audit Logs</a></Button>
            </div>
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}