'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, X, ChevronLeft, ChevronRight, Check, Loader2, AlertTriangle, HeartPulse, Calendar, User, Stethoscope } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Container, Section, Stack } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { useSymptomCheckerStore } from '../../store';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';

const STEPS = [
  { id: 1, title: 'Symptoms', icon: HeartPulse, description: 'Select your symptoms' },
  { id: 2, title: 'Duration', icon: Calendar, description: 'How long have you had them?' },
  { id: 3, title: 'Severity', icon: AlertTriangle, description: 'Rate the severity' },
  { id: 4, title: 'History', icon: User, description: 'Relevant medical history' },
  { id: 5, title: 'Review', icon: Stethoscope, description: 'Confirm and submit' },
];

const COMMON_SYMPTOMS = [
  'Fever', 'Cough', 'Shortness of breath', 'Chest pain', 'Headache', 'Fatigue',
  'Nausea', 'Vomiting', 'Diarrhea', 'Abdominal pain', 'Back pain', 'Joint pain',
  'Muscle aches', 'Sore throat', 'Runny nose', 'Loss of taste/smell', 'Dizziness',
  'Rash', 'Swelling', 'Weight loss', 'Weight gain', 'Insomnia', 'Anxiety',
  'Depression', 'Palpitations', 'Frequent urination', 'Blood in stool', 'Vision changes',
];

const DURATION_OPTIONS = [
  { value: 'less-than-24h', label: 'Less than 24 hours' },
  { value: '1-3-days', label: '1-3 days' },
  { value: '4-7-days', label: '4-7 days' },
  { value: '1-2-weeks', label: '1-2 weeks' },
  { value: '2-4-weeks', label: '2-4 weeks' },
  { value: '1-3-months', label: '1-3 months' },
  { value: '3-6-months', label: '3-6 months' },
  { value: '6-months-plus', label: '6+ months' },
];

const HISTORY_OPTIONS = [
  'Diabetes', 'Hypertension', 'Heart disease', 'Asthma', 'COPD', 'Cancer',
  'Autoimmune disease', 'Kidney disease', 'Liver disease', 'Thyroid disorder',
  'Mental health condition', 'Recent surgery', 'Pregnancy', 'None of the above',
];

export default function SymptomCheckerPage() {
  const navigate = useNavigate();
  const { setStep, setSymptoms, addSymptom, removeSymptom, setDuration, setSeverity, setRelevantHistory, setFreeTextNotes, reset, getPayload } = useSymptomCheckerStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      symptoms: [],
      duration: '',
      severity: 'mild',
      relevantHistory: [],
      freeTextNotes: '',
    },
  });

  const { fields: symptomFields, append, remove } = useFieldArray({ control, name: 'symptoms' });
  const selectedSymptoms = watch('symptoms') || [];
  const selectedDuration = watch('duration');
  const selectedSeverity = watch('severity');
  const selectedHistory = watch('relevantHistory') || [];
  const freeTextNotes = watch('freeTextNotes');

  const currentStep = STEPS.find(s => s.id === (useSymptomCheckerStore.getState().currentStep)) || STEPS[0];

  useEffect(() => {
    if (selectedSymptoms.length > 0) setSymptoms(selectedSymptoms);
    if (selectedDuration) setDuration(selectedDuration);
    if (selectedSeverity) setSeverity(selectedSeverity);
    if (selectedHistory.length > 0) setRelevantHistory(selectedHistory);
    if (freeTextNotes) setFreeTextNotes(freeTextNotes);
  }, [selectedSymptoms, selectedDuration, selectedSeverity, selectedHistory, freeTextNotes, setSymptoms, setDuration, setSeverity, setRelevantHistory, setFreeTextNotes]);

  const handleAddSymptom = (symptom: string) => {
    if (!selectedSymptoms.includes(symptom)) {
      append(symptom);
      addSymptom(symptom);
    }
  };

  const handleRemoveSymptom = (index: number, symptom: string) => {
    remove(index);
    removeSymptom(symptom);
  };

  const handleDurationSelect = (value: string) => {
    setValue('duration', value);
    setDuration(value);
  };

  const handleSeveritySelect = (value: 'mild' | 'moderate' | 'severe') => {
    setValue('severity', value);
    setSeverity(value);
  };

  const handleHistoryToggle = (item: string) => {
    const newHistory = selectedHistory.includes(item)
      ? selectedHistory.filter(h => h !== item)
      : [...selectedHistory, item];
    setValue('relevantHistory', newHistory);
    setRelevantHistory(newHistory);
  };

  const handleNotesChange = (value: string) => {
    setValue('freeTextNotes', value);
    setFreeTextNotes(value);
  };

  const goToStep = (step: number) => {
    if (step < currentStep.id && !canGoBack(step)) return;
    setStep(step);
  };

  const canGoBack = (step: number) => true;

  const canProceed = () => {
    switch (currentStep.id) {
      case 1: return selectedSymptoms.length > 0;
      case 2: return !!selectedDuration;
      case 3: return true;
      case 4: return true;
      case 5: return selectedSymptoms.length > 0 && !!selectedDuration;
      default: return false;
    }
  };

  const onSubmit = async () => {
    if (!canProceed()) return;

    setIsSubmitting(true);
    try {
      const payload = getPayload();
      const response = await api.post(endpoints.assessments.create, payload);
      toast.success('Assessment complete!');
      navigate(`/dashboard/assessment/${response.data.data.assessment.id}`);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to create assessment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep.id) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="label">Search or select symptoms</label>
              <Input
                placeholder="Type to search symptoms..."
                onChange={(e) => {
                  const value = e.target.value.toLowerCase();
                  // Could add search filtering here
                }}
                className="mb-4"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map((symptom) => (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => handleAddSymptom(symptom)}
                  disabled={selectedSymptoms.includes(symptom)}
                  className={cn(
                    'px-4 py-2 rounded-full text-body-sm font-medium transition-all duration-fast',
                    selectedSymptoms.includes(symptom)
                      ? 'bg-vital-500 text-white'
                      : 'bg-navy-100 dark:bg-navy-800 text-text-secondary hover:bg-vital-100 dark:hover:bg-vital-900/30'
                  )}
                >
                  {symptom}
                </button>
              ))}
            </div>

            {selectedSymptoms.length > 0 && (
              <div className="pt-4 border-t border-border-light dark:border-border-dark">
                <h4 className="font-medium text-text-secondary mb-3">Selected Symptoms ({selectedSymptoms.length})</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedSymptoms.map((symptom, index) => (
                    <span key={symptom} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-vital-100 dark:bg-vital-900/30 text-vital-700 dark:text-vital-300 text-body-sm">
                      {symptom}
                      <button
                        type="button"
                        onClick={() => handleRemoveSymptom(index, symptom)}
                        className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-vital-200 dark:hover:bg-vital-800"
                        aria-label={`Remove ${symptom}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <p className="text-body text-text-secondary">How long have you been experiencing these symptoms?</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DURATION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleDurationSelect(option.value)}
                  className={cn(
                    'p-4 rounded-xl text-left border-2 transition-all duration-fast',
                    selectedDuration === option.value
                      ? 'border-vital-500 bg-vital-50 dark:bg-vital-900/30'
                      : 'border-border-light dark:border-border-dark hover:border-vital-300 dark:hover:border-vital-700'
                  )}
                >
                  <p className="font-medium text-text-primary">{option.label}</p>
                </button>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <p className="text-body text-text-secondary">How severe are your symptoms overall?</p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { value: 'mild', label: 'Mild', desc: 'Noticeable but not interfering with daily activities', color: 'success' },
                { value: 'moderate', label: 'Moderate', desc: 'Interfering with some daily activities', color: 'warning' },
                { value: 'severe', label: 'Severe', desc: 'Significantly interfering with daily activities', color: 'error' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSeveritySelect(option.value as 'mild' | 'moderate' | 'severe')}
                  className={cn(
                    'p-5 rounded-xl border-2 transition-all duration-fast relative',
                    selectedSeverity === option.value
                      ? `border-${option.color}-500 bg-${option.color}-50 dark:bg-${option.color}-900/30`
                      : 'border-border-light dark:border-border-dark hover:border-vital-300 dark:hover:border-vital-700'
                  )}
                >
                  <div className={cn('w-3 h-3 rounded-full mx-auto mb-3', `bg-${option.color}-500`)} />
                  <p className="font-semibold text-text-primary text-center">{option.label}</p>
                  <p className="text-body-xs text-text-muted text-center mt-1">{option.desc}</p>
                  {selectedSeverity === option.value && (
                    <Check className="absolute top-3 right-3 w-5 h-5 text-white" />
                  )}
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <p className="text-body text-text-secondary">Do you have any of the following conditions? (Select all that apply)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {HISTORY_OPTIONS.map((item) => (
                <label
                  key={item}
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-fast',
                    selectedHistory.includes(item)
                      ? 'border-vital-500 bg-vital-50 dark:bg-vital-900/30'
                      : 'border-border-light dark:border-border-dark hover:border-vital-300 dark:hover:border-vital-700'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={selectedHistory.includes(item)}
                    onChange={() => handleHistoryToggle(item)}
                    className="w-4 h-4 rounded border-navy-300 text-vital-500 focus:ring-vital-500"
                  />
                  <span className="text-body-sm text-text-primary">{item}</span>
                </label>
              ))}
            </div>

            <div className="pt-4 border-t border-border-light dark:border-border-dark">
              <label className="label">Additional Notes (Optional)</label>
              <textarea
                value={freeTextNotes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Any other relevant information, medications, allergies, etc."
                rows={4}
                className="input"
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="p-4 rounded-lg bg-vital-50 dark:bg-vital-900/30 border border-vital-200 dark:border-vital-800">
              <h4 className="font-medium text-text-primary mb-3">Review Your Submission</h4>
              <dl className="space-y-4 text-body-sm">
                <div>
                  <dt className="text-text-muted">Symptoms</dt>
                  <dd className="mt-1 font-medium text-text-primary">{selectedSymptoms.join(', ')}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">Duration</dt>
                  <dd className="mt-1 font-medium text-text-primary">
                    {DURATION_OPTIONS.find(o => o.value === selectedDuration)?.label || 'Not specified'}
                  </dd>
                </div>
                <div>
                  <dt className="text-text-muted">Severity</dt>
                  <dd className="mt-1 font-medium text-text-primary capitalize">{selectedSeverity}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">Medical History</dt>
                  <dd className="mt-1 font-medium text-text-primary">
                    {selectedHistory.length > 0 ? selectedHistory.join(', ') : 'None reported'}
                  </dd>
                </div>
                {freeTextNotes && (
                  <div>
                    <dt className="text-text-muted">Additional Notes</dt>
                    <dd className="mt-1 font-medium text-text-primary">{freeTextNotes}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="p-4 rounded-lg bg-status-warning/10 border border-status-warning/30">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-status-warning flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-text-primary">Important Disclaimer</p>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    This assessment is for informational purposes only and is not a medical diagnosis.
                    Results should be discussed with a licensed healthcare provider.
                    If you are experiencing a medical emergency, please call emergency services immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Section size="lg" className="min-h-[calc(100vh-4rem)]">
      <Container>
        <div className="max-w-3xl mx-auto">
          <SlideUp>
            <div className="text-center mb-8">
              <h1 className="font-display text-display-sm text-text-primary font-bold">Symptom Checker</h1>
              <p className="mt-2 text-body text-text-secondary">
                Answer a few questions to get a preliminary health assessment
              </p>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <div className="mb-8">
              <div className="flex items-center justify-between">
                {STEPS.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-body-sm font-medium transition-all duration-fast',
                        index < currentStep.id - 1
                          ? 'bg-vital-500 text-white'
                          : index === currentStep.id - 1
                          ? 'bg-vital-500 text-white ring-4 ring-vital-500/20'
                          : 'bg-navy-100 dark:bg-navy-800 text-text-muted'
                      )}>
                        {index < currentStep.id - 1 ? <Check className="w-5 h-5" /> : step.id}
                      </div>
                      <span className={cn(
                        'hidden sm:block font-medium',
                        index <= currentStep.id - 1 ? 'text-text-primary' : 'text-text-muted'
                      )}>
                        {step.title}
                      </span>
                    </div>
                    {index < STEPS.length - 1 && (
                      <div className={cn(
                        'w-16 h-0.5 mx-2 hidden sm:block',
                        index < currentStep.id - 1 ? 'bg-vital-500' : 'bg-border-light dark:bg-border-dark'
                      )} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.2}>
            <Card variant="hover" padding="lg">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="min-h-[300px]">
                  {renderStepContent()}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border-light dark:border-border-dark">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => goToStep(currentStep.id - 1)}
                    disabled={currentStep.id === 1}
                    icon={<ChevronLeft className="w-4 h-4" />}
                    iconPosition="left"
                  >
                    Back
                  </Button>

                  {currentStep.id < STEPS.length ? (
                    <Button
                      type="button"
                      onClick={() => goToStep(currentStep.id + 1)}
                      disabled={!canProceed()}
                      icon={<ChevronRight className="w-4 h-4" />}
                      iconPosition="right"
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      loading={isSubmitting}
                      size="lg"
                      icon={<Loader2 className="w-4 h-4 animate-spin" />}
                    >
                      Get Assessment
                    </Button>
                  )}
                </div>
              </form>
            </Card>
          </SlideUp>
        </div>
      </Container>
    </Section>
  );
}