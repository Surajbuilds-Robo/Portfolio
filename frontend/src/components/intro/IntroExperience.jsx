import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  BriefcaseBusiness,
  Code2,
  Compass,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import {
  PERSPECTIVE_OPTIONS,
  PERSPECTIVE_STORAGE_KEY,
} from '../../context/perspectiveConfig';
import { usePerspective } from '../../hooks/usePerspective';
import './IntroExperience.css';

const INTRO_STORAGE_KEY = 'suraj_intro_seen';

const ICON_MAP = {
  'briefcase-business': BriefcaseBusiness,
  'code-2': Code2,
  'graduation-cap': GraduationCap,
  compass: Compass,
};

const getInitialStage = () => {
  if (typeof window === 'undefined') return 'done';
  if (window.location.pathname !== '/') return 'done';

  const params = new URLSearchParams(window.location.search);
  if (params.has('view')) {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    return 'done';
  }

  const introSeen = sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  const hasStoredPerspective = Boolean(sessionStorage.getItem(PERSPECTIVE_STORAGE_KEY));

  if (introSeen && hasStoredPerspective) {
    return 'done';
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    return hasStoredPerspective ? 'done' : 'selector';
  }

  return introSeen ? 'selector' : 'intro';
};

export function IntroExperience() {
  const { pathname } = useLocation();
  const {
    perspective,
    selectorOpen,
    closeSelector,
    selectPerspective,
  } = usePerspective();

  const [stage, setStage] = useState(getInitialStage);
  const [progress, setProgress] = useState(25);

  const finishIntroStage = useCallback(() => {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    setStage('selector');
  }, []);

  const replayIntro = useCallback(() => {
    setProgress(25);
    setStage('intro');
  }, []);

  const dismissSelector = useCallback(
    (chosenPerspective = null) => {
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
      setStage('done');
      if (chosenPerspective) {
        selectPerspective(chosenPerspective);
      } else {
        closeSelector();
      }
    },
    [selectPerspective, closeSelector]
  );

  // Stage 1: Cinematic progress animation
  useEffect(() => {
    if (stage !== 'intro') return undefined;

    const timer1 = setTimeout(() => setProgress(65), 280);
    const timer2 = setTimeout(() => setProgress(100), 620);
    const timer3 = setTimeout(() => {
      finishIntroStage();
    }, 950);

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        finishIntroStage();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      window.removeEventListener('keydown', handleKey);
    };
  }, [stage, finishIntroStage]);

  const isSelectorVisible =
    selectorOpen || (pathname === '/' && stage === 'selector');

  // Escape closes selector when open
  useEffect(() => {
    if (!isSelectorVisible) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        if (selectorOpen) {
          closeSelector();
        } else {
          dismissSelector('general');
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isSelectorVisible, selectorOpen, closeSelector, dismissSelector]);

  if (pathname === '/' && stage === 'intro') {
    return (
      <div
        className="intro-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="intro-heading"
      >
        <div className="intro-panel">
          <div className="intro-top">
            <span className="intro-status">
              <span className="intro-dot" aria-hidden="true" />
              SURAJ.DEV // INITIALIZING
            </span>
            <button
              type="button"
              className="intro-skip"
              onClick={finishIntroStage}
            >
              Skip intro
            </button>
          </div>

          <h2 id="intro-heading" className="intro-title">
            Suraj.dev
          </h2>
          <p className="intro-subtitle">
            Software engineering, robotics, and autonomous systems portfolio.
          </p>

          <div className="intro-progress" aria-hidden="true">
            <div className="intro-progress-bar" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
    );
  }

  if (!isSelectorVisible) return null;

  return (
    <div
      className="selector-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="selector-heading"
    >
      <div className="selector-container fade-in">
        <header className="selector-header">
          <div className="selector-eyebrow-row">
            <span className="mono-label">SURAJ.DEV // PERSPECTIVE</span>
            {selectorOpen && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={closeSelector}
              >
                Close
              </button>
            )}
          </div>
          <h2 id="selector-heading" className="selector-title">
            Every perspective reveals something different.
          </h2>
          <p className="selector-subtitle">
            How would you like to explore my work?
          </p>
        </header>

        <div className="selector-grid">
          {PERSPECTIVE_OPTIONS.map((option) => {
            const Icon = ICON_MAP[option.iconName] || Compass;
            const isSelected = perspective === option.id;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${option.title}: ${option.description}`}
                className={`perspective-card${isSelected ? ' perspective-card--selected' : ''}`}
                onClick={() => dismissSelector(option.id)}
              >
                <div className="perspective-card-top">
                  <span className="perspective-card-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  {isSelected && (
                    <span className="mono-label" style={{ color: 'var(--color-accent)' }}>
                      ACTIVE
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="perspective-card-title">{option.title}</h3>
                  <p className="perspective-card-desc">{option.description}</p>
                </div>

                <span
                  className="mono-label"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <span>Explore as {option.title}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        <footer className="selector-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => dismissSelector('general')}
          >
            Explore without a preference
          </button>

          {!selectorOpen && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={replayIntro}
            >
              Back to intro
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
