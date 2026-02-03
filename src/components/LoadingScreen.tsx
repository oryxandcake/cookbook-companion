const tips = [
  'Flipping through pages...',
  'Checking the indexes...',
  'Debating the merits of each recipe...',
  'Considering your options...',
  'Browsing the chapters...',
  'Consulting the cookbooks...',
];

export function LoadingScreen() {
  const tip = tips[Math.floor(Math.random() * tips.length)];

  return (
    <div className="screen loading-screen">
      <div className="loading-content">
        <div className="loading-spinner" />
        <p className="loading-text">{tip}</p>
      </div>
    </div>
  );
}
