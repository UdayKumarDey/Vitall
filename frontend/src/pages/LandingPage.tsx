import { Link } from 'react-router-dom';
import { ArrowRight, Stethoscope, Shield, Brain, Heart, Users, Clock, CheckCircle, ChevronRight, Building2 } from 'lucide-react';
import { HeroScene, HeroSceneLight } from '../components/3d/HeroScene';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Container, Section, Stack } from '../components/layout/Container';
import { ScaleIn, SlideUp, StaggerContainer, StaggerItem } from '../components/3d/Transitions';
import { cn } from '../lib/utils';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Assessment',
    description: 'Get preliminary health insights from symptoms using advanced AI, with structured guidance and diet recommendations.',
  },
  {
    icon: Shield,
    title: 'Clinical Safety First',
    description: 'Red-flag detection, urgency triage, and persistent disclaimers ensure you\'re directed to appropriate care.',
  },
  {
    icon: Heart,
    title: 'Personalized Diet Plans',
    description: 'Receive tailored nutrition recommendations based on your symptoms and health profile.',
  },
  {
    icon: Stethoscope,
    title: 'Doctor Discovery & Booking',
    description: 'Search specialists by specialty, location, and availability. Book appointments seamlessly.',
  },
  {
    icon: Users,
    title: 'Unified Health Dashboard',
    description: 'Track assessments, appointments, prescriptions, and reports in one secure place.',
  },
  {
    icon: Clock,
    title: 'Real-Time Health Advisors',
    description: 'Connect with human health advisors for guidance and support when you need it.',
  },
];

const stats = [
  { value: '95%', label: 'Assessment Accuracy' },
  { value: '2.3M+', label: 'Symptoms Analyzed' },
  { value: '12K+', label: 'Doctors On Platform' },
  { value: '4.9/5', label: 'User Satisfaction' },
];

export default function LandingPage() {
  return (
    <>
      <Section className="relative overflow-hidden" size="xl">
        <div className="absolute inset-0">
          <div className="absolute inset-0">
            <HeroSceneLight />
          </div>
        </div>

        <Container className="relative z-10">
          <Stack gap={6} className="max-w-4xl mx-auto text-center">
            <ScaleIn delay={0.1}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-vital-100/80 dark:bg-vital-900/30 text-vital-700 dark:text-vital-300 text-body-sm font-medium border border-vital-200 dark:border-vital-800">
                <span className="w-2 h-2 rounded-full bg-vital-500 animate-pulse" />
                Now available: AI Symptom Checker with Diet Planning
              </span>
            </ScaleIn>

            <SlideUp delay={0.2}>
              <h1 className="font-display text-display-md md:text-display-lg lg:text-display-xl text-text-primary font-bold text-balance leading-tight">
                Your Digital Personal{' '}
                <span className="text-gradient">Health Assistant</span>
              </h1>
            </SlideUp>

            <SlideUp delay={0.3}>
              <p className="text-body-lg md:text-heading-sm text-text-secondary max-w-2xl mx-auto text-balance">
                Enter symptoms, get AI-powered preliminary assessments, personalized diet plans, find specialists,
                book appointments, and track your health journey — all in one secure platform.
              </p>
            </SlideUp>

            <SlideUp delay={0.4}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="xl" asChild>
                  <Link to="/register" className="flex items-center gap-2">
                    Start Free Assessment
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="xl" asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
              </div>
            </SlideUp>

            <SlideUp delay={0.5}>
              <div className="flex flex-wrap items-center justify-center gap-6 text-body-sm text-text-muted">
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-vital-500" />
                  No credit card required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-vital-500" />
                  HIPAA-compliant security
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-vital-500" />
                  Cancel anytime
                </span>
              </div>
            </SlideUp>
          </Stack>
        </Container>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-surface-light dark:from-surface-dark to-transparent pointer-events-none" />
      </Section>

      <Section className="bg-surface-DEFAULT dark:bg-surface-dark" size="xl">
        <Container>
          <Stack gap={4} className="max-w-4xl mx-auto text-center">
            <ScaleIn>
              <span className="text-caption font-semibold text-vital-600 dark:text-vital-400 uppercase tracking-wider">Trusted by Healthcare Providers</span>
            </ScaleIn>
            <SlideUp delay={0.1}>
              <h2 className="font-display text-display-sm text-text-primary font-bold">
                Built for patients, hospitals, and health systems
              </h2>
            </SlideUp>
          </Stack>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60">
            {['City General', 'Metro Health', 'Valley Medical', 'Summit Care'].map((name, i) => (
              <div key={name} className="flex flex-col items-center gap-2 text-center">
                <div className="w-24 h-12 rounded-lg bg-navy-100 dark:bg-navy-800 flex items-center justify-center font-display font-semibold text-navy-600 dark:text-navy-300 text-body-sm">
                  {name}
                </div>
                <span className="text-caption text-text-muted">{i < 2 ? 'Partner Hospital' : 'Affiliated Clinic'}</span>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section size="xl">
        <Container>
          <Stack gap={4} className="max-w-4xl mx-auto text-center">
            <ScaleIn>
              <span className="text-caption font-semibold text-vital-600 dark:text-vital-400 uppercase tracking-wider">Key Features</span>
            </ScaleIn>
            <SlideUp delay={0.1}>
              <h2 className="font-display text-display-sm text-text-primary font-bold">
                Everything you need for proactive health management
              </h2>
            </SlideUp>
          </Stack>

          <StaggerContainer className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <StaggerItem key={feature.title} delay={i * 0.1}>
                <Card variant="hover" padding="lg" className="h-full">
                  <div className="w-12 h-12 rounded-xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-vital-600 dark:text-vital-400" />
                  </div>
                  <h3 className="font-display text-heading-md text-text-primary font-semibold mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-body text-text-secondary">{feature.description}</p>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </Container>
      </Section>

      <Section className="bg-navy-900 dark:bg-navy-950" size="xl">
        <Container>
          <Stack gap={4} className="max-w-4xl mx-auto text-center">
            <ScaleIn>
              <span className="text-caption font-semibold text-vital-400 uppercase tracking-wider">Platform Impact</span>
            </ScaleIn>
            <SlideUp delay={0.1}>
              <h2 className="font-display text-display-sm text-white font-bold">
                Measurable results for patients and providers
              </h2>
            </SlideUp>
          </Stack>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <StaggerItem key={stat.label} delay={i * 0.1}>
                <div className="text-center">
                  <div className="font-display text-display-md md:text-display-lg text-vital-400 font-bold">
                    {stat.value}
                  </div>
                  <div className="mt-2 text-body text-navy-300">{stat.label}</div>
                </div>
              </StaggerItem>
            ))}
          </div>
        </Container>
      </Section>

      <Section size="xl">
        <Container>
          <Stack gap={4} className="max-w-4xl mx-auto text-center">
            <ScaleIn>
              <span className="text-caption font-semibold text-vital-600 dark:text-vital-400 uppercase tracking-wider">Three Portals, One Platform</span>
            </ScaleIn>
            <SlideUp delay={0.1}>
              <h2 className="font-display text-display-sm text-text-primary font-bold">
                Tailored experiences for every user
              </h2>
            </SlideUp>
          </Stack>

          <StaggerContainer className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Patient Portal',
                description: 'Symptom checker, assessments, doctor search, booking, health records, advisor chat',
                icon: Heart,
                color: 'vital',
              },
              {
                title: 'Hospital Portal',
                description: 'Doctor roster management, appointment scheduling, patient records, analytics',
                icon: Building2,
                color: 'navy',
              },
              {
                title: 'Staff Console',
                description: 'Hospital approvals, platform analytics, audit logs, quality monitoring',
                icon: Shield,
                color: 'warm',
              },
            ].map((portal, i) => (
              <StaggerItem key={portal.title} delay={i * 0.1}>
                <Card variant="hover" padding="lg" className="h-full gradient-border">
                  <div className="w-12 h-12 rounded-xl bg-{portal.color}-100 dark:bg-{portal.color}-900/30 flex items-center justify-center mb-4">
                    <portal.icon className="w-6 h-6 text-{portal.color}-600 dark:text-{portal.color}-400" />
                  </div>
                  <h3 className="font-display text-heading-md text-text-primary font-semibold mb-2">
                    {portal.title}
                  </h3>
                  <p className="text-body text-text-secondary mb-6">{portal.description}</p>
                  <Button variant="outline" asChild className="w-full">
                    <Link to="/register">Explore {portal.title} →</Link>
                  </Button>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </Container>
      </Section>

      <Section className="bg-vital-50 dark:bg-vital-950/30" size="xl">
        <Container>
          <Card variant="glass" padding="xl" className="max-w-4xl mx-auto text-center">
            <Stack gap={4}>
              <ScaleIn>
                <span className="text-caption font-semibold text-vital-700 dark:text-vital-300 uppercase tracking-wider">Ready to take control of your health?</span>
              </ScaleIn>
              <SlideUp delay={0.1}>
                <h2 className="font-display text-display-sm text-text-primary font-bold">
                  Join thousands of patients using VitalBytes for proactive health management
                </h2>
              </SlideUp>
              <SlideUp delay={0.2}>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button size="xl" asChild>
                    <Link to="/register" className="flex items-center gap-2">
                      Create Free Account
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                  <Button variant="ghost" size="xl" asChild>
                    <Link to="/login">Already have an account? Sign in</Link>
                  </Button>
                </div>
              </SlideUp>
              <SlideUp delay={0.3}>
                <p className="text-body-sm text-text-muted">
                  By continuing, you agree to our Terms of Service and Privacy Policy.
                  This is not a medical diagnosis. Consult a licensed doctor for confirmation.
                </p>
              </SlideUp>
            </Stack>
          </Card>
        </Container>
      </Section>

      <footer className="border-t border-border-light dark:border-border-dark bg-surface-DEFAULT dark:bg-surface-dark">
        <Container className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <Link to="/" className="flex items-center gap-2 mb-4" aria-label="VitalBytes Home">
                <div className="w-8 h-8 rounded-lg bg-vital-500 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <span className="font-display font-semibold text-heading-sm text-text-primary">VitalBytes</span>
              </Link>
              <p className="text-body-sm text-text-muted max-w-xs">
                Your digital personal health assistant. AI-powered assessments, doctor booking, and unified health tracking.
              </p>
            </div>

            <nav>
              <h4 className="font-semibold text-text-primary mb-4">Product</h4>
              <ul className="space-y-2 text-body-sm text-text-secondary">
                <li><Link to="/register" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Symptom Checker</Link></li>
                <li><Link to="/register" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Doctor Search</Link></li>
                <li><Link to="/register" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Appointment Booking</Link></li>
                <li><Link to="/register" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Health Records</Link></li>
              </ul>
            </nav>

            <nav>
              <h4 className="font-semibold text-text-primary mb-4">Company</h4>
              <ul className="space-y-2 text-body-sm text-text-secondary">
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Press</Link></li>
              </ul>
            </nav>

            <nav>
              <h4 className="font-semibold text-text-primary mb-4">Legal</h4>
              <ul className="space-y-2 text-body-sm text-text-secondary">
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Medical Disclaimer</Link></li>
                <li><Link href="#" className="hover:text-vital-600 dark:hover:text-vital-400 transition-colors">Cookie Policy</Link></li>
              </ul>
            </nav>
          </div>

          <div className="mt-8 pt-8 border-t border-border-light dark:border-border-dark flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-body-sm text-text-muted">
              © 2024 VitalBytes. All rights reserved. This is not a medical diagnosis. Consult a licensed doctor for confirmation.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-text-muted hover:text-vital-600 dark:hover:text-vital-400 transition-colors" aria-label="Twitter">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
              </a>
              <a href="#" className="text-text-muted hover:text-vital-600 dark:hover:text-vital-400 transition-colors" aria-label="LinkedIn">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 6a2 2 0 100-4 2 2 0 000 4z"/></svg>
              </a>
              <a href="#" className="text-text-muted hover:text-vital-600 dark:hover:text-vital-400 transition-colors" aria-label="GitHub">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.579v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
              </a>
            </div>
          </div>
        </Container>
      </footer>
    </>
  );
}