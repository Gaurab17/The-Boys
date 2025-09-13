'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { supabase, Poll, Vote, User } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Users, CheckCircle, List, Trash2 } from 'lucide-react'

interface PollCardProps {
  poll: Poll
  onVoteSubmitted: () => void
  onPollDeleted?: () => void
}

export function PollCard({ poll, onVoteSubmitted, onPollDeleted }: PollCardProps) {
  const [selectedPosition, setSelectedPosition] = useState<string>('')
  const [hasVoted, setHasVoted] = useState(false)
  const [votes, setVotes] = useState<Vote[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [showVotersList, setShowVotersList] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const { user } = useAuth()

  const fetchVotes = useCallback(async () => {
    const { data } = await supabase
      .from('votes')
      .select('*')
      .eq('poll_id', poll.id)

    if (data) {
      console.log('Fetched votes:', data)
      setVotes(data)
    }
  }, [poll.id])

  const fetchUsers = useCallback(async () => {
    const { data } = await supabase
      .from('users')
      .select('*')

    console.log('Fetching users:', { data })
    if (data) {
      setUsers(data)
      // Debug avatar URLs
      data.forEach(user => {
        console.log(`User ${user.name} (${user.email}) avatar_url:`, user.avatar_url)
      })
    }
  }, [])

  const fetchCurrentUser = useCallback(async () => {
    if (!user) return

    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (data) {
      setCurrentUser(data)
    }
  }, [user])

  const checkUserVote = useCallback(async () => {
    if (!user) return

    const { data } = await supabase
      .from('votes')
      .select('*')
      .eq('poll_id', poll.id)
      .eq('user_id', user.id)
      .single()

    if (data) {
      setHasVoted(true)
      setSelectedPosition(data.position)
    }
  }, [poll.id, user])

  useEffect(() => {
    fetchVotes()
    fetchUsers()
    fetchCurrentUser()
    checkUserVote()
  }, [poll.id, user, fetchVotes, fetchUsers, fetchCurrentUser, checkUserVote])

  const handleVote = async () => {
    if (!user || !selectedPosition) return

    setLoading(true)

    // Debug avatar URL
    console.log('User metadata:', user.user_metadata)
    console.log('Avatar URL:', user.user_metadata?.avatar_url)

    if (hasVoted) {
      // Update existing vote
      const { error } = await supabase
        .from('votes')
        .update({
          position: selectedPosition,
          user_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown User',
          user_avatar: user.user_metadata?.avatar_url || ''
        })
        .eq('poll_id', poll.id)
        .eq('user_id', user.id)

      if (!error) {
        await fetchVotes()
        onVoteSubmitted()
      }
    } else {
      // Create new vote
      const { error } = await supabase
        .from('votes')
        .insert({
          poll_id: poll.id,
          user_id: user.id,
          position: selectedPosition as 'goalkeeper' | 'defender' | 'midfielder' | 'forward',
          user_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown User',
          user_avatar: user.user_metadata?.avatar_url || '',
        })

      if (!error) {
        setHasVoted(true)
        await fetchVotes()
        onVoteSubmitted()
      }
    }

    setLoading(false)
  }

  const handleDeletePoll = async () => {
    if (!currentUser || currentUser.role !== 'ADMIN') {
      alert('Only admins can delete polls')
      return
    }

    if (confirm('Are you sure you want to delete this poll? This action cannot be undone.')) {
      const { error } = await supabase
        .from('polls')
        .delete()
        .eq('id', poll.id)

      if (error) {
        console.error('Error deleting poll:', error)
        alert('Failed to delete poll')
      } else {
        onPollDeleted?.()
      }
    }
  }

  const isExpired = new Date(poll.expires_at) < new Date()
  const timeLeft = new Date(poll.expires_at).getTime() - new Date().getTime()
  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)))

  const positionCounts = votes.reduce((acc, vote) => {
    acc[vote.position] = (acc[vote.position] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const getVotersByPosition = (position: string) => {
    return votes
      .filter(vote => vote.position === position)
      .map(vote => {
        const user = users.find(u => u.id === vote.user_id)
        console.log('Finding user for vote:', { voteUserId: vote.user_id, users: users.length, foundUser: user, voteUserName: vote.user_name })
        return {
          ...vote,
          user: user || {
            id: vote.user_id,
            name: vote.user_name || 'Unknown User',
            position: 'midfielder' as const,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          user_avatar: vote.user_avatar || user?.avatar_url || ''
        }
      })
  }

  return (
    <Card className="w-full bg-white/95 backdrop-blur-sm border border-gray-200 shadow-xl hover:shadow-2xl transition-all duration-300">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-gray-900 mb-2">{poll.title}</CardTitle>
            <div className="text-sm text-gray-500 mt-2">
              Created: {new Date(poll.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2 ml-4">
            <Badge
              variant={isExpired ? 'destructive' : 'default'}
              className={`px-3 py-1 text-sm font-medium ${isExpired
                ? 'bg-red-100 text-red-700 border-red-200'
                : 'bg-green-100 text-green-700 border-green-200'
                }`}
            >
              {isExpired ? 'Expired' : `${hoursLeft}h left`}
            </Badge>
            {hasVoted && (
              <Badge variant="secondary" className="flex items-center gap-1 bg-blue-100 text-blue-700 border-blue-200">
                <CheckCircle className="h-3 w-3" />
                Voted
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Position Selection */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex gap-2 w-full sm:w-auto">
                <Dialog open={showVotersList} onOpenChange={setShowVotersList}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 h-9 px-4 border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 transition-colors text-sm font-medium flex-1 sm:flex-none"
                    >
                      <List className="h-4 w-4" />
                      <span>View Voters</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">


                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Voters by Position
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {['goalkeeper', 'defender', 'midfielder', 'forward'].map((position) => {
                        const voters = getVotersByPosition(position)
                        const positionColors = {
                          goalkeeper: 'bg-red-50 border-red-200',
                          defender: 'bg-blue-50 border-blue-200',
                          midfielder: 'bg-green-50 border-green-200',
                          forward: 'bg-yellow-50 border-yellow-200'
                        }
                        return (
                          <div key={position} className={`p-4 rounded-lg border ${positionColors[position as keyof typeof positionColors]}`}>
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="font-semibold text-lg capitalize">{position}</h3>
                              <Badge variant="outline" className="bg-white/50">
                                {voters.length} {voters.length === 1 ? 'voter' : 'voters'}
                              </Badge>
                            </div>
                            {voters.length > 0 ? (
                              <div className="space-y-2">
                                {voters.map((vote, index) => (
                                  <div key={vote.id} className="flex items-center gap-3 p-3 bg-white/50 rounded-lg border border-white/20">
                                    <div className="relative">
                                      <Avatar className="w-10 h-10 border-2 border-white shadow-sm">
                                        <AvatarImage
                                          src={vote.user_avatar}
                                          alt={vote.user_name}
                                          className="object-cover"
                                        />
                                        <AvatarFallback className="bg-gradient-to-br from-gray-600 to-gray-700 text-white font-bold text-sm">
                                          {vote.user_name.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-xs border-2 border-white">
                                        {index + 1}
                                      </div>
                                    </div>
                                    <div className="flex-1">
                                      <p className="font-medium text-sm text-gray-900">{vote.user_name}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-4">
                                <p className="text-gray-500 text-sm italic">No votes yet for this position</p>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </DialogContent>
                </Dialog>
                {currentUser?.role === 'ADMIN' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDeletePoll}
                    className="flex items-center gap-2 h-9 px-4 border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300 transition-colors text-sm font-medium flex-1 sm:flex-none"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Poll</span>
                  </Button>
                )}
              </div>
            </div>
            <div className="w-full space-y-2">
              <div className="flex items-center gap-2 mt-4">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                  <Users className="h-3 w-3 text-white" />
                </div>
                <label className="text-sm font-semibold text-gray-700">Select your position:</label>
              </div>
              <Select value={selectedPosition} onValueChange={setSelectedPosition}>
                <SelectTrigger className="h-12 border-2 border-gray-200 hover:border-blue-300 focus:border-blue-500 transition-colors w-full">
                  <SelectValue placeholder="Choose your playing position" />
                </SelectTrigger>
                <SelectContent className="border-2 border-gray-200 shadow-xl">
                  <SelectItem value="goalkeeper" className="h-12 flex items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                        <span className="text-red-600 font-bold text-xs">GK</span>
                      </div>
                      <span className="font-medium">Goalkeeper</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="defender" className="h-12 flex items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-bold text-xs">DEF</span>
                      </div>
                      <span className="font-medium">Defender</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="midfielder" className="h-12 flex items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600 font-bold text-xs">MID</span>
                      </div>
                      <span className="font-medium">Midfielder</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="forward" className="h-12 flex items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center">
                        <span className="text-yellow-600 font-bold text-xs">FWD</span>
                      </div>
                      <span className="font-medium">Forward</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Vote Button */}
          {user && !isExpired && (
            <div className="space-y-2">
              <Button
                onClick={handleVote}
                disabled={!selectedPosition || loading}
                className={`w-full h-12 font-semibold transition-all duration-200 ${hasVoted
                  ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl'
                  } ${!selectedPosition ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Submitting...</span>
                  </div>
                ) : hasVoted ? (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    <span>Update Vote</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>Submit Vote</span>
                  </div>
                )}
              </Button>
              {hasVoted && (
                <p className="text-xs text-green-600 text-center font-medium">
                  ✓ You&apos;ve voted for {selectedPosition}
                </p>
              )}
            </div>
          )}

          {/* Vote Summary */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <div className="w-6 h-6 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                <Users className="h-3 w-3 text-white" />
              </div>
              Current Votes ({votes.length})
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['goalkeeper', 'defender', 'midfielder', 'forward'].map((position) => {
                const count = positionCounts[position] || 0;
                const positionColors = {
                  goalkeeper: 'bg-red-50 border-red-200 text-red-700',
                  defender: 'bg-blue-50 border-blue-200 text-blue-700',
                  midfielder: 'bg-green-50 border-green-200 text-green-700',
                  forward: 'bg-yellow-50 border-yellow-200 text-yellow-700'
                };
                return (
                  <div key={position} className={`p-3 rounded-lg border ${positionColors[position as keyof typeof positionColors]}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize text-sm">{position}</span>
                      <span className="font-bold text-lg">{count}</span>
                    </div>
                    {count > 0 && (
                      <div className="w-full bg-white/50 rounded-full h-1.5 mt-2">
                        <div
                          className={`h-1.5 rounded-full ${position === 'goalkeeper' ? 'bg-red-400' :
                            position === 'defender' ? 'bg-blue-400' :
                              position === 'midfielder' ? 'bg-green-400' : 'bg-yellow-400'
                            }`}
                          style={{ width: `${Math.min((count / Math.max(...Object.values(positionCounts))) * 100, 100)}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
