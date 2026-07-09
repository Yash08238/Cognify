'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Flashcard } from '@/types/database.types'
import { Zap, RotateCcw, CheckCircle, XCircle, Eye, Loader2, Plus, Layers } from 'lucide-react'

interface FlashcardItem {
  front: string
  back: string
  hint?: string
  difficulty: 'easy' | 'medium' | 'hard'
}

interface FlashcardsClientProps {
  decks: Flashcard[]
  materials: Array<{ id: string; title: string; type: string }>
}

export function FlashcardsClient({ decks: initialDecks, materials }: FlashcardsClientProps) {
  const [decks, setDecks] = useState(initialDecks)
  const [activeDeck, setActiveDeck] = useState<Flashcard | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [knownIds, setKnownIds] = useState<Set<number>>(new Set())
  const [unknownIds, setUnknownIds] = useState<Set<number>>(new Set())
  const [isGenerating, setIsGenerating] = useState(false)
  const [topic, setTopic] = useState('')
  const [count, setCount] = useState('20')
  const [selectedMaterial, setSelectedMaterial] = useState('')
  const [sessionComplete, setSessionComplete] = useState(false)

  const cards = activeDeck ? (activeDeck.cards as unknown as FlashcardItem[]) : []
  const currentCard = cards[currentIndex]
  const progress = cards.length > 0 ? ((currentIndex) / cards.length) * 100 : 0

  const handleGenerate = async () => {
    if (!topic && !selectedMaterial) {
      toast.error('Enter a topic or select a material')
      return
    }
    setIsGenerating(true)
    try {
      const res = await fetch('/api/ai/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic || undefined,
          materialId: selectedMaterial || undefined,
          count: parseInt(count),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      const newDeck: Flashcard = {
        id: data.deckId,
        user_id: '',
        material_id: selectedMaterial || null,
        deck_name: data.deckName,
        topic: topic || null,
        cards: data.cards,
        total_cards: data.cards.length,
        known_count: 0,
        unknown_count: 0,
        last_reviewed_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setDecks(prev => [newDeck, ...prev])
      setActiveDeck(newDeck)
      setCurrentIndex(0)
      setIsFlipped(false)
      setKnownIds(new Set())
      setUnknownIds(new Set())
      setSessionComplete(false)
      toast.success(`Generated ${data.cards.length} flashcards!`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate')
    } finally {
      setIsGenerating(false)
    }
  }

  const markCard = (known: boolean) => {
    const newKnown = new Set(knownIds)
    const newUnknown = new Set(unknownIds)
    if (known) newKnown.add(currentIndex)
    else newUnknown.add(currentIndex)
    setKnownIds(newKnown)
    setUnknownIds(newUnknown)

    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setIsFlipped(false)
    } else {
      setSessionComplete(true)
    }
  }

  const resetSession = () => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setKnownIds(new Set())
    setUnknownIds(new Set())
    setSessionComplete(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Flashcards</h2>
          <p className="text-sm text-muted-foreground">AI-generated flashcards for active recall</p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Layers className="h-3 w-3" />
          {decks.length} decks
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Generator */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="h-4 w-4 text-primary" />
              Generate Flashcards
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-xs">Topic</Label>
              <Input
                placeholder="e.g., React Hooks, Photosynthesis..."
                value={topic}
                onChange={e => setTopic(e.target.value)}
                className="mt-1 h-8 text-sm"
              />
            </div>
            <div>
              <Label className="text-xs">Or use a material</Label>
              <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
                <SelectTrigger className="mt-1 h-8 text-sm">
                  <SelectValue placeholder="Select material..." />
                </SelectTrigger>
                <SelectContent>
                  {materials.map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Number of cards</Label>
              <Select value={count} onValueChange={setCount}>
                <SelectTrigger className="mt-1 h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['10', '20', '30', '50'].map(n => (
                    <SelectItem key={n} value={n}>{n} cards</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full gap-2" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
              {isGenerating ? 'Generating...' : 'Generate Flashcards'}
            </Button>

            {/* Existing decks */}
            {decks.length > 0 && (
              <>
                <div className="pt-3 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Your Decks</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {decks.map(deck => (
                      <div
                        key={deck.id}
                        onClick={() => { setActiveDeck(deck); resetSession() }}
                        className={`flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer transition-colors ${
                          activeDeck?.id === deck.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/40'
                        }`}
                      >
                        <Layers className="h-4 w-4 text-primary shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{deck.deck_name}</p>
                          <p className="text-xs text-muted-foreground">{deck.total_cards} cards</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Review area */}
        <div className="lg:col-span-3 space-y-4">
          {activeDeck && cards.length > 0 ? (
            <>
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Card {Math.min(currentIndex + 1, cards.length)} of {cards.length}</span>
                  <div className="flex gap-3">
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> {knownIds.size}
                    </span>
                    <span className="text-rose-400 flex items-center gap-1">
                      <XCircle className="h-3.5 w-3.5" /> {unknownIds.size}
                    </span>
                  </div>
                </div>
                <Progress value={progress} className="h-1.5" />
              </div>

              {sessionComplete ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <div className="text-5xl mb-4">🎉</div>
                    <h3 className="text-xl font-bold">Session Complete!</h3>
                    <p className="text-muted-foreground mt-2">
                      Known: <span className="text-emerald-400 font-semibold">{knownIds.size}</span> |
                      Review: <span className="text-rose-400 font-semibold">{unknownIds.size}</span>
                    </p>
                    <div className="text-4xl font-bold text-primary mt-2">
                      {Math.round((knownIds.size / cards.length) * 100)}%
                    </div>
                    <p className="text-sm text-muted-foreground">accuracy</p>
                    <Button onClick={resetSession} className="mt-6 gap-2">
                      <RotateCcw className="h-4 w-4" />
                      Review Again
                    </Button>
                  </CardContent>
                </Card>
              ) : currentCard ? (
                <div className="perspective-1000">
                  <motion.div
                    key={`${currentIndex}-${isFlipped}`}
                    className="cursor-pointer"
                    onClick={() => setIsFlipped(!isFlipped)}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={isFlipped ? 'back' : 'front'}
                        initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0 }}
                        animate={{ rotateY: 0, opacity: 1 }}
                        exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <Card className={`min-h-[200px] border-2 ${isFlipped ? 'border-primary/30 bg-primary/5' : 'border-border'}`}>
                          <CardContent className="flex flex-col items-center justify-center min-h-[200px] p-8 text-center">
                            <Badge variant="outline" className="mb-4 text-xs">
                              {isFlipped ? '✨ Answer' : '❓ Question'}
                            </Badge>
                            <p className="text-lg font-medium leading-relaxed">
                              {isFlipped ? currentCard.back : currentCard.front}
                            </p>
                            {!isFlipped && currentCard.hint && (
                              <p className="text-sm text-muted-foreground mt-3">
                                💡 Hint: {currentCard.hint}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-4">
                              {isFlipped ? 'Click to see question' : 'Click to reveal answer'}
                            </p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>

                  {isFlipped && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 mt-4"
                    >
                      <Button
                        variant="outline"
                        className="flex-1 gap-2 border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                        onClick={() => markCard(false)}
                      >
                        <XCircle className="h-4 w-4" />
                        Still Learning
                      </Button>
                      <Button
                        className="flex-1 gap-2 bg-emerald-500 hover:bg-emerald-600"
                        onClick={() => markCard(true)}
                      >
                        <CheckCircle className="h-4 w-4" />
                        Got It!
                      </Button>
                    </motion.div>
                  )}
                </div>
              ) : null}
            </>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                <Zap className="h-12 w-12 text-muted-foreground/40 mb-4" />
                <p className="text-muted-foreground font-medium">No deck selected</p>
                <p className="text-sm text-muted-foreground mt-1">Generate a new deck or select an existing one</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
