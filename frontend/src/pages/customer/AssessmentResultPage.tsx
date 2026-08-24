'use client';

import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Shield, AlertTriangle, Heart, Utensils, Calendar, ArrowRight, ChevronDown, ChevronUp, FileText, Stethoscope, MessageSquare } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { formatDateTime } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import { cn } from '../../lib/utils';

interface AssessmentData {
  id: string;
  symptomsInput: {
    symptoms: string[];
    duration: string;
    severity: string;
    relevantHistory: string[];
    freeTextNotes?: string;
  };
  aiOutput: {
    possibleConditions: Array<{ name: string; likelihood: string; description: string }>;
    precautions: string[];
    initialGuidance: string[];
    dietPlan: {
      recommended: string[];
      avoid: string[];
      mealSuggestions: Array<{ meal: string; foods: string[] }>;
    };
    urgency: string;
    redFlags: string[];
  };
  urgency: string;
  createdAt: string;
}

const urgencyConfig = {
  low: { label: 'Low', color: 'success' as const, icon: Heart, description: 'Self-care measures may be sufficient' },
  medium: { label: 'Medium', color: 'info' as const, icon: AlertTriangle, description: 'Consider scheduling a doctor visit' },
  'see-a-doctor-soon': { label: 'See a Doctor Soon', color: 'warning' as const, icon: Stethoscope, description: 'Schedule an appointment within the next few days' },
  'seek-immediate-care': { label: 'Seek Immediate Care', color: 'error' as const, icon: AlertTriangle, description: 'Go to emergency room or call emergency services now' },
};

export default function AssessmentResultPage() {
  const { id } = useParams<{ id: string }>();

  const { data: assessment, isLoading, error } = useQuery({
    queryKey: ['assessment', id],
    queryFn: async () => {
      const response = await api.get(endpoints.assessments.get(id!));
      return response.data.data.assessment as AssessmentData;
    },
    enabled: !!id,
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

  if (error || !assessment) {
    return (
      <Section className="min-h-[60vh] flex items-center justify-center">
        <Container>
          <Card variant="hover" padding="lg" className="max-w-md mx-auto text-center">
            <AlertTriangle className="w-12 h-12 text-status-error mx-auto mb-4" />
            <h2 className="font-display text-heading-lg text-text-primary mb-2">Assessment Not Found</h2>
            <p className="text-body text-text-secondary mb-6">The assessment you're looking for doesn't exist or has been removed.</p>
            <Button asChild>
              <a href="/dashboard">Back to Dashboard</a>
            </Button>
          </Card>
        </Container>
      </Section>
    );
  }

  const urgency = urgencyConfig[assessment.urgency as keyof typeof urgencyConfig] || urgencyConfig.medium;
  const UrgencyIcon = urgency.icon;

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-display-sm text-text-primary font-bold">Assessment Results</h1>
                <p className="mt-1 text-body text-text-secondary">
                  Completed {formatDateTime(assessment.createdAt)}
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" asChild>
                  <a href="/dashboard/assessments"><FileText className="w-4 h-4 mr-2" />All Assessments</a>
                </Button>
                <Button asChild>
                  <a href="/dashboard/symptom-checker">New Assessment</a>
                </Button>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <Card variant="hover" padding="lg" className={cn('gradient-border', assessment.urgency === 'seek-immediate-care' && 'border-status-error/50')}>
              <div className="flex items-start gap-4">
                <div className={cn('w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0', `bg-${urgency.color}-100 dark:bg-${urgency.color}-900/30`)}>
                  <UrgencyIcon className={cn('w-8 h-8', `text-${urgency.color}-600 dark:text-${urgency.color}-400`)} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant={urgency.color} size="lg" className="text-body">
                      {urgency.label} Urgency
                    </Badge>
                    {assessment.urgency === 'seek-immediate-care' && (
                      <Badge variant="error" className="animate-pulse">EMERGENCY</Badge>
                    )}
                  </div>
                  <p className="text-body text-text-secondary">{urgency.description}</p>
                  {assessment.urgency === 'seek-immediate-care' && (
                    <div className="mt-4 p-4 rounded-lg bg-status-error/10 border border-status-error/30">
                      <p className="font-medium text-status-error">If this is a medical emergency, call emergency services (911 in US) immediately.</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </SlideUp>

          <SlideUp delay={0.2}>
            <Card variant="glass" padding="md" className="border border-status-warning/30 bg-status-warning/5 dark:bg-status-warning/10">
              <div className="flex items-start gap-3">
                <Shield className="w-6 h-6 text-status-warning flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-text-primary">Medical Disclaimer</p>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    This is not a medical diagnosis. Consult a licensed doctor for confirmation.
                    This assessment is based on the information you provided and should not replace professional medical advice.
                  </p>
                </div>
              </div>
            </Card>
          </SlideUp>

          <SlideUp delay={0.3}>
            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StaggerItem delay={0}>
                <Card variant="hover" padding="lg">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-vital-500" />
                    Possible Conditions
                  </h2>
                  {assessment.aiOutput.possibleConditions.length === 0 ? (
                    <p className="text-body text-text-secondary">No specific conditions identified</p>
                  ) : (
                    <div className="space-y-4">
                      {assessment.aiOutput.possibleConditions.map((condition, i) => (
                        <StaggerItem key={condition.name} delay={i * 0.05}>
                          <div className="p-4 rounded-lg bg-navy-50 dark:bg-navy-900/30 border border-border-light dark:border-border-dark">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-text-primary">{condition.name}</h3>
                                  <Badge variant={
                                    condition.likelihood === 'high' ? 'error' :
                                    condition.likelihood === 'medium' ? 'warning' : 'info'
                                  } size="sm">
                                    {condition.likelihood}
                                  </Badge>
                                </div>
                                <p className="text-body-sm text-text-secondary">{condition.description}</p>
                              </div>
                            </div>
                          </div>
                        </StaggerItem>
                      ))}
                    </div>
                  )}
                </Card>
              </StaggerItem>

              <StaggerItem delay={0.1}>
                <Card variant="hover" padding="lg">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-status-warning" />
                    Red Flags
                  </h2>
                  {assessment.aiOutput.redFlags.length === 0 ? (
                    <p className="text-body text-text-secondary">No red flags identified</p>
                  ) : (
                    <ul className="space-y-3">
                      {assessment.aiOutput.redFlags.map((flag, i) => (
                        <StaggerItem key={flag} delay={i * 0.05}>
                          <li className="flex items-start gap-3 p-3 rounded-lg bg-status-error/5 dark:bg-status-error/10 border border-status-error/20">
                            <AlertTriangle className="w-5 h-5 text-status-error flex-shrink-0 mt-0.5" />
                            <span className="text-body-sm text-text-primary">{flag}</span>
                          </li>
                        </StaggerItem>
                      ))}
                    </ul>
                  )}
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.4}>
            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StaggerItem delay={0}>
                <Card variant="hover" padding="lg">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-vital-500" />
                    Precautions
                  </h2>
                  <ul className="space-y-3">
                    {assessment.aiOutput.precautions.map((item, i) => (
                      <StaggerItem key={i} delay={i * 0.05}>
                        <li className="flex items-start gap-3 p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                          <Check className="w-5 h-5 text-vital-500 flex-shrink-0 mt-0.5" />
                          <span className="text-body-sm text-text-primary">{item}</span>
                        </li>
                      </StaggerItem>
                    ))}
                  </ul>
                </Card>
              </StaggerItem>

              <StaggerItem delay={0.1}>
                <Card variant="hover" padding="lg">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-status-error" />
                    Initial Guidance
                  </h2>
                  <ol className="space-y-3">
                    {assessment.aiOutput.initialGuidance.map((item, i) => (
                      <StaggerItem key={i} delay={i * 0.05}>
                        <li className="flex items-start gap-3 p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-vital-100 dark:bg-vital-900/30 text-vital-600 dark:text-vital-400 text-xs font-medium flex items-center justify-center">
                            {i + 1}
                          </span>
                          <span className="text-body-sm text-text-primary">{item}</span>
                        </li>
                      </StaggerItem>
                    ))}
                  </ol>
                </Card>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.5}>
            <Card variant="hover" padding="lg">
              <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-warm-600" />
                Personalized Diet Plan
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-medium text-text-primary mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success-500" />
                    Recommended Foods
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {assessment.aiOutput.dietPlan.recommended.map((food) => (
                      <Badge key={food} variant="success" className="text-body-xs">{food}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-text-primary mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-error" />
                    Foods to Avoid
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {assessment.aiOutput.dietPlan.avoid.map((food) => (
                      <Badge key={food} variant="error" className="text-body-xs">{food}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              {assessment.aiOutput.dietPlan.mealSuggestions.length > 0 && (
                <div>
                  <h3 className="font-medium text-text-primary mb-3">Meal Suggestions</h3>
                  <div className="space-y-3">
                    {assessment.aiOutput.dietPlan.mealSuggestions.map((meal, i) => (
                      <StaggerItem key={meal.meal} delay={i * 0.05}>
                        <div className="p-4 rounded-lg bg-warm-50 dark:bg-warm-900/20 border border-warm-200 dark:border-warm-800">
                          <h4 className="font-medium text-text-primary capitalize">{meal.meal}</h4>
                          <p className="mt-1 text-body-sm text-text-secondary">{meal.foods.join(', ')}</p>
                        </div>
                      </StaggerItem>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </SlideUp>

          <SlideUp delay={0.6}>
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StaggerItem delay={0}>
                <Button variant="outline" asChild className="w-full sm:w-auto">
                  <a href="/dashboard/doctors">
                    <Stethoscope className="w-4 h-4 mr-2" />
                    Find a Doctor
                  </a>
                </Button>
              </StaggerItem>
              <StaggerItem delay={0.05}>
                <Button variant="primary" asChild className="w-full sm:w-auto">
                  <a href="/dashboard/appointments">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book Appointment
                  </a>
                </Button>
              </StaggerItem>
              <StaggerItem delay={0.1}>
                <Button variant="secondary" asChild className="w-full sm:w-auto">
                  <a href="/dashboard/chat">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Talk to Advisor
                  </a>
                </Button>
              </StaggerItem>
            </StaggerContainer>
          </SlideUp>

          <SlideUp delay={0.7}>
            <Card variant="hover" padding="lg">
              <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4">Your Input Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-body-sm">
                <div>
                  <p className="text-text-muted">Symptoms</p>
                  <p className="font-medium text-text-primary">{assessment.symptomsInput.symptoms.join(', ')}</p>
                </div>
                <div>
                  <p className="text-text-muted">Duration</p>
                  <p className="font-medium text-text-primary">{assessment.symptomsInput.duration}</p>
                </div>
                <div>
                  <p className="text-text-muted">Severity</p>
                  <p className="font-medium text-text-primary capitalize">{assessment.symptomsInput.severity}</p>
                </div>
                <div>
                  <p className="text-text-muted">Medical History</p>
                  <p className="font-medium text-text-primary">
                    {assessment.symptomsInput.relevantHistory.length > 0
                      ? assessment.symptomsInput.relevantHistory.join(', ')
                      : 'None reported'}
                  </p>
                </div>
                {assessment.symptomsInput.freeTextNotes && (
                  <div className="md:col-span-2">
                    <p className="text-text-muted">Additional Notes</p>
                    <p className="font-medium text-text-primary">{assessment.symptomsInput.freeTextNotes}</p>
                  </div>
                )}
              </div>
            </Card>
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}