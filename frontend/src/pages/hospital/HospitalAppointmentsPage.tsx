'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, User, Stethoscope, MapPin, Search, Filter, ChevronLeft, ChevronRight, MoreVertical, CheckCircle, X, AlertCircle, Loader2, Edit, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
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
  user: { id: string; fullName: string; email: string; phone: string };
  doctor: { id: string; fullName: string; specialty: string; avatarUrl?: string };
}

interface AppointmentsResponse {
  items: Appointment[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'warning' as const },
  confirmed: { label: 'Confirmed', color: 'success' as const },
  cancelled: { label: 'Cancelled', color: 'neutral' as const },
  completed: { label: 'Completed', color: 'info' as const },
  'no-show': { label: 'No Show', color: 'error' as const },
};

export default function HospitalAppointmentsPage() {
  const [searchParams, setSearchParams] = useState(new URLSearchParams({ page: '1', pageSize: '20' }));
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['hospital-appointments', searchParams.toString()],
    queryFn: async () => {
      const response = await api.get(endpoints.hospital.appointments, { params: Object.fromEntries(searchParams) });
      return response.data.data as AppointmentsResponse;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Appointment['status'] }) =>
      api.patch(`/api/hospital/appointments/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-appointments'] });
      toast.success('Appointment updated');
    },
    onError: () => toast.error('Failed to update appointment'),
  });

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  };

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Appointment Management</h1>
                <p className="mt-1 text-body text-text-secondary">Manage all appointments for your hospital</p>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <Card variant="hover" padding="lg">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="label">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); handleFilterChange('status', e.target.value); }}
                    className="input"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="no-show">No Show</option>
                  </select>
                </div>
                <div>
                  <label className="label">Date</label>
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => { setDateFilter(e.target.value); handleFilterChange('date', e.target.value); }}
                    icon={<Calendar className="w-5 h-5" />}
                  />
                </div>
                <div>
                  <label className="label">Doctor</label>
                  <Input
                    value={doctorFilter}
                    onChange={(e) => { setDoctorFilter(e.target.value); handleFilterChange('doctorId', e.target.value); }}
                    placeholder="Search doctor..."
                    icon={<User className="w-5 h-5" />}
                  />
                </div>
                <div className="flex items-end">
                  <Button variant="outline" onClick={() => {
                    setStatusFilter(''); setDateFilter(''); setDoctorFilter('');
                    setSearchParams({ page: '1', pageSize: '20' });
                  }}>
                    Clear Filters
                  </Button>
                </div>
              </div>
            </Card>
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
            ) : data?.items.length === 0 ? (
              <Card variant="hover" padding="xl" className="text-center">
                <Calendar className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <h3 className="font-display text-heading-lg text-text-primary mb-2">No appointments found</h3>
                <p className="text-body text-text-secondary">Try adjusting your filters</p>
              </Card>
            ) : (
              <>
                <StaggerContainer className="space-y-4">
                  {data.items.map((apt, i) => (
                    <StaggerItem key={apt.id} delay={i * 0.05}>
                      <Card variant="hover" padding="lg">
                        <div className="flex items-start gap-4">
                          <Avatar src={apt.doctor.avatarUrl} name={apt.doctor.fullName} size="lg" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-4 mb-2">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold text-text-primary">{apt.user.fullName}</h3>
                                  <Badge variant={STATUS_CONFIG[apt.status].color} dot>
                                    {STATUS_CONFIG[apt.status].label}
                                  </Badge>
                                </div>
                                <p className="text-body-sm text-text-muted">Dr. {apt.doctor.fullName} • {apt.doctor.specialty}</p>
                              </div>
                              <div className="flex items-center gap-2 text-body-sm text-text-muted">
                                <span className="font-semibold text-text-primary">{formatCurrency(0)}</span>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-body-sm text-text-muted">
                              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(apt.slotDate)}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{apt.startTime} - {apt.endTime}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {apt.status === 'pending' && (
                              <>
                                <Button variant="success" size="sm" onClick={() => updateStatusMutation.mutate({ id: apt.id, status: 'confirmed' })}>
                                  <CheckCircle className="w-4 h-4 mr-1" /> Confirm
                                </Button>
                                <Button variant="danger" size="sm" onClick={() => updateStatusMutation.mutate({ id: apt.id, status: 'cancelled' })}>
                                  <X className="w-4 h-4 mr-1" /> Cancel
                                </Button>
                              </>
                            )}
                            {apt.status === 'confirmed' && (
                              <>
                                <Button variant="success" size="sm" onClick={() => updateStatusMutation.mutate({ id: apt.id, status: 'completed' })}>
                                  <CheckCircle className="w-4 h-4 mr-1" /> Complete
                                </Button>
                                <Button variant="danger" size="sm" onClick={() => updateStatusMutation.mutate({ id: apt.id, status: 'cancelled' })}>
                                  <X className="w-4 h-4 mr-1" /> Cancel
                                </Button>
                              </>
                            )}
                            <Button variant="ghost" size="sm" asChild>
                              <a href={`/hospital/appointments/${apt.id}`}>View</a>
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </StaggerItem>
                  ))}
                </StaggerContainer>

                {data && data.totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <Button variant="outline" size="sm" disabled={data.page === 1} onClick={() => handleFilterChange('page', String(data.page - 1))}>
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="px-4 text-body-sm text-text-secondary">Page {data.page} of {data.totalPages}</span>
                    <Button variant="outline" size="sm" disabled={data.page === data.totalPages} onClick={() => handleFilterChange('page', String(data.page + 1))}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}