import React from 'react';
import { Icon } from '../../shared/components/ui/Icon';

export interface StepIndicatorProps {
  currentStep: 1 | 2 | 3;
  t: (key: string) => string;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, t }) => {
  const labels = [t('step1'), t('step2'), t('step3')];

  return (
    <div className="steps">
      {labels.map((label, idx) => {
        const stepNum = idx + 1;
        const isDone = stepNum < currentStep;
        const isOn = stepNum === currentStep;
        const cls = ['st', isDone ? 'done' : '', isOn ? 'on' : ''].filter(Boolean).join(' ');

        return (
          <div key={stepNum} className={cls}>
            <span className="stone">
              {isDone ? <Icon name="check" size={18} /> : stepNum}
            </span>
            {label}
          </div>
        );
      })}
    </div>
  );
};
