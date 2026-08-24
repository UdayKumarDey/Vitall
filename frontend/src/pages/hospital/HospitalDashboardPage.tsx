'use client';

import { useQuery } from '@tanstack/react-query';
import { Calendar, Users, Stethoscope, TrendingUp, Clock, AlertTriangle, ArrowRight, Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack, Grid } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatDate, formatDateTime, formatCurrency } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import { useAuthStore } from '../../store';
import { cn } from '../../lib/utils';

interface HospitalDashboardData {
  stats: {
    totalDoctors: number;
    totalAppointments: number;
    todayAppointments: number;
    pendingAppointments: number;
  };
  appointmentsByStatus: Record<string, number>;
  doctorWorkload: Array<{
    id: string;
    fullName: string;
    specialty: string;
    _count: { appointments: number };
  }>;
  recentAppointments: Array<{
    id: string;
    slotDate: string;
    startTime: string;
    status: string;
    user: { fullName: string; email: string; phone: string };
    doctor: { fullName: string; specialty: string };
  }>;
}

export default function HospitalDashboardPage() {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'hospital'],
    queryFn: async () => {
      const response = await api.get(endpoints.dashboard.hospital);
      return response.data.data as HospitalDashboardData;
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

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Hospital Dashboard</h1>
                <p className="mt-1 text-body text-text-secondary">Overview of your hospital's operations</p>
              </div>
              <Button asChild variant="primary">
                <a href="/hospital/doctors"><Plus className="w-4 h-4 mr-2" />Add Doctor</a>
              </Button>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <Grid cols={4}>
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Total Doctors</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{dashboard.stats.totalDoctors}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                    <Users className="w-6 h-6 text-vital-600 dark:text-vital-400" />
                  </div>
                </div>
              </Card>
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Total Appointments</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{dashboard.stats.totalAppointments}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-navy-100 dark:bg-navy-800 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-navy-600 dark:text-navy-400" />
                  </div>
                </div>
              </Card>
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Today's Appointments</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{dashboard.stats.todayAppointments}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-warm-100 dark:bg-warm-900/30 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-warm-600 dark:text-warm-400" />
                  </div>
                </div>
              </Card>
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Pending</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{dashboard.stats.pendingAppointments}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-status-warning/10 dark:bg-status-warning/20 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-status-warning" />
                  </div>
                </div>
              </Card>
            </Grid>
          </SlideUp>

          <SlideUp delay={0.2}>
            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StaggerItem delay={0}>
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Doctor Workload</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/hospital/doctors">View All</a>
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {dashboard.doctorWorkload.slice(0, 5).map((doc, i) => (
                      <StaggerItem key={doc.id} delay={i * 0.05}>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                          <div className="flex items-center gap-3">
                            <Avatar name={doc.fullName} size="sm" />
                            <div>
                              <p className="font-medium text-text-primary">Dr. {doc.fullName}</p>
                              <p className="text-body-sm text-text-muted">{doc.specialty}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-text-primary">{doc._count.appointments}</p>
                            <p className="text-body-xs text-text-muted">active appointments</p>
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
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Appointments by Status</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/hospital/appointments">View All</a>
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
                                style={{ width: `${dashboard.stats.totalAppointments > 0 ? (count / dashboard.stats.totalAppointments) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </StaggerItem>
                    ))}
                  </div>
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.3}>
            <Card variant="hover" padding="lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-heading-lg text-text-primary font-semibold">Recent Appointments</h2>
                <Button variant="ghost" size="sm" asChild>
                  <a href="/hospital/appointments">View All</a>
                </Button>
              </div>
              {dashboard.recentAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-50" />
                  <p className="text-body text-text-secondary">No recent appointments</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-body-sm text-text-muted border-b border-border-light dark:border-border-dark">
                        <th className="pb-3 font-medium">Patient</th>
                        <th className="pb-3 font-medium">Doctor</th>
                        <th className="pb-3 font-medium">Date & Time</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.recentAppointments.slice(0, 10).map((apt, i) => (
                        <StaggerItem key={apt.id} delay={i * 0.05}>
                          <tr className="border-b border-border-light/50 dark:border-border-dark/50">
                            <td className="py-4">
                              <div>
                                <p className="font-medium text-text-primary">{apt.user.fullName}</p>
                                <p className="text-body-sm text-text-muted">{apt.user.email}</p>
                              </div>
                            </td>
                            <td className="py-4">
                              <p className="font-medium text-text-primary">Dr. {apt.doctor.fullName}</p>
                              <p className="text-body-sm text-text-muted">{apt.doctor.specialty}</p>
                            </td>
                            <td className="py-4 text-body-sm text-text-secondary">
                              {formatDate(apt.slotDate)} at {apt.startTime}
                            </td>
                            <td className="py-4">
                              <Badge variant={
                                status === 'confirmed' ? 'success' :
                                status === 'pending' ? 'warning' :
                                status === 'cancelled' ? 'neutral' :
                                status === 'completed' ? 'info' : 'error'
                              }>
                                {apt.status.replace('-', ' ')}
                              </Badge>
                            </td>
                            <td className="py-4">
                              <Button variant="ghost" size="sm" asChild>
                                <a href={`/hospital/appointments/${apt.id}`}>View</a>
                              </Button>
                            </td>
                          </tr>
                        </StaggerItem>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}