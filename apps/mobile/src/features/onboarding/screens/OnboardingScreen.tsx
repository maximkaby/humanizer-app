import { router } from 'expo-router';
import { useState } from 'react';

import { useAppDispatch } from '@/store/hooks';

import { DetectStep } from '../components/DetectStep';
import { DetectorsStep } from '../components/DetectorsStep';
import { HumanizeStep } from '../components/HumanizeStep';
import { PlagiarismStep } from '../components/PlagiarismStep';
import { WelcomeStep } from '../components/WelcomeStep';
import { completeOnboarding } from '../onboardingSlice';

const STEPS = [WelcomeStep, DetectStep, HumanizeStep, DetectorsStep, PlagiarismStep];

/** First launch: the steps go forward only, the last one opens the subscription window over the app. */
export default function OnboardingScreen() {
  const dispatch = useAppDispatch();
  const [index, setIndex] = useState(0);
  const Step = STEPS[index];

  const handleNext = () => {
    if (index < STEPS.length - 1) {
      setIndex(index + 1);
      return;
    }
    // The guards in the root layout switch to the tabs first, then the window opens over them
    dispatch(completeOnboarding());
    router.push('/paywall');
  };

  return <Step onNext={handleNext} />;
}
