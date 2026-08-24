'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, MapPin, Stethoscope, Calendar, Star, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack, Grid } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatCurrency } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import { cn } from '../../lib/utils';

interface Doctor {
  id: string;
  fullName: string;
  specialty: string;
  qualification: string;
  experienceYears: number;
  consultationFee: number;
  availableSlots: Array<{ dayOfWeek: number; startTime: string; endTime: string; isAvailable: boolean }>;
  bio?: string;
  avatarUrl?: string;
  hospital: { id: string; name: string; city: string; state: string; address: string };
}

interface DoctorsResponse {
  items: Doctor[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const SPECIALTIES = [
  'Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Neurology',
  'Gastroenterology', 'Endocrinology', 'Pulmonology', 'Rheumatology', 'Urology',
  'Ophthalmology', 'Otolaryngology', 'Psychiatry', 'Oncology', 'General Practice',
];

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [specialtyFilter, setSpecialtyFilter] = useState(searchParams.get('specialty') || '');
  const [cityFilter, setCityFilter] = useState(searchParams.get('city') || '');
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['doctors', searchParams.toString()],
    queryFn: async () => {
      const response = await api.get(endpoints.doctors.list, { params: Object.fromEntries(searchParams) });
      return response.data.data as DoctorsResponse;
    },
  });

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  };

  const handleSpecialtyChange = (value: string) => {
    setSpecialtyFilter(value);
    handleFilterChange('specialty', value);
  };

  const handleCityChange = (value: string) => {
    setCityFilter(value);
    handleFilterChange('city', value);
  };

  const clearFilters = () => {
    setSpecialtyFilter('');
    setCityFilter('');
    setSearchParams({ page: '1', pageSize: '10' });
  };

  const hasFilters = specialtyFilter || cityFilter || searchParams.get('minFee') || searchParams.get('maxFee');

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Find Doctors</h1>
                <p className="mt-1 text-body text-text-secondary">
                  Search specialists by specialty, location, and availability
                </p>
              </div>
              <Button variant="outline" onClick={() => setShowFilters(!showFilters)} icon={<Filter className="w-4 h-4" />}>
                Filters {hasFilters && <Badge variant="primary" className="ml-1">Active</Badge>}
              </Button>
            </div>
          </SlideUp>

          {showFilters && (
            <SlideUp delay={0.1}>
              <Card variant="hover" padding="lg" className="bg-vital-50/50 dark:bg-vital-900/10 border-vital-200/50 dark:border-vital-800/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-text-primary">Filters</h3>
                  {hasFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>Clear All</Button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="label">Specialty</label>
                    <select
                      value={specialtyFilter}
                      onChange={(e) => handleSpecialtyChange(e.target.value)}
                      className="input"
                    >
                      <option value="">All Specialties</option>
                      {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">City</label>
                    <Input
                      value={cityFilter}
                      onChange={(e) => handleCityChange(e.target.value)}
                      placeholder="e.g., San Francisco"
                      icon={<MapPin className="w-5 h-5" />}
                    />
                  </div>
                  <div>
                    <label className="label">Min Fee ($)</label>
                    <Input
                      type="number"
                      value={searchParams.get('minFee') || ''}
                      onChange={(e) => handleFilterChange('minFee', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="label">Max Fee ($)</label>
                    <Input
                      type="number"
                      value={searchParams.get('maxFee') || ''}
                      onChange={(e) => handleFilterChange('maxFee', e.target.value)}
                      placeholder="500"
                    />
                  </div>
                </div>
              </Card>
            </SlideUp>
          )}

          <SlideUp delay={0.2}>
            <div className="flex items-center justify-between">
              <p className="text-body-sm text-text-secondary">
                {data ? `Showing ${(data.page - 1) * data.pageSize + 1}-${Math.min(data.page * data.pageSize, data.total)} of ${data.total} doctors` : 'Loading...'}
              </p>
              <div className="flex items-center gap-2">
                <label className="text-body-sm text-text-secondary">Sort by:</label>
                <select className="input w-auto" defaultValue="fee-asc">
                  <option value="fee-asc">Fee: Low to High</option>
                  <option value="fee-desc">Fee: High to Low</option>
                  <option value="experience-desc">Experience: High to Low</option>
                  <option value="name-asc">Name: A-Z</option>
                </select>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.3}>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
              </div>
            ) : data?.items.length === 0 ? (
              <Card variant="hover" padding="xl" className="text-center">
                <Search className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <h3 className="font-display text-heading-lg text-text-primary mb-2">No doctors found</h3>
                <p className="text-body text-text-secondary mb-4">Try adjusting your filters or search criteria</p>
                <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
              </Card>
            ) : (
              <>
                <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.items.map((doctor, i) => (
                    <StaggerItem key={doctor.id} delay={i * 0.05}>
                      <Link to={`/dashboard/doctors/${doctor.id}`}>
                        <Card variant="hover" padding="lg" className="h-full transition-all duration-fast group">
                          <div className="flex items-start gap-4">
                            <Avatar src={doctor.avatarUrl} name={doctor.fullName} size="lg" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-text-primary group-hover:text-vital-600 dark:group-hover:text-vital-400 transition-colors">
                                  Dr. {doctor.fullName}
                                </h3>
                                <Badge variant="primary" size="sm">{doctor.specialty}</Badge>
                              </div>
                              <p className="text-body-sm text-text-muted mb-1">{doctor.qualification} • {doctor.experienceYears} years exp.</p>
                              <p className="text-body-sm text-text-muted flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {doctor.hospital.name}, {doctor.hospital.city}, {doctor.hospital.state}
                              </p>
                              <div className="mt-3 flex items-center gap-4 text-body-sm">
                                <span className="font-semibold text-text-primary">{formatCurrency(doctor.consultationFee)}</span>
                                <span className="text-text-muted">per consultation</span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-4 pt-4 border-t border-border-light dark:border-border-dark flex items-center justify-between">
                            <span className="text-body-sm text-text-muted">
                              {doctor.availableSlots.filter(s => s.isAvailable).length} slots available
                            </span>
                            <Button variant="primary" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                              Book
                            </Button>
                          </div>
                        </Card>
                      </Link>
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