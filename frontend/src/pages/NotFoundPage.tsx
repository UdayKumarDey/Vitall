'use client';

import { Link } from 'react-router-dom';
import { Home, Search, RotateCcw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Container, Section, Stack } from '../components/layout/Container';
import { SlideUp, ScaleIn } from '../components/3d/Transitions';

export default function NotFoundPage() {
  return (
    <Section className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12">
      <Container>
        <div className="max-w-md mx-auto text-center">
          <SlideUp>
            <ScaleIn delay={0.2}>
              <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                <Search className="w-12 h-12 text-vital-600 dark:text-vital-400" />
              </div>
            </ScaleIn>
          </SlideUp>

          <SlideUp delay={0.1}>
            <h1 className="font-display text-display-xl text-text-primary font-bold mb-4">404</h1>
            <h2 className="font-display text-heading-lg text-text-secondary mb-4">Page Not Found</h2>
            <p className="text-body text-text-muted mb-8">
              Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
            </p>
          </SlideUp>

          <SlideUp delay={0.2}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild icon={<Home className="w-4 h-4 mr-2" />}>
                <Link to="/">Go Home</Link>
              </Button>
              <Button variant="outline" asChild icon={<RotateCcw className="w-4 h-4 mr-2" />}>
                <Link to="/dashboard">Back to Dashboard</Link>
              </Button>
            </div>
          </SlideUp>

          <SlideUp delay={0.3}>
            <Card variant="hover" padding="lg" className="mt-8 text-left">
              <h3 className="font-display text-heading-md text-text-primary font-semibold mb-4">Quick Links</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="ghost" size="sm" asChild className="justify-start">
                  <Link to="/dashboard/symptom-checker">Symptom Checker</Link>
                </Button>
                <Button variant="ghost" size="sm" asChild className="justify-start">
                  <Link to="/dashboard/doctors">Find Doctors</Link>
                </Button>
                <Button variant="ghost" size="sm" asChild className="justify-start">
                  <Link to="/dashboard/appointments">Appointments</Link>
                </Button>
                <Button variant="ghost" size="sm" asChild className="justify-start">
                  <Link to="/dashboard/chat">Health Advisor</Link>
                </Button>
              </div>
            </Card>
          </SlideUp>
        </div>
      </Container>
    </Section>
  );
}