import { useState, useCallback, useEffect } from 'react'

export const MODES = {
  ELIMINATE: 1,
  BOMB: 2,
  INFINITE: 3,
}

const createItem = (id, label) => ({
  id,
  label: label.trim(),
  active: true,
  bombed: false,
  wins: 0,
})

export function useGameState() {
  const [items, setItems] = useState([])
  const [mode, setMode] = useState(MODES.ELIMINATE)
  const [history, setHistory] = useState([])
  const [round, setRound] = useState(1)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState(null)
  const [targetIndex, setTargetIndex] = useState(null)
  const [phase, setPhase] = useState('setup')

  const getDisplayItems = useCallback((currentItems) => {
    if (mode === MODES.ELIMINATE) return currentItems.filter(i => i.active)
    return currentItems
  }, [mode])

  const getEligibleItems = useCallback((currentItems) => {
    if (mode === MODES.ELIMINATE) return currentItems.filter(i => i.active)
    if (mode === MODES.BOMB) return currentItems.filter(i => !i.bombed)
    return currentItems
  }, [mode])

  const checkGameOver = useCallback((currentItems) => {
    const eligible = getEligibleItems(currentItems)
    if (mode === MODES.ELIMINATE) return eligible.length <= 1
    if (mode === MODES.BOMB) return eligible.length === 0
    return false
  }, [mode, getEligibleItems])

  // Check game over after winner is dismissed
  useEffect(() => {
    if (phase === 'game' && !winner && !spinning && items.length > 0) {
      if (checkGameOver(items)) setPhase('over')
    }
  }, [items, winner, spinning, phase, checkGameOver])

  const startGame = useCallback((labels) => {
    const newItems = labels.filter(l => l.trim()).map((label, i) => createItem(i + 1, label))
    setItems(newItems)
    setHistory([])
    setRound(1)
    setWinner(null)
    setTargetIndex(null)
    setPhase('game')
  }, [])

  const spin = useCallback(() => {
    if (spinning) return
    const eligible = getEligibleItems(items)
    if (eligible.length === 0) return

    const selected = eligible[Math.floor(Math.random() * eligible.length)]
    const display = getDisplayItems(items)
    const idx = display.findIndex(i => i.id === selected.id)

    setTargetIndex(idx)
    setSpinning(true)
  }, [spinning, items, getEligibleItems, getDisplayItems])

  const handleSpinComplete = useCallback(() => {
    setSpinning(false)
    setItems(prevItems => {
      const display = getDisplayItems(prevItems)
      const winnerItem = display[targetIndex]
      if (!winnerItem) return prevItems

      setWinner(winnerItem)
      setHistory(prev => [
        { round, winnerId: winnerItem.id, winnerLabel: winnerItem.label, timestamp: Date.now() },
        ...prev,
      ])
      setRound(r => r + 1)

      return prevItems.map(item => {
        if (item.id !== winnerItem.id) return item
        const updated = { ...item, wins: item.wins + 1 }
        if (mode === MODES.ELIMINATE) return { ...updated, active: false }
        if (mode === MODES.BOMB) return { ...updated, bombed: true }
        return updated
      })
    })
  }, [targetIndex, mode, round, getDisplayItems])

  const dismissWinner = useCallback(() => setWinner(null), [])

  const reset = useCallback(() => {
    setItems([])
    setHistory([])
    setRound(1)
    setWinner(null)
    setTargetIndex(null)
    setSpinning(false)
    setPhase('setup')
  }, [])

  return {
    items, mode, setMode, history, round,
    spinning, winner, targetIndex, phase,
    startGame, spin, handleSpinComplete, dismissWinner, reset,
    getDisplayItems, getEligibleItems,
  }
}
