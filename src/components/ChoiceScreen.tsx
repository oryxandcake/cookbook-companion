interface ChoiceScreenProps {
  imageData: string;
  onSurprise: () => void;
  onRetake: () => void;
}

export function ChoiceScreen({
  imageData,
  onSurprise,
  onRetake,
}: ChoiceScreenProps) {
  return (
    <div className="screen choice-screen">
      <div className="choice-photo">
        <img src={imageData} alt="Your cookbook shelf" />
      </div>

      <div className="choice-content">
        <h2>Looking good! What next?</h2>

        <div className="choice-buttons">
          <button className="btn btn-choice" onClick={onSurprise}>
            <span className="choice-emoji">🎲</span>
            <span className="choice-label">Surprise Me</span>
            <span className="choice-sub">just pick something good</span>
          </button>
        </div>

        <button className="btn btn-ghost" onClick={onRetake}>
          Retake photo
        </button>
      </div>
    </div>
  );
}
