'use client';

import React from 'react';
import { HeroPathArt } from '../../shared/components/svg/HeroPathArt';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { gsap } from '../../shared/lib/gsap';
import { useGsap } from '../../shared/hooks/useGsap';

export interface WizardLayoutProps {
  stepIndex: number;
  children: React.ReactNode;
}

export const WizardLayout: React.FC<WizardLayoutProps> = ({ stepIndex, children }) => {
  const { lang } = useKhatmine();
  const ariaLabel =
    lang === 'en'
      ? 'Illustration of a reader on a path toward the khatam flag'
      : 'Ilustrasi pembaca di jalur menuju bendera khatam';

  const sectionRef = useGsap<HTMLElement>(() => {
    const items = sectionRef.current?.querySelectorAll('.wz > *');
    if (!items || items.length === 0) return;

    gsap.fromTo(
      items,
      { opacity: 0, y: 18, filter: 'blur(5px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.5,
        stagger: 0.07,
        delay: 0.06,
        ease: 'power3.out',
        clearProps: 'opacity,transform,filter',
      }
    );

    const art = sectionRef.current?.querySelector('.hero-art');
    if (art) {
      gsap.fromTo(
        art,
        { opacity: 0, scale: 1.04 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.8,
          delay: 0.1,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        }
      );
    }
  }, []);

  return (
    <section className="stage" ref={sectionRef as React.RefObject<HTMLDivElement>}>
      <div className="frame">
        <div className="wz">{children}</div>
        <div className="hero-art">
          <HeroPathArt stepIndex={stepIndex} ariaLabel={ariaLabel} />
        </div>
      </div>
    </section>
  );
};
