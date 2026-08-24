'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Download, Eye, Search, Filter, Calendar, X, Loader2, MoreVertical } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack, Grid } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatDate, formatDateTime } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import { cn } from '../../lib/utils';

interface Prescription {
  id: string;
  fileUrl: string;
  createdAt: string;
  appointment: {
    id: string;
    slotDate: string;
    doctor: { fullName: string; specialty: string };
  };
}

interface MedicalReport {
  id: string;
  fileUrl: string;
  reportType: string;
  createdAt: string;
  appointment: {
    id: string;
    slotDate: string;
    doctor: { fullName: string; specialty: string };
  };
}

interface RecordsData {
  prescriptions: Prescription[];
  reports: MedicalReport[];
}

const REPORT_TYPE_LABELS = {
  lab: 'Lab Report',
  imaging: 'Imaging',
  discharge: 'Discharge Summary',
  other: 'Other',
};

const REPORT_TYPE_COLORS = {
  lab: 'info',
  imaging: 'vital',
  discharge: 'warning',
  other: 'neutral',
} as const;

export default function RecordsPage() {
  const [activeTab, setActiveTab] = useState<'prescriptions' | 'reports'>('prescriptions');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['records', 'customer'],
    queryFn: async () => {
      const response = await api.get('/api/records/customer');
      return response.data.data as RecordsData;
    },
  });

  const filteredPrescriptions = data?.prescriptions.filter(p =>
    p.appointment.doctor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.appointment.doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const filteredReports = data?.reports.filter(r =>
    r.appointment.doctor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.appointment.doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
    REPORT_TYPE_LABELS[r.reportType as keyof typeof REPORT_TYPE_LABELS].toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Health Records</h1>
                <p className="mt-1 text-body text-text-secondary">Access your prescriptions and medical reports</p>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <div className="flex flex-wrap gap-2" role="tablist">
              <button
                role="tab"
                aria-selected={activeTab === 'prescriptions'}
                onClick={() => setActiveTab('prescriptions')}
                className={cn(
                  'px-4 py-2 rounded-lg text-body-sm font-medium transition-all duration-fast',
                  activeTab === 'prescriptions'
                    ? 'bg-vital-500 text-white'
                    : 'bg-navy-100 dark:bg-navy-800 text-text-secondary hover:bg-vital-100 dark:hover:bg-vital-900/30'
                )}
              >
                Prescriptions <Badge variant="primary" className="ml-2">{data?.prescriptions.length || 0}</Badge>
              </button>
              <button
                role="tab"
                aria-selected={activeTab === 'reports'}
                onClick={() => setActiveTab('reports')}
                className={cn(
                  'px-4 py-2 rounded-lg text-body-sm font-medium transition-all duration-fast',
                  activeTab === 'reports'
                    ? 'bg-vital-500 text-white'
                    : 'bg-navy-100 dark:bg-navy-800 text-text-secondary hover:bg-vital-100 dark:hover:bg-vital-900/30'
                )}
              >
                Reports <Badge variant="primary" className="ml-2">{data?.reports.length || 0}</Badge>
              </button>
            </div>
          </SlideUp>

          <SlideUp delay={0.2}>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by doctor, specialty, type..."
                  className="pl-10"
                />
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.3}>
            {isLoading ? (
              <Grid cols={3}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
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
              </Grid>
            ) : activeTab === 'prescriptions' ? (
              filteredPrescriptions.length === 0 ? (
                <Card variant="hover" padding="xl" className="text-center">
                  <FileText className="w-12 h-12 text-text-muted mx-auto mb-4" />
                  <h3 className="font-display text-heading-lg text-text-primary mb-2">No prescriptions found</h3>
                  <p className="text-body text-text-secondary mb-4">
                    {searchQuery ? 'Try adjusting your search' : 'Prescriptions from completed appointments will appear here'}
                  </p>
                </Card>
              ) : (
                <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredPrescriptions.map((rx, i) => (
                    <StaggerItem key={rx.id} delay={i * 0.05}>
                      <Card variant="hover" padding="lg" className="h-full">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-12 h-12 rounded-xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                            <FileText className="w-6 h-6 text-vital-600 dark:text-vital-400" />
                          </div>
                          <Badge variant="primary">Prescription</Badge>
                        </div>
                        <div className="space-y-2 mb-4">
                          <p className="font-medium text-text-primary">Dr. {rx.appointment.doctor.fullName}</p>
                          <p className="text-body-sm text-text-muted">{rx.appointment.doctor.specialty}</p>
                          <p className="text-body-sm text-text-muted flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(rx.appointment.slotDate)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1" icon={<Eye className="w-4 h-4" />}>
                            View
                          </Button>
                          <Button variant="secondary" size="sm" className="flex-1" icon={<Download className="w-4 h-4" />}>
                            Download
                          </Button>
                        </div>
                      </Card>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )
            ) : (
              filteredReports.length === 0 ? (
                <Card variant="hover" padding="xl" className="text-center">
                  <FileText className="w-12 h-12 text-text-muted mx-auto mb-4" />
                  <h3 className="font-display text-heading-lg text-text-primary mb-2">No reports found</h3>
                  <p className="text-body text-text-secondary mb-4">
                    {searchQuery ? 'Try adjusting your search' : 'Medical reports from appointments will appear here'}
                  </p>
                </Card>
              ) : (
                <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredReports.map((report, i) => (
                    <StaggerItem key={report.id} delay={i * 0.05}>
                      <Card variant="hover" padding="lg" className="h-full">
                        <div className="flex items-start justify-between mb-4">
                          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${REPORT_TYPE_COLORS[report.reportType as keyof typeof REPORT_TYPE_COLORS]}-100 dark:bg-${REPORT_TYPE_COLORS[report.reportType as keyof typeof REPORT_TYPE_COLORS]}-900/30`)}>
                            <FileText className={cn('w-6 h-6', `text-${REPORT_TYPE_COLORS[report.reportType as keyof typeof REPORT_TYPE_COLORS]}-600 dark:text-${REPORT_TYPE_COLORS[report.reportType as keyof typeof REPORT_TYPE_COLORS]}-400`)} />
                          </div>
                          <Badge variant={REPORT_TYPE_COLORS[report.reportType as keyof typeof REPORT_TYPE_COLORS]}>
                            {REPORT_TYPE_LABELS[report.reportType as keyof typeof REPORT_TYPE_LABELS]}
                          </Badge>
                        </div>
                        <div className="space-y-2 mb-4">
                          <p className="font-medium text-text-primary">Dr. {report.appointment.doctor.fullName}</p>
                          <p className="text-body-sm text-text-muted">{report.appointment.doctor.specialty}</p>
                          <p className="text-body-sm text-text-muted flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(report.appointment.slotDate)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1" icon={<Eye className="w-4 h-4" />}>
                            View
                          </Button>
                          <Button variant="secondary" size="sm" className="flex-1" icon={<Download className="w-4 h-4" />}>
                            Download
                          </Button>
                        </div>
                      </Card>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )
            )}
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}