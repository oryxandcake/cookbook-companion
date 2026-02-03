import { useState } from 'react';

interface QuestionOption {
  value: string;
  label: string;
}

interface QuestionScreenProps {
  questionNumber: number;
  totalQuestions: number;
  title: string;
  options: QuestionOption[];
  multiSelect?: boolean;
  skippable?: boolean;
  onAnswer: (answer: string | string[]) => void;
  onBack: () => void;
}

export function QuestionScreen({
  questionNumber,
  totalQuestions,
  title,
  options,
  multiSelect = false,
  skippable = false,
  onAnswer,
  onBack,
}: QuestionScreenProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const handleSelect = (value: string) => {
    if (multiSelect) {
      setSelected((prev) =>
        prev.includes(value)
          ? prev.filter((v) => v !== value)
          : [...prev, value]
      );
    } else {
      onAnswer(value);
    }
  };

  const handleContinue = () => {
    if (multiSelect) {
      onAnswer(selected);
    }
  };

  const handleSkip = () => {
    onAnswer(multiSelect ? [] : '');
  };

  const progress = ((questionNumber - 1) / totalQuestions) * 100;

  return (
    <div className="screen question-screen">
      <div className="screen-header">
        <button className="btn btn-ghost btn-back" onClick={onBack}>
          ← Back
        </button>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-text">
          {questionNumber} of {totalQuestions}
        </span>
      </div>

      <h2 className="question-title">{title}</h2>

      <div className="question-options">
        {options.map((opt) => (
          <button
            key={opt.value}
            className={`btn btn-option ${
              multiSelect && selected.includes(opt.value) ? 'selected' : ''
            }`}
            onClick={() => handleSelect(opt.value)}
          >
            {multiSelect && (
              <span className="checkbox">
                {selected.includes(opt.value) ? '✓' : ''}
              </span>
            )}
            {opt.label}
          </button>
        ))}
      </div>

      <div className="question-footer">
        {multiSelect && (
          <button
            className="btn btn-primary"
            onClick={handleContinue}
            disabled={selected.length === 0 && !skippable}
          >
            Continue
          </button>
        )}
        {skippable && (
          <button className="btn btn-ghost" onClick={handleSkip}>
            Skip / None
          </button>
        )}
      </div>
    </div>
  );
}
