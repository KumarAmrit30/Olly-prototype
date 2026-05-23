import GradientBackground from './components/reviews/GradientBackground'
import ReviewResponseEditor from './components/reviews/ReviewResponseEditor'

function App() {
  return (
    <div className="relative min-h-svh">
      <GradientBackground />

      <div className="relative mx-auto max-w-2xl px-4 py-8 md:py-12">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
              <span className="text-sm font-semibold text-white">O</span>
            </div>
            <span className="text-sm font-semibold tracking-tight text-zinc-100">Olly</span>
          </div>
          <span className="text-xs font-medium text-zinc-500">Review Response</span>
        </header>

        <ReviewResponseEditor />
      </div>
    </div>
  )
}

export default App
