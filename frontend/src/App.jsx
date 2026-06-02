import { useState, useEffect } from 'react'
import { useGameState, MODES } from './hooks/useGameState'
import { Wheel } from './components/Wheel'
import { ModeSelector } from './components/ModeSelector'
import { ResultModal } from './components/ResultModal'

const tg = window.Telegram?.WebApp

export default function App() {
  const game = useGameState()

  useEffect(() => {
    tg?.ready()
    tg?.expand()
    if (tg?.initData) {
      fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: tg.initData }),
      }).catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (!tg) return
    if (game.phase === 'game') {
      tg.BackButton.show()
      tg.BackButton.onClick(game.reset)
    } else {
      tg.BackButton.hide()
    }
  }, [game.phase])

  if (game.phase === 'setup') return <SetupScreen game={game} />
  if (game.phase === 'over') return <GameOverScreen game={game} />
  return <GameScreen game={game} />
}

// ─── Setup Screen ────────────────────────────────────────────────────────────

function SetupScreen({ game }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)

  const handleStart = () => {
    if (lines.length < 2) { setError('Kamida 2 ta nom kiriting!'); return }
    if (lines.length > 50) { setError('Maksimum 50 ta nom!'); return }
    setError('')
    game.startGame(lines)
  }

  return (
    <div className="min-h-screen flex flex-col p-4 gap-4 max-w-lg mx-auto">
      <header className="text-center pt-6 pb-2">
        <h1
          className="font-game font-black text-3xl"
          style={{ color: '#7c3aed', textShadow: '0 0 20px #7c3aed88' }}
        >
          SPINNER
        </h1>
        <p className="text-slate-600 text-xs font-body tracking-widest mt-1">WHEEL RANDOMIZER</p>
      </header>

      <ModeSelector mode={game.mode} onChange={game.setMode} disabled={false} />

      <div>
        <label className="block text-xs font-game text-violet-400 tracking-widest mb-2">
          RO'YXAT · HAR QATORGA BITTA NOM
        </label>
        <textarea
          value={text}
          onChange={e => { setText(e.target.value); setError('') }}
          placeholder={'Ali\nVali\nHasan\nHusan\n...'}
          rows={9}
          className="
            w-full rounded-xl p-3 text-sm font-body resize-none
            bg-dark-800 border border-dark-600 text-slate-200 placeholder-slate-700
            focus:outline-none focus:border-violet-500 transition-colors
          "
          style={{ boxShadow: 'inset 0 0 0 0 transparent' }}
        />
        <div className="flex justify-between mt-1.5">
          <span className={`text-xs ${error ? 'text-red-400' : 'text-slate-600'}`}>
            {error || 'Har qatorga bitta nom'}
          </span>
          <span className={`text-xs ${lines.length > 50 ? 'text-red-400' : 'text-slate-600'}`}>
            {lines.length}/50
          </span>
        </div>
      </div>

      {lines.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {lines.slice(0, 20).map((l, i) => (
            <span
              key={i}
              className="text-xs bg-dark-700 border border-dark-600 text-slate-300 rounded-lg px-2 py-1 font-body"
            >
              {l}
            </span>
          ))}
          {lines.length > 20 && (
            <span className="text-xs text-slate-600 px-2 py-1">+{lines.length - 20} ta</span>
          )}
        </div>
      )}

      <button
        onClick={handleStart}
        disabled={lines.length < 2}
        className="btn-neon w-full py-4 rounded-xl mt-auto"
      >
        O'YINNI BOSHLASH →
      </button>
    </div>
  )
}

// ─── Game Screen ─────────────────────────────────────────────────────────────

function GameScreen({ game }) {
  const [activeTab, setActiveTab] = useState('items')
  const display = game.getDisplayItems(game.items)
  const eligible = game.getEligibleItems(game.items)
  const canSpin = eligible.length > 0 && !game.spinning && !game.winner

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto overflow-hidden">
      {/* Mode bar */}
      <div className="flex-none px-3 pt-2 pb-1">
        <ModeSelector mode={game.mode} onChange={() => {}} disabled />
      </div>

      {/* Wheel */}
      <div className="flex-none flex justify-center items-center py-1 px-3">
        <Wheel
          items={display}
          spinning={game.spinning}
          targetIndex={game.targetIndex}
          onSpinComplete={game.handleSpinComplete}
        />
      </div>

      {/* Spin button */}
      <div className="flex-none px-4 pb-3">
        <div className="flex justify-between text-[11px] text-slate-500 font-game mb-2">
          <span>RAUND #{game.round}</span>
          <span>{eligible.length} TA QOLDI</span>
        </div>
        <button
          onClick={game.spin}
          disabled={!canSpin}
          className="btn-neon w-full py-4 rounded-xl text-base"
        >
          {game.spinning ? 'AYLANMOQDA…' : 'SPIN!'}
        </button>
      </div>

      {/* Bottom panel */}
      <div className="flex-1 flex flex-col min-h-0 bg-dark-800 border-t border-dark-600 rounded-t-2xl">
        <div className="flex border-b border-dark-600 flex-none">
          {[['items', "RO'YXAT"], ['history', 'TARIX']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`
                flex-1 py-3 text-[11px] font-game font-bold tracking-widest transition-colors
                ${activeTab === id
                  ? 'text-violet-400 border-b-2 border-violet-500'
                  : 'text-slate-600 hover:text-slate-400'
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3 min-h-0">
          {activeTab === 'items'
            ? <ItemsPanel items={game.items} />
            : <HistoryPanel history={game.history} />
          }
        </div>
      </div>

      <ResultModal
        winner={game.winner}
        mode={game.mode}
        round={game.round}
        onContinue={game.dismissWinner}
      />
    </div>
  )
}

function ItemsPanel({ items }) {
  return (
    <div className="flex flex-col gap-1.5">
      {items.map(item => {
        const isOut = !item.active
        const isBomb = item.bombed

        return (
          <div
            key={item.id}
            className="flex items-center justify-between bg-dark-700 border border-dark-600 rounded-xl px-3 py-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm flex-none">
                {isBomb ? '💣' : isOut ? '✗' : '●'}
              </span>
              <span className={`text-sm font-body truncate ${
                isBomb ? 'text-amber-500' : isOut ? 'text-slate-600 line-through' : 'text-slate-200'
              }`}>
                {item.label}
              </span>
            </div>
            {item.wins > 0 && (
              <span className="text-[11px] font-game text-violet-400 bg-violet-900/30 border border-violet-800 px-2 py-0.5 rounded-full flex-none ml-2">
                ×{item.wins}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

function HistoryPanel({ history }) {
  if (history.length === 0) {
    return (
      <div className="flex items-center justify-center h-16 text-slate-600 text-sm font-body">
        Hali g'olib aniqlanmadi
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      {history.map((entry, i) => (
        <div
          key={entry.timestamp}
          className="flex items-center justify-between bg-dark-700 border border-dark-600 rounded-xl px-3 py-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-game text-slate-500 flex-none w-7">
              #{entry.round}
            </span>
            <span className="text-sm font-body text-slate-200 truncate">
              {entry.winnerLabel}
            </span>
          </div>
          {i === 0 && (
            <span className="text-[10px] font-game text-violet-400 flex-none ml-2">LAST</span>
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Game Over Screen ─────────────────────────────────────────────────────────

function GameOverScreen({ game }) {
  const ranked = [...game.items]
    .filter(i => i.wins > 0)
    .sort((a, b) => b.wins - a.wins)

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="min-h-screen flex flex-col items-center p-5 max-w-lg mx-auto">
      <div className="text-center pt-10 pb-6">
        <div className="text-6xl mb-4">🏆</div>
        <h1
          className="font-game font-black text-3xl"
          style={{ color: '#7c3aed', textShadow: '0 0 24px #7c3aed66' }}
        >
          O'YIN TUGADI
        </h1>
        <p className="text-slate-500 text-xs font-game tracking-widest mt-2">
          RAUND {game.round - 1} · {game.history.length} TA G'OLIB
        </p>
      </div>

      {ranked.length > 0 && (
        <div className="w-full flex flex-col gap-2 mb-8">
          <p className="text-xs font-game text-slate-500 tracking-widest mb-1">NATIJALAR</p>
          {ranked.map((item, i) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-dark-800 border border-dark-600 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{medals[i] ?? `#${i + 1}`}</span>
                <span className="font-body text-slate-200">{item.label}</span>
              </div>
              <span className="font-game text-violet-400 text-sm">{item.wins}×</span>
            </div>
          ))}
        </div>
      )}

      <div className="w-full flex flex-col gap-3 mt-auto">
        <button onClick={game.reset} className="btn-neon w-full py-4 rounded-xl">
          QAYTA BOSHLASH
        </button>
      </div>
    </div>
  )
}
