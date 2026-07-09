'use client'

import { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  User, Lock, Bell, Moon, Sun, Monitor, 
  Loader2, BadgeAlert, KeyRound, ShieldCheck, 
  Sparkles, Award, Flame, Timer
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { updateProfile, changePassword } from '@/actions/profile.actions'
import type { Profile } from '@/types/database.types'

interface SettingsClientProps {
  profile: Profile
}

export function SettingsClient({ profile }: SettingsClientProps) {
  const [profilePending, startProfileTransition] = useTransition()
  const [securityPending, startSecurityTransition] = useTransition()
  const { theme, setTheme } = useTheme()

  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '')
  
  // Custom mock state for notifications and integrations
  const [notifQuiz, setNotifQuiz] = useState(true)
  const [notifStreak, setNotifStreak] = useState(true)
  const [notifAI, setNotifAI] = useState(false)
  const [geminiApiKey, setGeminiApiKey] = useState('••••••••••••••••••••••••')
  const [isEditingKey, setIsEditingKey] = useState(false)

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('avatarUrl', avatarUrl)

    startProfileTransition(async () => {
      const res = await updateProfile(formData)
      if (res.error) {
        toast.error(res.error)
      } else {
        toast.success(res.message)
      }
    })
  }

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    startSecurityTransition(async () => {
      const res = await changePassword(formData)
      if (res.error) {
        toast.error(res.error)
      } else {
        toast.success(res.message)
        e.currentTarget.reset()
      }
    })
  }

  const handleUpdateApiKey = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const newKey = data.get('apiKey') as string
    if (newKey) {
      setGeminiApiKey(newKey.slice(0, 4) + '••••••••••••••••')
      setIsEditingKey(false)
      toast.success('Custom Gemini API Key updated (Mock)')
    }
  }

  const avatarPreselects = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account profile, security credentials, and AI preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* User Card (Static summary of stats) */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-zinc-200 dark:border-zinc-800 bg-card/50 overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-fuchsia-500/20 relative">
              <div className="absolute inset-0 bg-grid-white/5" />
            </div>
            <div className="px-6 pb-6 relative">
              <div className="flex justify-center -mt-12 mb-4">
                <Avatar className="w-24 h-24 border-4 border-background shadow-xl">
                  <AvatarImage src={avatarUrl} />
                  <AvatarFallback className="bg-zinc-800 text-white font-bold text-xl">
                    {profile.full_name?.slice(0, 2).toUpperCase() || 'US'}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="text-center space-y-1">
                <h3 className="font-bold text-lg">{profile.full_name || 'Anonymous User'}</h3>
                <p className="text-xs text-muted-foreground font-mono">{profile.email}</p>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 mt-2">
                  <Sparkles className="w-3 h-3" /> Level {profile.level} {profile.role === 'admin' ? '• Admin' : ''}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800/80 text-center">
                <div className="space-y-1">
                  <div className="flex justify-center text-amber-500">
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-extrabold">{profile.xp}</div>
                  <div className="text-[10px] uppercase text-muted-foreground">XP</div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-center text-rose-500">
                    <Flame className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="text-sm font-extrabold">{profile.streak_count}</div>
                  <div className="text-[10px] uppercase text-muted-foreground">Streak</div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-center text-indigo-500">
                    <Timer className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-extrabold">{Math.round(profile.total_study_time / 60)}h</div>
                  <div className="text-[10px] uppercase text-muted-foreground">Studied</div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Configurations (Settings Tabs) */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid grid-cols-4 bg-muted/60 max-w-md">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="w-4 h-4" /> Profile
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2">
                <Lock className="w-4 h-4" /> Security
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center gap-2">
                <Bell className="w-4 h-4" /> Alerts
              </TabsTrigger>
              <TabsTrigger value="ai" className="flex items-center gap-2">
                <KeyRound className="w-4 h-4" /> AI Keys
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card className="border-zinc-200 dark:border-zinc-800">
                <CardHeader>
                  <CardTitle>Profile Details</CardTitle>
                  <CardDescription>
                    Update your public screen name, account bio, and profile pictures.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="space-y-3">
                      <Label>Avatar Photo</Label>
                      <div className="flex items-center gap-4">
                        <Avatar className="w-16 h-16 border-2 border-muted">
                          <AvatarImage src={avatarUrl} />
                          <AvatarFallback className="text-lg">CO</AvatarFallback>
                        </Avatar>
                        <div className="space-y-2">
                          <p className="text-xs text-muted-foreground">Select one of our high-quality pre-made avatars:</p>
                          <div className="flex gap-2">
                            {avatarPreselects.map((url, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setAvatarUrl(url)}
                                className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all ${
                                  avatarUrl === url ? 'border-indigo-500 scale-110 shadow-md' : 'border-transparent opacity-80 hover:opacity-100'
                                }`}
                              >
                                <img src={url} className="w-full h-full object-cover" alt="avatar-preselect" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Or paste a custom avatar URL:</p>
                        <Input
                          value={avatarUrl}
                          onChange={(e) => setAvatarUrl(e.target.value)}
                          placeholder="https://example.com/your-image.png"
                          className="border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          defaultValue={profile.full_name || ''}
                          required
                          placeholder="Your Name"
                          className="border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email (Read-only)</Label>
                        <Input
                          disabled
                          value={profile.email}
                          className="bg-muted text-muted-foreground border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Biography</Label>
                      <Textarea
                        id="bio"
                        name="bio"
                        defaultValue={profile.bio || ''}
                        placeholder="Tell us about yourself (e.g. computer science student preparing for coding interviews)"
                        rows={4}
                        className="border-zinc-200 dark:border-zinc-800 resize-none"
                      />
                    </div>

                    <Button type="submit" disabled={profilePending} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                      {profilePending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving changes...
                        </>
                      ) : (
                        'Save Changes'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security">
              <Card className="border-zinc-200 dark:border-zinc-800">
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>
                    Ensure your account is secure by setting a complex password of at least 8 characters.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="password">New Password</Label>
                        <Input
                          id="password"
                          name="password"
                          type="password"
                          placeholder="••••••••"
                          required
                          className="border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                        <Input
                          id="confirmPassword"
                          name="confirmPassword"
                          type="password"
                          placeholder="••••••••"
                          required
                          className="border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                    </div>

                    <Button type="submit" disabled={securityPending} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                      {securityPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" /> Updating password...
                        </>
                      ) : (
                        'Change Password'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Extra Account Status card */}
              <Card className="border-zinc-200 dark:border-zinc-800 mt-6">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2 text-indigo-500">
                    <ShieldCheck className="w-5 h-5" /> Account Integrity
                  </CardTitle>
                  <CardDescription>
                    Verify status indicators of user authorization metrics.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800/50">
                    <span className="font-medium">Account Role:</span>
                    <span className="capitalize text-indigo-500 font-bold">{profile.role}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800/50">
                    <span className="font-medium">User Status:</span>
                    <span className="text-emerald-500 font-bold">Active & Confirmed</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="font-medium">Last Login Source:</span>
                    <span className="font-mono text-xs">Supabase Secure Auth Callback</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Alert Tab */}
            <TabsContent value="notifications">
              <Card className="border-zinc-200 dark:border-zinc-800">
                <CardHeader>
                  <CardTitle>In-App Alerts & Email Preferences</CardTitle>
                  <CardDescription>
                    Choose which notifications you wish to receive for daily tracking.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800/40">
                    <div className="space-y-0.5">
                      <h4 className="font-medium text-sm">Quiz Score Reports</h4>
                      <p className="text-xs text-muted-foreground">Receive instant popup logs when completing AI generated quizzes.</p>
                    </div>
                    <Switch checked={notifQuiz} onCheckedChange={setNotifQuiz} />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800/40">
                    <div className="space-y-0.5">
                      <h4 className="font-medium text-sm">Streak Reminders</h4>
                      <p className="text-xs text-muted-foreground">Remind me if I have not completed today&apos;s practice milestone.</p>
                    </div>
                    <Switch checked={notifStreak} onCheckedChange={setNotifStreak} />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800/40">
                    <div className="space-y-0.5">
                      <h4 className="font-medium text-sm">AI Agent System News</h4>
                      <p className="text-xs text-muted-foreground">Send updates on model optimizations or premium additions.</p>
                    </div>
                    <Switch checked={notifAI} onCheckedChange={setNotifAI} />
                  </div>

                  {/* Theme Section inside preferences tab */}
                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <h3 className="font-bold text-sm mb-4">Platform Themes</h3>
                    <div className="grid grid-cols-3 gap-3">
                      <Button
                        variant={theme === 'light' ? 'default' : 'outline'}
                        onClick={() => setTheme('light')}
                        className="flex items-center gap-2"
                      >
                        <Sun className="w-4 h-4" /> Light Mode
                      </Button>
                      <Button
                        variant={theme === 'dark' ? 'default' : 'outline'}
                        onClick={() => setTheme('dark')}
                        className="flex items-center gap-2"
                      >
                        <Moon className="w-4 h-4" /> Dark Mode
                      </Button>
                      <Button
                        variant={theme === 'system' ? 'default' : 'outline'}
                        onClick={() => setTheme('system')}
                        className="flex items-center gap-2"
                      >
                        <Monitor className="w-4 h-4" /> System Default
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* AI API Keys Tab */}
            <TabsContent value="ai">
              <Card className="border-zinc-200 dark:border-zinc-800">
                <CardHeader>
                  <CardTitle>AI Integration Keys</CardTitle>
                  <CardDescription>
                    By default, Cognify provides a free pooled Gemini model. You can override it with your own API key to bypass limits.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-indigo-500/5 border border-indigo-500/10 text-xs text-indigo-500 dark:text-indigo-400 flex items-start gap-2">
                    <BadgeAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>
                      Adding your own custom key enables direct calls to Gemini 1.5 Pro and Flash with higher rate ceilings. Keys are only used client-side or sent securely.
                    </span>
                  </div>

                  <div className="space-y-2">
                    <Label>Google Gemini API Key</Label>
                    {!isEditingKey ? (
                      <div className="flex gap-2">
                        <Input
                          readOnly
                          value={geminiApiKey}
                          type="password"
                          className="font-mono bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                        />
                        <Button variant="outline" onClick={() => setIsEditingKey(true)}>
                          Change Key
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleUpdateApiKey} className="flex gap-2">
                        <Input
                          name="apiKey"
                          placeholder="AIzaSy..."
                          type="text"
                          required
                          className="font-mono border-zinc-200 dark:border-zinc-800"
                        />
                        <Button type="submit">
                          Save
                        </Button>
                        <Button variant="ghost" type="button" onClick={() => setIsEditingKey(false)}>
                          Cancel
                        </Button>
                      </form>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
