'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, Stethoscope, FileText, X, ChevronLeft, ChevronRight, Loader2, Filter, MoreVertical, CheckCircle, AlertCircle, Clock as ClockIcon } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatDate, formatDateTime, formatCurrency } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';

interface Appointment {
  id: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  notes?: string;
  doctor: { id: string; fullName: string; specialty: string; avatarUrl?: string; consultationFee: number };
  hospital: { id: string; name: string; address: string; city: string; state: string };
  prescription?: { id: string; fileUrl: string } | null;
  reports: Array<{ id: string; fileUrl: string; reportType: string }>;
}

interface AppointmentsResponse {
  items: Appointment[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'warning' as const, icon: ClockIcon },
  confirmed: { label: 'Confirmed', color: 'success' as const, icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'neutral' as const, icon: X },
  completed: { label: 'Completed', color: 'info' as const, icon: CheckCircle },
  'no-show': { label: 'No Show', color: 'error' as const, icon: AlertCircle },
};

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

export default function AppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('status') || '');
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['appointments', 'customer', searchParams.toString()],
    queryFn: async () => {
      const response = await api.get(endpoints.appointments.list, { params: Object.fromEntries(searchParams) });
      return response.data.data as AppointmentsResponse;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => api.patch(endpoints.appointments.update(id), { status: 'cancelled' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment cancelled');
    },
    onError: () => toast.error('Failed to cancel appointment'),
  });

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams);
    if (tab === 'upcoming') {
      params.delete('status');
    } else if (tab === 'past') {
      params.delete('status');
    } else {
      params.set('status', tab);
    }
    params.set('page', '1');
    setSearchParams(params);
  };

  const handleCancel = (id: string) => {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      cancelMutation.mutate(id);
    }
  };

  const getFilteredAppointments = () => {
    if (!data) return [];
    const now = new Date();
    switch (activeTab) {
      case 'upcoming':
        return data.items.filter(a => ['pending', 'confirmed'].includes(a.status) && new Date(a.slotDate) >= now);
      case 'past':
        return data.items.filter(a => ['completed', 'no-show', 'cancelled'].includes(a.status) || new Date(a.slotDate) < now);
      default:
        return data.items;
    }
  };

  const appointments = getFilteredAppointments();

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">My Appointments</h1>
                <p className="mt-1 text-body text-text-secondary">Manage and track your medical appointments</p>
              </div>
              <Button asChild>
                <Link to="/dashboard/doctors">Book New Appointment</Link>
              </Button>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <div className="flex flex-wrap gap-2" role="tablist">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  role="tab"
                  aria-selected={activeTab === tab.value}
                  onClick={() => handleTabChange(tab.value)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-body-sm font-medium transition-all duration-fast',
                    activeTab === tab.value
                      ? 'bg-vital-500 text-white'
                      : 'bg-navy-100 dark:bg-navy-800 text-text-secondary hover:bg-vital-100 dark:hover:bg-vital-900/30'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </SlideUp>

          <SlideUp delay={0.2}>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} variant="hover" padding="lg" className="animate-pulse">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-navy-100 dark:bg-navy-800" />
                      <div className="flex-1 space-y-3">
                        <div className="h-5 bg-navy-100 dark:bg-navy-800 rounded w-3/4" />
                        <div className="h-4 bg-navy-100 dark:bg-navy-800 rounded w-1/2" />
                        <div className="h-4 bg-navy-100 dark:bg-navy-800 rounded w-1/3" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : appointments.length === 0 ? (
              <Card variant="hover" padding="xl" className="text-center">
                <Calendar className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <h3 className="font-display text-heading-lg text-text-primary mb-2">
                  {activeTab === 'upcoming' ? 'No upcoming appointments' : activeTab === 'past' ? 'No past appointments' : 'No appointments found'}
                </h3>
                <p className="text-body text-text-secondary mb-4">
                  {activeTab === 'upcoming' ? 'Book an appointment with a specialist' : 'Your appointment history will appear here'}
                </p>
                {activeTab === 'upcoming' && (
                  <Button asChild>
                    <Link to="/dashboard/doctors">Find a Doctor</Link>
                  </Button>
                )}
              </Card>
            ) : (
              <StaggerContainer className="space-y-4">
                {appointments.map((apt, i) => (
                  <StaggerItem key={apt.id} delay={i * 0.05}>
                    <Link to={`/dashboard/appointments/${apt.id}`} className="block">
                      <Card variant="hover" padding="lg" className={cn(
                        'transition-all duration-fast',
                        apt.status === 'confirmed' && 'border-vital-200 dark:border-vital-800',
                        apt.status === 'pending' && 'border-warm-200 dark:border-warm-800',
                        apt.status === 'cancelled' && 'opacity-70',
                      )}>
                        <div className="flex items-start gap-4">
                          <Avatar src={apt.doctor.avatarUrl} name={apt.doctor.fullName} size="lg" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-4 mb-2">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <h3 className="font-semibold text-text-primary truncate">Dr. {apt.doctor.fullName}</h3>
                                <Badge variant={STATUS_CONFIG[apt.status].color} dot>
                                  {STATUS_CONFIG[apt.status].label}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 text-body-sm text-text-muted">
                                <span className="font-semibold text-text-primary">{formatCurrency(apt.doctor.consultationFee)}</span>
                              </div>
                            </div>
                            <p className="text-body-sm text-text-muted mb-1">{apt.doctor.specialty}</p>
                            <div className="flex flex-wrap items-center gap-4 text-body-sm text-text-muted">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDate(apt.slotDate)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {apt.startTime} - {apt.endTime}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {apt.hospital.name}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {apt.prescription && (
                              <Button variant="ghost" size="sm" icon={<FileText className="w-4 h-4" />}>
                                Prescription
                              </Button>
                            )}
                            {apt.reports.length > 0 && (
                              <Button variant="ghost" size="sm" icon={<FileText className="w-4 h-4" />}>
                                {apt.reports.length} Report{apt.reports.length > 1 ? 's' : ''}
                              </Button>
                            )}
                            {['pending', 'confirmed'].includes(apt.status) && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleCancel(apt.id); }}
                                className="text-status-error hover:bg-status-error/10"
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}

            {data && data.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button variant="outline" size="sm" disabled={data.page === 1} onClick={() => {
                  const params = new URLSearchParams(searchParams);
                  params.set('page', String(data.page - 1));
                  setSearchParams(params);
                }}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="px-4 text-body-sm text-text-secondary">Page {data.page} of {data.totalPages}</span>
                <Button variant="outline" size="sm" disabled={data.page === data.totalPages} onClick={() => {
                  const params = new URLSearchParams(searchParams);
                  params.set('page', String(data.page + 1));
                  setSearchParams(params);
                }}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}