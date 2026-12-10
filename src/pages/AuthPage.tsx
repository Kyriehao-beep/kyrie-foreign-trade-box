import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { useMembership } from '../features/membership/MembershipContext'
import { TRIAL_DAYS, WECHAT_ID } from '../features/membership/staticConfig'
import { useI18n } from '../i18n'
import { pricingVars } from '../i18n/pricing'

export function AuthPage() {
  const { t } = useI18n()
  const vars = pricingVars(t)
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [contact, setContact] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [supportContact, setSupportContact] = useState('')
  const { snapshot, loading, login, register, changePassword } = useMembership()

  useEffect(() => {
    setSupportContact(WECHAT_ID)
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setMessage('')
    setFormError('')
    try {
      if (mode === 'register') {
        await register({ username, password, contact })
        setMessage(t('auth.registerSuccess', { days: TRIAL_DAYS }))
      } else {
        await login({ username, password })
        setMessage(t('auth.loginSuccess'))
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t('auth.actionFailed'))
    }
  }

  if (snapshot.user) {
    async function submitPassword(event: FormEvent) {
      event.preventDefault()
      setMessage(''); setFormError('')
      try { await changePassword({ currentPassword, newPassword }); setCurrentPassword(''); setNewPassword(''); setMessage(t('auth.passwordUpdated')) } catch (error) { setFormError(error instanceof Error ? error.message : t('auth.passwordUpdateFailed')) }
    }
    return (
      <main className="mx-auto grid min-h-[65vh] max-w-xl place-items-center px-5 py-16">
        <Card className="w-full text-center">
          <CardContent className="p-8 sm:p-10">
            <ShieldCheck aria-hidden="true" className="mx-auto h-10 w-10 text-brand-600" />
            <h1 className="mt-5 text-2xl font-semibold">{t('auth.loggedInTitle', { username: snapshot.user.username })}</h1>
            <p className="mt-3 text-sm text-slate-600">{t('auth.loggedInDesc')}</p>
            {snapshot.user.passwordResetRequired ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-800">{t('auth.resetRequired')}</p> : null}
            <form className="mt-6 space-y-4 text-start" onSubmit={submitPassword}><label className="block text-sm font-medium">{t('auth.currentPassword')}<Input className="mt-2" name="currentPassword" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" minLength={8} required /></label><label className="block text-sm font-medium">{t('auth.newPassword')}<Input className="mt-2" name="newPassword" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required /></label>{formError ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{formError}</p> : null}<Button className="w-full" type="submit" disabled={loading}>{t('auth.updatePassword')}</Button></form>
            {message ? <p className="mt-4 text-sm font-medium text-brand-700" role="status">{message}</p> : null}
            {!snapshot.user.passwordResetRequired ? <Button asChild variant="outline" className="mt-4"><Link to="/documents">{t('auth.goDocuments')}</Link></Button> : null}
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[1fr_480px] lg:items-center lg:px-8 lg:py-20">
      <section>
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700"><ShieldCheck aria-hidden="true" className="h-4 w-4" />{t('auth.badge')}</span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">{mode === 'register' ? t('auth.titleRegister', vars) : t('auth.titleLogin')}</h1>
        <p className="mt-5 max-w-2xl leading-7 text-slate-600">{t('auth.desc')}</p>
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">{mode === 'register' ? <UserPlus aria-hidden="true" className="h-6 w-6 text-brand-600" /> : <KeyRound aria-hidden="true" className="h-6 w-6 text-brand-600" />}<div><h2 className="text-xl font-semibold">{mode === 'register' ? t('auth.cardRegister') : t('auth.cardLogin')}</h2><p className="text-sm text-slate-500">{mode === 'register' ? t('auth.cardDescRegister') : t('auth.cardDescLogin')}</p></div></div>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <label className="block text-sm font-medium">{t('auth.username')}<Input className="mt-2" name="username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" spellCheck={false} minLength={4} maxLength={32} required placeholder={t('auth.usernamePlaceholder')} /></label>
            <label className="block text-sm font-medium">{t('auth.password')}<Input className="mt-2" name="password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={8} maxLength={128} required placeholder={t('auth.passwordPlaceholder')} /></label>
            {mode === 'register' ? <label className="block text-sm font-medium">{t('auth.contact')}<Input className="mt-2" name="contact" value={contact} onChange={(event) => setContact(event.target.value)} autoComplete="tel" minLength={2} maxLength={64} required placeholder={t('auth.contactPlaceholder')} /></label> : null}
            {formError ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{formError}</p> : null}
            {message ? <p className="rounded-xl bg-brand-50 p-3 text-sm font-medium text-brand-700" role="status">{message}</p> : null}
            <Button className="w-full" disabled={loading} type="submit">{loading ? t('auth.processing') : mode === 'register' ? t('auth.submitRegister') : t('auth.submitLogin')}</Button>
          </form>
          <Button variant="ghost" className="mt-3 w-full" type="button" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setFormError(''); setMessage('') }}>{mode === 'register' ? t('auth.toLogin') : t('auth.toRegister')}</Button>
          {mode === 'login' ? <p className="mt-3 text-center text-xs leading-5 text-slate-500">{t('auth.forgot', { support: supportContact ? t('auth.forgotSupport', { contact: supportContact }) : '' })}</p> : null}
        </CardContent>
      </Card>
    </main>
  )
}
