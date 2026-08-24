'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Search, User, Stethoscope, Calendar, Loader2, Save, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack, Grid } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatCurrency } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';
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
  isActive: boolean;
}

interface DoctorForm {
  fullName: string;
  specialty: string;
  qualification: string;
  experienceYears: number;
  consultationFee: number;
  availableSlots: Array<{ dayOfWeek: number; startTime: string; endTime: string; isAvailable: boolean }>;
  bio: string;
  avatarUrl: string;
}

const SPECIALTIES = [
  'Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Neurology',
  'Gastroenterology', 'Endocrinology', 'Pulmonology', 'Rheumatology', 'Urology',
  'Ophthalmology', 'Otolaryngology', 'Psychiatry', 'Oncology', 'General Practice',
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function HospitalDoctorsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<DoctorForm>({
    fullName: '',
    specialty: '',
    qualification: '',
    experienceYears: 0,
    consultationFee: 0,
    availableSlots: [],
    bio: '',
    avatarUrl: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-doctors'],
    queryFn: async () => {
      const response = await api.get(endpoints.hospital.myHospital);
      return response.data.data.hospital.doctors as Doctor[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: DoctorForm) => api.post(endpoints.hospital.doctors, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-doctors'] });
      toast.success('Doctor added');
      setShowForm(false);
      resetForm();
    },
    onError: () => toast.error('Failed to add doctor'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DoctorForm> }) =>
      api.patch(endpoints.hospital.doctor(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-doctors'] });
      toast.success('Doctor updated');
      setEditingDoctor(null);
      resetForm();
    },
    onError: () => toast.error('Failed to update doctor'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(endpoints.hospital.doctor(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-doctors'] });
      toast.success('Doctor deactivated');
    },
    onError: () => toast.error('Failed to deactivate doctor'),
  });

  const resetForm = () => {
    setFormData({
      fullName: '',
      specialty: '',
      qualification: '',
      experienceYears: 0,
      consultationFee: 0,
      availableSlots: [],
      bio: '',
      avatarUrl: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDoctor) {
      updateMutation.mutate({ id: editingDoctor.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      fullName: doctor.fullName,
      specialty: doctor.specialty,
      qualification: doctor.qualification,
      experienceYears: doctor.experienceYears,
      consultationFee: doctor.consultationFee,
      availableSlots: doctor.availableSlots,
      bio: doctor.bio || '',
      avatarUrl: doctor.avatarUrl || '',
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to deactivate this doctor?')) {
      deleteMutation.mutate(id);
    }
  };

  const addSlot = () => {
    setFormData(prev => ({
      ...prev,
      availableSlots: [...prev.availableSlots, { dayOfWeek: 1, startTime: '09:00', endTime: '12:00', isAvailable: true }],
    }));
  };

  const removeSlot = (index: number) => {
    setFormData(prev => ({
      ...prev,
      availableSlots: prev.availableSlots.filter((_, i) => i !== index),
    }));
  };

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Doctor Roster</h1>
                <p className="mt-1 text-body text-text-secondary">Manage your hospital's doctors and their schedules</p>
              </div>
              <Button onClick={() => { setEditingDoctor(null); resetForm(); setShowForm(true); }} icon={<Plus className="w-4 h-4" />}>
                Add Doctor
              </Button>
            </div>
          </SlideUp>

          {showForm && (
            <SlideUp delay={0.1}>
              <Card variant="hover" padding="lg" className="bg-vital-50/50 dark:bg-vital-900/10 border-vital-200/50 dark:border-vital-800/50">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold">
                    {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
                  </h2>
                  <Button variant="ghost" size="sm" onClick={() => { setShowForm(false); setEditingDoctor(null); resetForm(); }}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      label="Full Name"
                      placeholder="Dr. Jane Smith"
                      required
                    />
                    <Input
                      value={formData.specialty}
                      onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                      label="Specialty"
                      placeholder="Cardiology"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                      label="Qualification"
                      placeholder="MD, FACC"
                    />
                    <Input
                      type="number"
                      value={formData.experienceYears}
                      onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value) || 0 })}
                      label="Experience (years)"
                      placeholder="10"
                    />
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.consultationFee}
                      onChange={(e) => setFormData({ ...formData, consultationFee: parseFloat(e.target.value) || 0 })}
                      label="Consultation Fee ($)"
                      placeholder="250"
                    />
                  </div>
                  <Input
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    label="Bio"
                    placeholder="Brief professional biography"
                    as="textarea"
                    rows={3}
                  />
                  <div>
                    <label className="label">Available Slots</label>
                    <div className="space-y-3">
                      {formData.availableSlots.map((slot, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                          <select
                            value={slot.dayOfWeek}
                            onChange={(e) => setFormData({
                              ...formData,
                              availableSlots: formData.availableSlots.map((s, i) => i === index ? { ...s, dayOfWeek: parseInt(e.target.value) } : s)
                            })}
                            className="input w-32"
                          >
                            {DAYS.map((day, i) => <option key={i} value={i}>{day}</option>)}
                          </select>
                          <Input
                            type="time"
                            value={slot.startTime}
                            onChange={(e) => setFormData({
                              ...formData,
                              availableSlots: formData.availableSlots.map((s, i) => i === index ? { ...s, startTime: e.target.value } : s)
                            })}
                            className="w-32"
                          />
                          <span className="text-text-muted">to</span>
                          <Input
                            type="time"
                            value={slot.endTime}
                            onChange={(e) => setFormData({
                              ...formData,
                              availableSlots: formData.availableSlots.map((s, i) => i === index ? { ...s, endTime: e.target.value } : s)
                            })}
                            className="w-32"
                          />
                          <label className="flex items-center gap-2 text-body-sm">
                            <input
                              type="checkbox"
                              checked={slot.isAvailable}
                              onChange={(e) => setFormData({
                                ...formData,
                                availableSlots: formData.availableSlots.map((s, i) => i === index ? { ...s, isAvailable: e.target.checked } : s)
                              })}
                              className="w-4 h-4 rounded border-navy-300 text-vital-500 focus:ring-vital-500"
                            />
                            Available
                          </label>
                          <Button variant="ghost" size="sm" onClick={() => removeSlot(index)} className="text-status-error">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                      {formData.availableSlots.length < 14 && (
                        <Button variant="outline" type="button" onClick={addSlot} icon={<Plus className="w-4 h-4" />}>
                          Add Slot
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-4 border-t border-border-light dark:border-border-dark">
                    <Button variant="secondary" type="button" onClick={() => { setShowForm(false); setEditingDoctor(null); resetForm(); }}>
                      Cancel
                    </Button>
                    <Button type="submit" loading={createMutation.isPending || updateMutation.isPending} icon={<Save className="w-4 h-4" />}>
                      {editingDoctor ? 'Update Doctor' : 'Add Doctor'}
                    </Button>
                  </div>
                </form>
              </Card>
            </SlideUp>
          )}

          <SlideUp delay={0.2}>
            {isLoading ? (
              <Grid cols={3}>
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
              </Grid>
            ) : data?.length === 0 ? (
              <Card variant="hover" padding="xl" className="text-center">
                <User className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <h3 className="font-display text-heading-lg text-text-primary mb-2">No doctors yet</h3>
                <p className="text-body text-text-secondary mb-4">Add your first doctor to the roster</p>
                <Button onClick={() => setShowForm(true)} icon={<Plus className="w-4 h-4" />}>
                  Add Doctor
                </Button>
              </Card>
            ) : (
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.map((doctor, i) => (
                  <StaggerItem key={doctor.id} delay={i * 0.05}>
                    <Card variant="hover" padding="lg" className={cn('h-full', !doctor.isActive && 'opacity-60')}>
                      <div className="flex items-start gap-4 mb-4">
                        <Avatar src={doctor.avatarUrl} name={doctor.fullName} size="lg" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-text-primary">Dr. {doctor.fullName}</h3>
                            <Badge variant="primary" size="sm">{doctor.specialty}</Badge>
                            {!doctor.isActive && <Badge variant="neutral" size="sm">Inactive</Badge>}
                          </div>
                          <p className="text-body-sm text-text-muted">{doctor.qualification} • {doctor.experienceYears} yrs exp.</p>
                          <p className="text-body-sm text-text-muted mt-1">{formatCurrency(doctor.consultationFee)} / consultation</p>
                        </div>
                      </div>
                      <div className="space-y-2 mb-4">
                        {doctor.availableSlots.filter(s => s.isAvailable).slice(0, 3).map((slot) => (
                          <div key={`${slot.dayOfWeek}-${slot.startTime}`} className="flex items-center gap-2 text-body-sm text-text-muted">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{DAYS[slot.dayOfWeek]}: {slot.startTime} - {slot.endTime}</span>
                          </div>
                        ))}
                        {doctor.availableSlots.filter(s => s.isAvailable).length > 3 && (
                          <span className="text-body-sm text-text-muted">+{doctor.availableSlots.filter(s => s.isAvailable).length - 3} more slots</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(doctor)} className="flex-1">
                          <Edit className="w-4 h-4 mr-1" /> Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(doctor.id)} className="text-status-error flex-1">
                          <Trash2 className="w-4 h-4 mr-1" /> Deactivate
                        </Button>
                      </div>
                    </Card>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}