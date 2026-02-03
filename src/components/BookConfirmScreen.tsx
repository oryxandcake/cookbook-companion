import type { IdentifiedBook } from '../types';

interface BookConfirmScreenProps {
  books: IdentifiedBook[];
  onContinue: (selectedBooks: string[]) => void;
  onBack: () => void;
}

const confidenceLabels: Record<string, { icon: string; label: string }> = {
  known_well: { icon: '✓', label: 'Know it well' },
  known_partially: { icon: '○', label: 'Know it a bit' },
  spine_readable: { icon: '?', label: "Can see it, don't know it" },
  unreadable: { icon: '—', label: "Couldn't read spine" },
};

const defaultConf = { icon: '?', label: 'Uncertain' };

export function BookConfirmScreen({
  books,
  onContinue,
  onBack,
}: BookConfirmScreenProps) {
  const recommendableBooks = books.filter(
    (b) => b.confidence === 'known_well' || b.confidence === 'known_partially'
  );

  return (
    <div className="screen books-screen">
      <div className="screen-header">
        <button className="btn btn-ghost btn-back" onClick={onBack}>
          ← Back
        </button>
        <h2>Books I spotted</h2>
      </div>

      <div className="books-list">
        {books.map((book, i) => {
          const conf = confidenceLabels[book.confidence] || defaultConf;
          return (
            <div
              key={i}
              className={`book-item book-${book.confidence}`}
            >
              <span className="book-confidence-icon">{conf.icon}</span>
              <div className="book-info">
                <span className="book-title">{book.title}</span>
                {book.author && (
                  <span className="book-author">{book.author}</span>
                )}
                <span className="book-confidence-label">{conf.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {recommendableBooks.length > 0 ? (
        <button
          className="btn btn-primary"
          onClick={() => onContinue(recommendableBooks.map((b) => b.title))}
        >
          Continue with {recommendableBooks.length} book
          {recommendableBooks.length !== 1 ? 's' : ''}
        </button>
      ) : (
        <div className="books-empty">
          <p>
            I couldn't confidently identify any books to recommend from. Try
            retaking the photo with better lighting or a closer angle.
          </p>
          <button className="btn btn-primary" onClick={onBack}>
            Retake photo
          </button>
        </div>
      )}
    </div>
  );
}
