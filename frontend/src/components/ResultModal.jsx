import { motion, AnimatePresence } from 'framer-motion'
import { MODES } from '../hooks/useGameState'

const MODE_INFO = {
  [MODES.ELIMINATE]: {
    badge: 'ELIMINATED',
    badgeCls: 'bg-red-950/60 border-red-500 text-red-400',
    msg: "Keyingi raundda ishtirok etmaydi!",
  },
  [MODES.BOMB]: {
    badge: 'BOMBED 💣',
    badgeCls: 'bg-amber-950/40 border-amber-500 text-amber-400',
    msg: "Uning o'rnida 💣 belgisi qoladi!",
  },
  [MODES.INFINITE]: {
    badge: 'WINNER',
    badgeCls: 'bg-violet-950/60 border-violet-500 text-violet-400',
    msg: "Keyingi raundda ham qatnashadi!",
  },
}

export function ResultModal({ winner, mode, round, onContinue }) {
  const info = MODE_INFO[mode]

  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
          style={{ background: 'rgba(8,8,16,0.88)', backdropFilter: 'blur(10px)' }}
          onClick={onContinue}
        >
          <motion.div
            initial={{ scale: 0.75, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', damping: 18, stiffness: 280 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl p-6 text-center"
            style={{
              background: '#0f0f1a',
              border: '1px solid rgba(124,58,237,0.5)',
              boxShadow: '0 0 40px rgba(124,58,237,0.3)',
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="text-5xl mb-4"
            >
              🎉
            </motion.div>

            <div className={`
              inline-block text-[10px] font-game font-bold tracking-widest
              border rounded-full px-3 py-1 mb-4 ${info.badgeCls}
            `}>
              {info.badge} · RAUND {round - 1}
            </div>

            <h2
              className="font-game font-black text-2xl mb-2 break-all"
              style={{ color: '#a78bfa', textShadow: '0 0 16px #7c3aed' }}
            >
              {winner.label}
            </h2>

            <p className="text-slate-400 text-sm font-body mb-6 leading-relaxed">
              {info.msg}
            </p>

            <button onClick={onContinue} className="btn-neon w-full py-3.5 rounded-xl">
              DAVOM ETISH
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
