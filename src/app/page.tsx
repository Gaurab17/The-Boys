'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GoogleAuth } from '@/components/auth/GoogleAuth'
import { CreatePollForm } from '@/components/polls/CreatePollForm'
import { PollCard } from '@/components/polls/PollCard'
import { TeamManager } from '@/components/teams/TeamManager'
import { useAuth } from '@/contexts/AuthContext'
import { supabase, Poll, Vote, User } from '@/lib/supabase'
import { TeamUI } from '@/lib/teamDistribution'
import { distributeTeams, canFormTeams, saveTeams, loadTeams } from '@/lib/teamDistribution'
import { Plus, Target, BarChart3 } from 'lucide-react'

export default function Home() {
  const { user, loading } = useAuth()
  const [showCreatePoll, setShowCreatePoll] = useState(false)
  const [polls, setPolls] = useState<Poll[]>([])
  const [votes, setVotes] = useState<Vote[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [selectedPoll, setSelectedPoll] = useState<Poll | null>(null)
  const [teams, setTeams] = useState<TeamUI[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [pollsLoading, setPollsLoading] = useState(false)
  const [teamsLoading, setTeamsLoading] = useState(false)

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

  useEffect(() => {
    if (user) {
      fetchPolls()
      fetchUsers()
      fetchCurrentUser()
    }
  }, [user, fetchCurrentUser])

  useEffect(() => {
    if (selectedPoll) {
      setTeamsLoading(true)
      fetchVotes(selectedPoll.id)
    }
  }, [selectedPoll])

  useEffect(() => {
    if (votes.length > 0 && users.length > 0 && selectedPoll) {
      setTeamsLoading(true)
      const pollVotes = votes.filter(vote => vote.poll_id === selectedPoll.id)
      console.log('Team generation check:', {
        totalVotes: votes.length,
        pollVotes: pollVotes.length,
        users: users.length,
        selectedPoll: selectedPoll.id
      })

      // First try to load existing teams from database
      loadTeams(selectedPoll.id).then(existingTeams => {
        if (existingTeams.length > 0) {
          console.log('Loaded existing teams from database:', existingTeams)
          setTeams(existingTeams)
          setTeamsLoading(false)
        } else if (canFormTeams(pollVotes)) {
          // Only regenerate teams if no existing teams found
          console.log('No existing teams found, generating new teams with current votes:', pollVotes.length)
          const generatedTeams = distributeTeams(pollVotes, users)
          console.log('Generated teams:', generatedTeams)
          setTeams(generatedTeams)
          // Save the generated teams only if they have valid data
          if (generatedTeams.length > 0 && generatedTeams.every(team => team.players.length > 0)) {
            saveTeams(selectedPoll.id, generatedTeams).catch(error => {
              console.error('Error saving teams:', error)
            })
          }
          setTeamsLoading(false)
        } else {
          console.log('Cannot form teams - not enough players')
          setTeams([])
          setTeamsLoading(false)
        }
      }).catch(error => {
        console.error('Error loading teams from database:', error)
        // Fallback to regeneration if loading fails
        if (canFormTeams(pollVotes)) {
          console.log('Fallback: Regenerating teams with current votes:', pollVotes.length)
          const generatedTeams = distributeTeams(pollVotes, users)
          console.log('Generated teams:', generatedTeams)
          setTeams(generatedTeams)
          // Save the generated teams only if they have valid data
          if (generatedTeams.length > 0 && generatedTeams.every(team => team.players.length > 0)) {
            saveTeams(selectedPoll.id, generatedTeams).catch(error => {
              console.error('Error saving teams:', error)
            })
          }
        } else {
          console.log('Cannot form teams - not enough players')
          setTeams([])
        }
        setTeamsLoading(false)
      })
    } else {
      console.log('Missing data for team generation:', {
        votes: votes.length,
        users: users.length,
        selectedPoll: !!selectedPoll
      })
      setTeams([])
      setTeamsLoading(false)
    }
  }, [votes, users, selectedPoll])


  const fetchPolls = async () => {
    setPollsLoading(true)
    const { data } = await supabase
      .from('polls')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) {
      setPolls(data)
    }
    setPollsLoading(false)
  }

  const fetchVotes = async (pollId: string) => {
    const { data } = await supabase
      .from('votes')
      .select('*')
      .eq('poll_id', pollId)

    if (data) {
      setVotes(data)
    }
  }

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('users')
      .select('*')

    if (data) {
      setUsers(data)
    }
  }

  const handlePollCreated = () => {
    setShowCreatePoll(false)
    fetchPolls()
  }

  const handleVoteSubmitted = () => {
    if (selectedPoll) {
      fetchVotes(selectedPoll.id)
    }
  }


  const handlePollDeleted = () => {
    fetchPolls()
    setSelectedPoll(null)
    setTeams([])
  }


  const handleTeamsUpdate = async (updatedTeams: TeamUI[]) => {
    if (updatedTeams.length === 0) {
      // Reset teams - regenerate from votes
      if (selectedPoll) {
        const pollVotes = votes.filter(vote => vote.poll_id === selectedPoll.id)
        if (canFormTeams(pollVotes)) {
          const generatedTeams = distributeTeams(pollVotes, users)
          setTeams(generatedTeams)
          // Save the regenerated teams
          await saveTeams(selectedPoll.id, generatedTeams)
        } else {
          setTeams([])
        }
      }
    } else {
      setTeams(updatedTeams)
      // Save the updated teams
      if (selectedPoll) {
        await saveTeams(selectedPoll.id, updatedTeams)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-white px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="w-full max-w-md">
          <GoogleAuth />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="text-center py-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Welcome back to The Boys!</h1>
        <p className="text-gray-600 text-base max-w-xl mx-auto">Create polls, gather votes, and form perfectly balanced teams for your futsal games</p>
      </div>

      {/* Quick Actions */}
      <div className="flex justify-center">
        {polls.length === 0 && currentUser?.role === 'ADMIN' && (
          <Button
            onClick={() => setShowCreatePoll(true)}
            className="flex items-center gap-3 h-12 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all duration-200 font-semibold"
            size="lg"
          >
            <Plus className="h-4 w-4" />
            Create New Poll
          </Button>
        )}
      </div>

      {/* Create Poll Modal */}
      {showCreatePoll && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Create New Poll</h2>
                <Button
                  variant="ghost"
                  onClick={() => setShowCreatePoll(false)}
                >
                  ×
                </Button>
              </div>
              <CreatePollForm onPollCreated={handlePollCreated} />
            </div>
          </div>
        </div>
      )}

      {/* Polls List */}
      {!selectedPoll && (
        <div className="space-y-6 max-w-6xl mx-auto">
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-blue-800 bg-clip-text text-transparent">Active Polls</h2>
          </div>

          {pollsLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading polls...</p>
            </div>
          ) : polls.length === 0 ? (
            <Card className="bg-white/95 backdrop-blur-sm border border-gray-200 shadow-xl max-w-md mx-auto">
              <CardContent className="pt-12 pb-12">
                <div className="text-center text-gray-500">
                  <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Target className="h-8 w-8 text-gray-600" />
                  </div>
                  <p className="text-lg font-medium text-gray-700 mb-2">No polls created yet</p>
                  <p className="text-gray-500">Create your first poll to get started!</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-wrap justify-center gap-6">
              {polls.map((poll) => (
                <div key={poll.id} className="space-y-4 w-full max-w-md">
                  <PollCard
                    poll={poll}
                    onVoteSubmitted={handleVoteSubmitted}
                    onPollDeleted={handlePollDeleted}
                  />
                  <Button
                    onClick={() => setSelectedPoll(poll)}
                    variant="outline"
                    className="w-full h-12 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 font-semibold"
                  >
                    View Teams
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Team Management */}
      {selectedPoll && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-1">Teams for: {selectedPoll.title}</h2>
              <p className="text-sm text-gray-600">
                Created: {new Date(selectedPoll.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setSelectedPoll(null)}
              className="w-full sm:w-auto"
            >
              Close
            </Button>
          </div>
          <TeamManager
            teams={teams}
            onTeamsUpdate={handleTeamsUpdate}
            currentUser={currentUser}
            loading={teamsLoading}
          />
        </div>
      )}

    </div>
  )
}