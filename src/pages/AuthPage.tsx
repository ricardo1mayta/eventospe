import { useState, type FormEvent } from 'react'
import { authService } from '../services/authService'
import { ApiError } from '../services/apiClient'
import type { AuthUserDto, UserRole } from '../types/api'

type AuthMode = 'login' | 'register' | 'forgot-password'
type AuthRoute = '/' | '/login' | '/registro' | '/olvide-password'

interface AuthPageProps {
  mode: AuthMode
  onNavigate: (path: AuthRoute) => void
  onAuthSuccess: (user: AuthUserDto) => void
}

type VerificationState = {
  verificationId: string
  email: string
}

const roleOptions: Array<{ value: UserRole; label: string }> = [
  { value: 'customer', label: 'Cliente' },
  { value: 'organizer', label: 'Organizador' },
]


const parseApiError = (error: unknown, fallback: string) => {
  if (error instanceof ApiError) {
    return `${error.message} (${error.code})`
  }

  return fallback
}

export function AuthPage({ mode, onNavigate, onAuthSuccess }: AuthPageProps) {
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    dni: '',
    email: '',
    password: '',
    role: 'customer' as UserRole,
  })
  const [forgotEmail, setForgotEmail] = useState('')
  const [registerVerification, setRegisterVerification] = useState<VerificationState | null>(null)
  const [registerCode, setRegisterCode] = useState('')
  const [forgotVerification, setForgotVerification] = useState<VerificationState | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

 

  const resetFeedback = () => {
    setErrorMessage('')
    setSuccessMessage('')
  }

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    resetFeedback()
    setIsSubmitting(true)

    try {
      const response = await authService.login(loginForm)
      setSuccessMessage('Ingreso exitoso. Redirigiendo al inicio.')
      onAuthSuccess(response.user)
      onNavigate('/')
    } catch (error) {
      setErrorMessage(parseApiError(error, 'No se pudo iniciar sesion.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    resetFeedback()
    setIsSubmitting(true)

    try {
      const response = await authService.register(registerForm)
      setRegisterVerification({
        verificationId: response.verificationId,
        email: response.email,
      })
      setSuccessMessage(`${response.message}. Ingresa el codigo para activar la cuenta.`)
    } catch (error) {
      setErrorMessage(parseApiError(error, 'No se pudo completar el registro.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerifyRegisterCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!registerVerification) {
      return
    }

    resetFeedback()
    setIsSubmitting(true)

    try {
      const response = await authService.verifyCode({
        verificationId: registerVerification.verificationId,
        code: registerCode,
      })
      setSuccessMessage('Correo verificado. Tu sesion ya esta activa.')
      onAuthSuccess(response.user)
      onNavigate('/')
    } catch (error) {
      setErrorMessage(parseApiError(error, 'No se pudo verificar el codigo.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleForgotSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    resetFeedback()
    setIsSubmitting(true)

    try {
      const response = await authService.sendCode({ email: forgotEmail })
      setForgotVerification({
        verificationId: response.verificationId,
        email: forgotEmail,
      })
      setSuccessMessage(
        `${response.message}. El contrato actual no expone un endpoint para cambiar la contrasena despues del codigo.`,
      )
    } catch (error) {
      setErrorMessage(parseApiError(error, 'No se pudo solicitar el codigo.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(4,169,250,0.18),_transparent_22%),linear-gradient(180deg,_#ffffff_0%,_#f4f9ff_58%,_#edf5ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className={`mx-auto ${mode === 'login' ? 'max-w-xl' : 'max-w-6xl'}`}>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mb-6 inline-flex rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-dark)] transition hover:bg-[rgba(1,90,242,0.05)]"
        >
          Volver al inicio
        </button>

        <div className={mode === 'login' ? 'flex justify-center' : 'grid gap-6 lg:grid-cols-[1.1fr_0.9fr]'}>
          

          <section className={`rounded-[32px] border border-[var(--line)] bg-[rgba(255,255,255,0.94)] p-6 shadow-xl shadow-[rgba(1,90,242,0.08)] sm:p-8 ${mode === 'login' ? 'w-full max-w-xl' : ''}`}>
            <div className="mb-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  mode === 'login'
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--line)] bg-white text-[var(--muted)] hover:text-[var(--color-primary)]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/registro')}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  mode === 'register'
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--line)] bg-white text-[var(--muted)] hover:text-[var(--color-primary)]'
                }`}
              >
                Registro
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/olvide-password')}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  mode === 'forgot-password'
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--line)] bg-white text-[var(--muted)] hover:text-[var(--color-primary)]'
                }`}
              >
                Olvide mi contrasena
              </button>
            </div>

            {errorMessage ? (
              <div className="mb-4 rounded-2xl border border-[rgba(208,41,19,0.18)] bg-[rgba(208,41,19,0.06)] px-4 py-3 text-sm text-[var(--color-accent-red)]">
                {errorMessage}
              </div>
            ) : null}

            {successMessage ? (
              <div className="mb-4 rounded-2xl border border-[rgba(1,90,242,0.16)] bg-[rgba(1,90,242,0.06)] px-4 py-3 text-sm text-[var(--color-primary-dark)]">
                {successMessage}
              </div>
            ) : null}

            {mode === 'login' ? (
              <form className="space-y-4" onSubmit={handleLoginSubmit}>
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-[var(--color-text-dark)]">Correo</span>
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(event) =>
                      setLoginForm((current) => ({ ...current, email: event.target.value }))
                    }
                    className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-[var(--color-text-dark)]">Contrasena</span>
                  <input
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={(event) =>
                      setLoginForm((current) => ({ ...current, password: event.target.value }))
                    }
                    className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                  />
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? 'Ingresando...' : 'Ingresar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/olvide-password')}
                    className="text-sm font-medium text-[var(--color-primary-dark)] transition hover:text-[var(--color-primary)]"
                  >
                    Olvide mi contrasena
                  </button>
                </div>
              </form>
            ) : null}

            {mode === 'register' ? (
              <div className="space-y-6">
                <form className="space-y-4" onSubmit={handleRegisterSubmit}>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-[var(--color-text-dark)]">Nombre</span>
                    <input
                      type="text"
                      required
                      value={registerForm.name}
                      onChange={(event) =>
                        setRegisterForm((current) => ({ ...current, name: event.target.value }))
                      }
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                    />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block space-y-2">
                      <span className="text-sm font-medium text-[var(--color-text-dark)]">DNI</span>
                      <input
                        type="text"
                        required
                        value={registerForm.dni}
                        onChange={(event) =>
                          setRegisterForm((current) => ({ ...current, dni: event.target.value }))
                        }
                        className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                      />
                    </label>
                    <label className="block space-y-2">
                      <span className="text-sm font-medium text-[var(--color-text-dark)]">Rol</span>
                      <select
                        value={registerForm.role}
                        onChange={(event) =>
                          setRegisterForm((current) => ({
                            ...current,
                            role: event.target.value as UserRole,
                          }))
                        }
                        className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                      >
                        {roleOptions.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-[var(--color-text-dark)]">Correo</span>
                    <input
                      type="email"
                      required
                      value={registerForm.email}
                      onChange={(event) =>
                        setRegisterForm((current) => ({ ...current, email: event.target.value }))
                      }
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-[var(--color-text-dark)]">Contrasena</span>
                    <input
                      type="password"
                      required
                      value={registerForm.password}
                      onChange={(event) =>
                        setRegisterForm((current) => ({
                          ...current,
                          password: event.target.value,
                        }))
                      }
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? 'Registrando...' : 'Crear cuenta'}
                  </button>
                </form>

                {registerVerification ? (
                  <form
                    className="rounded-[24px] border border-[rgba(1,90,242,0.14)] bg-[rgba(1,90,242,0.05)] p-4"
                    onSubmit={handleVerifyRegisterCode}
                  >
                    <p className="text-sm font-medium text-[var(--color-text-dark)]">
                      Verifica el correo enviado a {registerVerification.email}
                    </p>
                    <label className="mt-3 block space-y-2">
                      <span className="text-sm text-[var(--muted)]">Codigo</span>
                      <input
                        type="text"
                        required
                        value={registerCode}
                        onChange={(event) => setRegisterCode(event.target.value)}
                        className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="mt-4 rounded-2xl bg-[var(--bg-deep)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-dark)] transition hover:bg-[rgba(1,90,242,0.12)] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isSubmitting ? 'Verificando...' : 'Verificar codigo'}
                    </button>
                  </form>
                ) : null}
              </div>
            ) : null}

            {mode === 'forgot-password' ? (
              <div className="space-y-5">
                <form className="space-y-4" onSubmit={handleForgotSubmit}>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-[var(--color-text-dark)]">
                      Correo de la cuenta
                    </span>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(event) => setForgotEmail(event.target.value)}
                      className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--color-text-dark)] outline-none transition focus:border-[rgba(1,90,242,0.35)]"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-2xl bg-[linear-gradient(135deg,_#015AF2_0%,_#04A9FA_100%)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? 'Enviando codigo...' : 'Enviar codigo'}
                  </button>
                </form>

                {forgotVerification ? (
                  <div className="rounded-[24px] border border-[rgba(231,220,23,0.28)] bg-[rgba(231,220,23,0.12)] p-4 text-sm leading-6 text-[var(--color-text-dark)]">
                    Se envio un codigo a {forgotVerification.email}. El frontend ya cubre este paso, pero el contrato backend todavia no ofrece el endpoint final para actualizar la contrasena.
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  )
}
