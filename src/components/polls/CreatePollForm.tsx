'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

interface CreatePollFormProps {
  onPollCreated: () => void
}

export function CreatePollForm({ onPollCreated }: CreatePollFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [expiresIn, setExpiresIn] = useState('24')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    setError('')

    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + parseInt(expiresIn))

    const { error } = await supabase
      .from('polls')
      .insert({
        title,
        description,
        created_by: user.id,
        is_active: true,
        expires_at: expiresAt.toISOString(),
      })

    if (error) {
      setError(error.message)
    } else {
      setTitle('')
      setDescription('')
      setExpiresIn('24')
      onPollCreated()
    }

    setLoading(false)
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create New Poll</CardTitle>
        <CardDescription>Create a poll to gather player positions for team formation</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Poll Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g., Weekend Futsal Game"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any additional details about the game..."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expires">Poll Expires In (hours)</Label>
            <Input
              id="expires"
              type="number"
              value={expiresIn}
              onChange={(e) => setExpiresIn(e.target.value)}
              min="1"
              max="168"
              required
            />
          </div>
          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating poll...' : 'Create Poll'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
