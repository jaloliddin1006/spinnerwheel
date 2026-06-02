import { MODES } from '../hooks/useGameState'

const MODES_CONFIG = [
  {
    id: MODES.ELIMINATE,
    icon: '🗑️',
    label: 'Elim',
    desc: "G'olib chiqadi",
    active: 'bg-red-950/60 border-red-500 text-red-400',
    inactive: 'border-dark-600 text-slate-500',
  },
  {
    id: MODES.BOMB,
    icon: '💣',
    label: 'Bomb',
    desc: "Bomb bo'ladi",
    active: 'bg-amber-950/40 border-amber-500 text-amber-400',
    inactive: 'border-dark-600 text-slate-500',
  },
  {
    id: MODES.INFINITE,
    icon: '♾️',
    label: 'Inf',
    desc: "Qoladi",
    active: 'bg-emerald-950/40 border-emerald-500 text-emerald-400',
    inactive: 'border-dark-600 text-slate-500',
  },
]

export function ModeSelector({ mode, onChange, disabled }) {
  return (
    <div className="flex gap-2 w-full">
      {MODES_CONFIG.map(m => (
        <button
          key={m.id}
          onClick={() => !disabled && onChange(m.id)}
          disabled={disabled}
          className={`
            flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl border
            font-game text-xs font-bold tracking-wide transition-all duration-150
            ${mode === m.id ? m.active : m.inactive}
            ${disabled ? 'cursor-default' : 'cursor-pointer hover:border-slate-500'}
          `}
        >
          <span className="text-lg leading-none">{m.icon}</span>
          <span>{m.label}</span>
          <span className="font-body text-[9px] font-normal tracking-normal opacity-70 normal-case">
            {m.desc}
          </span>
        </button>
      ))}
    </div>
  )
}
