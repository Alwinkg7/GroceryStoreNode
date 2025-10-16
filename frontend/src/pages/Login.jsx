import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser } from '../store/authSlice'

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { status, error } = useSelector(s => s.auth)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) return

    try {
      await dispatch(loginUser({ email: email.trim(), password: password.trim() })).unwrap()
      navigate('/')
    } catch {}
  }

  return (
    <div className="container">
      <h2>Login</h2>
      <form onSubmit={handleSubmit} className="card">
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter your password"
        />

        <button className="btn" type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Logging in...' : 'Login'}
        </button>

        {error && <p className="error">{error}</p>}

        <p>If not signed up, click here: <Link to="/register">Register</Link></p>
      </form>
    </div>
  )
}
