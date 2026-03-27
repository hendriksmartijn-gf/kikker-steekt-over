import Game from './components/Game';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-black gap-4">
      <Game />
      <p className="text-xs text-green-600" style={{ fontFamily: 'var(--font-press-start), monospace' }}>
        Arrow keys to move · Enter to start
      </p>
    </main>
  );
}
