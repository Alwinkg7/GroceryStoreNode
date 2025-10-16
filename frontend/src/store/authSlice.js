import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const TOKEN_KEY = 'authToken'
const USER_KEY = 'authUser'

export const registerUser = createAsyncThunk('auth/register', async ({ name, email, password }) => {
  const res = await fetch(`${API}/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
})

export const loginUser = createAsyncThunk('auth/login', async ({ email, password }) => {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
})

const initialState = (() => {
  try {
    return {
      token: localStorage.getItem(TOKEN_KEY) || '',
      user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
      status: 'idle',
      error: ''
    }
  } catch {
    return { token: '', user: null, status: 'idle', error: '' }
  }
})()

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = ''
      state.user = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
  },
  extraReducers: builder => {
    builder
      .addCase(registerUser.pending, (s) => { s.status = 'loading'; s.error = '' })
      .addCase(registerUser.fulfilled, (s) => { s.status = 'succeeded' })
      .addCase(registerUser.rejected, (s, a) => { s.status = 'failed'; s.error = a.error.message || 'Register failed' })
      .addCase(loginUser.pending, (s) => { s.status = 'loading'; s.error = '' })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.status = 'succeeded'
        s.token = a.payload.token
        s.user = a.payload.user
        localStorage.setItem(TOKEN_KEY, s.token)
        localStorage.setItem(USER_KEY, JSON.stringify(s.user))
      })
      .addCase(loginUser.rejected, (s, a) => { s.status = 'failed'; s.error = a.error.message || 'Login failed' })
  }
})

export const { logout } = slice.actions
export default slice.reducer


