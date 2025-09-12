'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Team, TeamMember } from '@/lib/teamDistribution'
import { Users, Target, Shirt } from 'lucide-react'

interface TeamDisplayProps {
  teams: Team[]
  onRegenerate?: () => void
}

export function TeamDisplay({ teams, onRegenerate }: TeamDisplayProps) {
  const getPositionColor = (position: string) => {
    switch (position) {
      case 'goalkeeper': return 'bg-red-100 text-red-800'
      case 'defender': return 'bg-blue-100 text-blue-800'
      case 'midfielder': return 'bg-green-100 text-green-800'
      case 'forward': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSkillColor = (skill: string) => {
    switch (skill) {
      case 'advanced': return 'bg-purple-100 text-purple-800'
      case 'intermediate': return 'bg-orange-100 text-orange-800'
      case 'beginner': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
            <Users className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-blue-800 bg-clip-text text-transparent">Team Distribution</h2>
        </div>
        {onRegenerate && (
          <Button
            onClick={onRegenerate}
            variant="outline"
            size="sm"
            className="border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 font-semibold"
          >
            Regenerate Teams
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teams.map((team, index) => (
          <Card key={team.id} className="w-full bg-white/95 backdrop-blur-sm border border-gray-200 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                    <Shirt className="h-4 w-4 text-white" />
                  </div>
                  {team.name}
                </CardTitle>
                <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 font-semibold">
                  {team.players.length} players
                </Badge>
              </div>
              <CardDescription className="text-gray-600 font-medium">
                Formation: {team.formation}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {team.players.map((player, playerIndex) => (
                  <div key={player.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-200">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                        {playerIndex + 1}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{player.name}</div>
                        <div className="text-sm text-gray-500">{player.email}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={`${getPositionColor(player.position)} font-medium px-3 py-1`}>
                        {player.position}
                      </Badge>
                      <Badge className={`${getSkillColor(player.skill_level)} font-medium px-3 py-1`}>
                        {player.skill_level}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {teams.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-gray-500">
              <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium mb-2">Teams cannot be formed yet</p>
              <p className="text-sm">Need at least 10 players (5 per team) and 2 goalkeepers to generate teams.</p>
              <p className="text-sm mt-2">Current votes: Check the poll above to see how many people have voted.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
