import type { Recommendation } from '../types';

interface ResultsScreenProps {
  preamble: string;
  recommendations: Recommendation[];
  onTryAgain: () => void;
  onStartOver: () => void;
}

export function ResultsScreen({
  preamble,
  recommendations,
  onTryAgain,
  onStartOver,
}: ResultsScreenProps) {
  return (
    <div className="screen results-screen">
      <div className="results-header">
        <h2>Your Recipes</h2>
        <p className="results-preamble">{preamble}</p>
      </div>

      <div className="recipe-cards">
        {recommendations.map((rec, i) => (
          <div key={i} className="recipe-card">
            <div className="recipe-card-header">
              <span className="recipe-book-title">{rec.book_title}</span>
              <span className="recipe-book-author">by {rec.book_author}</span>
            </div>

            <div className="recipe-card-body">
              <h3 className="recipe-name">{rec.recipe_name}</h3>

              <div className="recipe-location">
                {rec.page_confident ? (
                  <span className="recipe-page">Page {rec.page}</span>
                ) : (
                  <span className="recipe-page recipe-page-uncertain">
                    {rec.page}
                  </span>
                )}
                {rec.section && (
                  <span className="recipe-section">In the {rec.section}</span>
                )}
              </div>

              <p className="recipe-why">{rec.why}</p>

              <div className="recipe-time">
                <span className="time-icon">⏱</span>
                <span>{rec.time}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="results-actions">
        <button className="btn btn-primary" onClick={onTryAgain}>
          Something Else
        </button>
        <button className="btn btn-secondary" onClick={onStartOver}>
          New Photo
        </button>
      </div>
    </div>
  );
}
