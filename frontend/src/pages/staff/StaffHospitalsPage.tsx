'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, CheckCircle, X, Loader2, Eye, AlertCircle, Building, Mail, MapPin, Phone, Loader2 as LoaderIcon } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatDateTime } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store';
import { cn } from '../../lib/utils';

interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  licenseNumber: string;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  logoUrl?: string;
  description?: string;
  createdAt: string;
  staff: Array<{ id: string; fullName: string; email: string; phone: string }>;
  _count: { doctors: number };
}

interface HospitalsResponse {
  items: Hospital[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export default function StaffHospitalsPage() {
  const [searchParams, setSearchParams] = useState(new URLSearchParams({ page: '1', pageSize: '20' }));
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['staff-hospitals', searchParams.toString()],
    queryFn: async () => {
      const response = await api.get(endpoints.staff.pendingHospitals, { params: Object.fromEntries(searchParams) });
      return response.data.data as HospitalsResponse;
    },
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'approve' | 'reject' }) =>
      api.patch(endpoints.staff.approveHospital(id), { action }),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ['staff-hospitals'] });
      toast.success(`Hospital ${action}d successfully`);
      setSelectedHospital(null);
    },
    onError: () => toast.error('Failed to process hospital'),
  });

  const handleApprove = (hospital: Hospital, action: 'approve' | 'reject') => {
    setSelectedHospital(hospital);
    approveMutation.mutate({ id: hospital.id, action });
  };

  const handleConfirm = (action: 'approve' | 'reject') => {
    if (selectedHospital) {
      approveMutation.mutate({ id: selectedHospital.id, action });
    }
  };

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Hospital Management</h1>
                <p className="mt-1 text-body text-text-secondary">Review and approve hospital registrations</p>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <div className="flex items-center justify-between">
              <p className="text-body-sm text-text-secondary">
                {data ? `Showing ${(data.page - 1) * data.pageSize + 1}-${Math.min(data.page * data.pageSize, data.total)} of ${data.total} hospitals` : 'Loading...'}
              </p>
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
            ) : data?.items.length === 0 ? (
              <Card variant="hover" padding="xl" className="text-center">
                <Building2 className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <h3 className="font-display text-heading-lg text-text-primary mb-2">No pending hospitals</h3>
                <p className="text-body text-text-secondary">All hospital registrations have been reviewed</p>
              </Card>
            ) : (
              <>
                <StaggerContainer className="space-y-4">
                  {data.items.map((hospital, i) => (
                    <StaggerItem key={hospital.id} delay={i * 0.05}>
                      <Card variant="hover" padding="lg">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 rounded-xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center flex-shrink-0">
                            <Building className="w-8 h-8 text-vital-600 dark:text-vital-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-4 mb-2">
                              <div>
                                <h3 className="font-semibold text-text-primary">{hospital.name}</h3>
                                <Badge variant={hospital.verificationStatus === 'pending' ? 'warning' : hospital.verificationStatus === 'approved' ? 'success' : 'error'}>
                                  {hospital.verificationStatus}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" onClick={() => handleApprove(hospital, 'approve')} disabled={approveMutation.isPending}>
                                  <CheckCircle className="w-4 h-4 mr-1" /> Approve
                                </Button>
                                <Button variant="ghost" size="sm" className="text-status-error" onClick={() => handleApprove(hospital, 'reject')} disabled={approveMutation.isPending}>
                                  <X className="w-4 h-4 mr-1" /> Reject
                                </Button>
                              </div>
                            </div>
                            <p className="text-body-sm text-text-muted mb-1">{hospital.address}, {hospital.city}, {hospital.state}</p>
                            <div className="flex flex-wrap items-center gap-4 text-body-sm text-text-muted">
                              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{hospital.phone}</span>
                              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{hospital.email}</span>
                              <span className="flex items-center gap-1"><Building className="w-3.5 h-3.5" />License: {hospital.licenseNumber}</span>
                              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{hospital._count.doctors} doctors registered</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </StaggerItem>
                  ))}
                </StaggerContainer>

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
</>
              )}
            </SlideUp>

            {selectedHospital && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setSelectedHospital(null)}>
              <div className="bg-surface-DEFAULT dark:bg-surface-dark rounded-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="font-display text-heading-lg text-text-primary mb-4">
                  {approveMutation.variables?.action === 'approve' ? 'Approve Hospital' : 'Reject Hospital'}
                </h3>
                <p className="text-body text-text-secondary mb-6">
                  Are you sure you want to <strong>{approveMutation.variables?.action}</strong> <strong>{selectedHospital.name}</strong>?
                  This will {approveMutation.variables?.action === 'approve' ? 'grant them access to the platform' : 'deny their registration request'}.
                </p>
                <div className="flex gap-3 justify-end">
                  <Button variant="secondary" onClick={() => setSelectedHospital(null)} disabled={approveMutation.isPending}>
                    Cancel
                  </Button>
                  <Button
                    variant={approveMutation.variables?.action === 'approve' ? 'success' : 'danger'}
                    onClick={() => handleConfirm(approveMutation.variables!.action)}
                    loading={approveMutation.isPending}
                  >
                    {approveMutation.variables?.action === 'approve' ? 'Approve' : 'Reject'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Stack>
      </Container>
    </Section>
  );
}