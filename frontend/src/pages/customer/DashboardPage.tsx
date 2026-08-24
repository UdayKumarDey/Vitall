'use client';

import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { HeartPulse, FileText, Calendar, Stethoscope, MessageSquare, ClipboardList, ArrowRight, TrendingUp, Users, Shield, Clock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack, Grid } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatDate, formatDateTime, getInitials } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import { useAuthStore } from '../../store';

interface DashboardData {
  recentAssessments: Array<{
    id: string;
    aiOutput: { urgency: string; possibleConditions: Array<{ name: string }> };
    createdAt: string;
  }>;
  upcomingAppointments: Array<{
    id: string;
    slotDate: string;
    startTime: string;
    status: string;
    doctor: { fullName: string; specialty: string; avatarUrl?: string };
    hospital: { name: string };
  }>;
  pastAppointments: Array<{
    id: string;
    slotDate: string;
    status: string;
    doctor: { fullName: string };
  }>;
  recentPrescriptions: Array<{
    id: string;
    createdAt: string;
    appointment: { doctor: { fullName: string }; slotDate: string };
  }>;
  recentReports: Array<{
    id: string;
    createdAt: string;
    reportType: string;
    appointment: { doctor: { fullName: string }; slotDate: string };
  }>;
  activeChat?: {
    id: string;
    status: string;
    messages: Array<{ content: string; timestamp: string }>;
    advisor?: { fullName: string; avatarUrl?: string };
  };
  stats: {
    totalAssessments: number;
    totalAppointments: number;
    upcomingCount: number;
  };
}

const quickActions = [
  { href: '/dashboard/symptom-checker', label: 'Symptom Checker', icon: HeartPulse, color: 'vital', description: 'Start a new health assessment' },
  { href: '/dashboard/doctors', label: 'Find Doctors', icon: Stethoscope, color: 'navy', description: 'Search and book specialists' },
  { href: '/dashboard/appointments', label: 'Appointments', icon: Calendar, color: 'warm', description: 'Manage your bookings' },
  { href: '/dashboard/chat', label: 'Health Advisor', icon: MessageSquare, color: 'navy', description: 'Chat with a health advisor' },
  { href: '/dashboard/records', label: 'Health Records', icon: ClipboardList, color: 'vital', description: 'View prescriptions & reports' },
  { href: '/dashboard/settings', label: 'Settings', icon: Shield, color: 'navy', description: 'Account & preferences' },
];

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard', 'customer'],
    queryFn: async () => {
      const response = await api.get(endpoints.dashboard.customer);
      return response.data.data as DashboardData;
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

  const data = dashboardData!;

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">
                  Welcome back, {user?.fullName?.split(' ')[0] || 'there'} 👋
                </h1>
                <p className="mt-1 text-body text-text-secondary">
                  Here's your health overview
                </p>
              </div>
              <Button variant="outline" asChild className="hidden sm:inline-flex">
                <Link to="/dashboard/symptom-checker" className="flex items-center gap-2">
                  New Assessment
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Total Assessments</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{data.stats.totalAssessments}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-vital-600 dark:text-vital-400" />
                  </div>
                </div>
              </Card>
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Total Appointments</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{data.stats.totalAppointments}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-navy-100 dark:bg-navy-800 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-navy-600 dark:text-navy-400" />
                  </div>
                </div>
              </Card>
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Upcoming</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">{data.stats.upcomingCount}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-warm-100 dark:bg-warm-900/30 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-warm-600 dark:text-warm-400" />
                  </div>
                </div>
              </Card>
              <Card variant="hover" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-body-sm text-text-muted">Active Chat</p>
                    <p className="font-display text-heading-xl text-text-primary font-bold">
                      {data.activeChat && data.activeChat.status !== 'closed' ? '1' : '0'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-vital-600 dark:text-vital-400" />
                  </div>
                </div>
              </Card>
            </div>
          </SlideUp>

          <SlideUp delay={0.2}>
            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <StaggerItem delay={0}>
                <Card variant="hover" padding="lg" className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Upcoming Appointments</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/dashboard/appointments">View All</Link>
                    </Button>
                  </div>

                  {data.upcomingAppointments.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-50" />
                      <p className="text-body text-text-secondary">No upcoming appointments</p>
                      <Button variant="outline" asChild className="mt-4">
                        <Link to="/dashboard/doctors">Find a Doctor</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {data.upcomingAppointments.slice(0, 4).map((apt) => (
                        <Link key={apt.id} to={`/dashboard/appointments/${apt.id}`} className="block">
                          <div className="flex items-center gap-4 p-4 rounded-lg bg-navy-50 dark:bg-navy-900/30 hover:bg-navy-100 dark:hover:bg-navy-800/50 transition-colors">
                            <Avatar src={apt.doctor.avatarUrl} name={apt.doctor.fullName} size="md" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-text-primary">{apt.doctor.fullName}</p>
                              <p className="text-body-sm text-text-muted">{apt.doctor.specialty} • {apt.hospital.name}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-text-primary">{formatDate(apt.slotDate)}</p>
                              <p className="text-body-sm text-text-muted">{apt.startTime}</p>
                              <Badge variant="info" className="mt-1 capitalize">{apt.status}</Badge>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </Card>
              </StaggerItem>

              <StaggerItem delay={0.1}>
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Recent Assessment</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/dashboard/assessments">View All</Link>
                    </Button>
                  </div>

                  {data.recentAssessments.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-50" />
                      <p className="text-body text-text-secondary">No assessments yet</p>
                      <Button variant="outline" asChild className="mt-4 w-full">
                        <Link to="/dashboard/symptom-checker">Start Assessment</Link>
                      </Button>
                    </div>
                  ) : (
                    <Link to={`/dashboard/assessment/${data.recentAssessments[0].id}`} className="block">
                      <div className="p-4 rounded-lg bg-vital-50 dark:bg-vital-900/30 border border-vital-200 dark:border-vital-800">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-text-primary">
                            {data.recentAssessments[0].aiOutput.possibleConditions[0]?.name || 'General Assessment'}
                          </span>
                          <Badge
                            variant={
                              data.recentAssessments[0].aiOutput.urgency === 'seek-immediate-care' ? 'error' :
                              data.recentAssessments[0].aiOutput.urgency === 'see-a-doctor-soon' ? 'warning' :
                              data.recentAssessments[0].aiOutput.urgency === 'medium' ? 'info' : 'success'
                            }
                          >
                            {data.recentAssessments[0].aiOutput.urgency.replace(/-/g, ' ')}
                          </Badge>
                        </div>
                        <p className="text-body-sm text-text-muted">
                          {formatDateTime(data.recentAssessments[0].createdAt)}
                        </p>
                      </div>
                    </Link>
                  )}
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.3}>
            <div className="flex flex-wrap gap-4">
              {quickActions.map((action) => (
                <StaggerItem key={action.href} delay={0.05}>
                  <Link to={action.href}>
                    <Card variant="hover" padding="md" className="flex-1 min-w-[160px] max-w-xs text-center gradient-border">
                      <div className={`w-12 h-12 rounded-xl bg-${action.color}-100 dark:bg-${action.color}-900/30 flex items-center justify-center mx-auto mb-3`}>
                        <action.icon className={`w-6 h-6 text-${action.color}-600 dark:text-${action.color}-400`} />
                      </div>
                      <h3 className="font-display text-heading-sm text-text-primary font-semibold">{action.label}</h3>
                      <p className="text-body-xs text-text-muted mt-1">{action.description}</p>
                    </Card>
                  </Link>
                </StaggerItem>
              ))}
            </div>
          </SlideUp>

          <SlideUp delay={0.4}>
            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StaggerItem delay={0}>
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Recent Prescriptions</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/dashboard/records">View All</Link>
                    </Button>
                  </div>

                  {data.recentPrescriptions.length === 0 ? (
                    <p className="text-body text-text-secondary text-center py-4">No prescriptions yet</p>
                  ) : (
                    <div className="space-y-3">
                      {data.recentPrescriptions.slice(0, 3).map((rx) => (
                        <div key={rx.id} className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                          <div>
                            <p className="font-medium text-text-primary">Prescription from Dr. {rx.appointment.doctor.fullName}</p>
                            <p className="text-body-sm text-text-muted">{formatDate(rx.appointment.slotDate)}</p>
                          </div>
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </StaggerItem>

              <StaggerItem delay={0.1}>
                <Card variant="hover" padding="lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold">Recent Reports</h2>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/dashboard/records">View All</Link>
                    </Button>
                  </div>

                  {data.recentReports.length === 0 ? (
                    <p className="text-body text-text-secondary text-center py-4">No reports yet</p>
                  ) : (
                    <div className="space-y-3">
                      {data.recentReports.slice(0, 3).map((report) => (
                        <div key={report.id} className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                          <div>
                            <p className="font-medium text-text-primary capitalize">{report.reportType} Report</p>
                            <p className="text-body-sm text-text-muted">Dr. {report.appointment.doctor.fullName} • {formatDate(report.appointment.slotDate)}</p>
                          </div>
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          {data.activeChat && data.activeChat.status !== 'closed' && (
            <SlideUp delay={0.5}>
              <Card variant="hover" padding="lg" className="gradient-border">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold">Active Health Advisor Chat</h2>
                  <Badge variant={data.activeChat.status === 'waiting' ? 'warning' : 'success'} dot>
                    {data.activeChat.status === 'waiting' ? 'Waiting for advisor' : 'Connected'}
                  </Badge>
                </div>
                <Link to={`/dashboard/chat/${data.activeChat.id}`} className="block">
                  <div className="p-4 rounded-lg bg-vital-50 dark:bg-vital-900/30 border border-vital-200 dark:border-vital-800">
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar src={data.activeChat.advisor?.avatarUrl} name={data.activeChat.advisor?.fullName} size="sm" status="online" />
                      <div>
                        <p className="font-medium text-text-primary">{data.activeChat.advisor?.fullName || 'Health Advisor'}</p>
                        <p className="text-body-sm text-text-muted">{data.activeChat.status === 'waiting' ? 'Finding an available advisor...' : 'Chat active'}</p>
                      </div>
                    </div>
                    {data.activeChat.messages.length > 0 && (
                      <p className="text-body-sm text-text-secondary italic">"{data.activeChat.messages[data.activeChat.messages.length - 1].content}"</p>
                    )}
                    <Button variant="primary" size="sm" className="mt-3 w-full">
                      {data.activeChat.status === 'waiting' ? 'Check Status' : 'Continue Chat'}
                    </Button>
                  </div>
                </Link>
              </Card>
            </SlideUp>
          )}

          <SlideUp delay={0.6}>
            <Card variant="glass" padding="lg" className="border border-status-warning/30 bg-status-warning/5 dark:bg-status-warning/10">
              <div className="flex items-start gap-3">
                <Shield className="w-6 h-6 text-status-warning flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-text-primary">Medical Disclaimer</h3>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    VitalBytes provides preliminary health assessments only. This is not a medical diagnosis.
                    Always consult a licensed healthcare professional for medical advice, diagnosis, or treatment.
                    In case of emergency, contact emergency services immediately.
                  </p>
                </div>
              </div>
            </Card>
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}