import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

function authHeader() {
  const token = localStorage.getItem('authToken') || ''
  return token ? { Authorization: `Bearer ${token}` } : {}
}


// Fetch all posts
export const fetchPosts = createAsyncThunk('posts/list', async () => {
  const res = await fetch(`${API}/posts`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
})

// Fetch single post
export const fetchPost = createAsyncThunk('posts/get', async (id) => {
  const res = await fetch(`${API}/posts/${id}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
})

// Create post
export const createPost = createAsyncThunk('posts/create', async ({ title, content, author, authorId }) => {
  const res = await fetch(`${API}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ title, content, author, authorId })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
})

// Update post
export const updatePost = createAsyncThunk('posts/update', async ({ id, title, content }) => {
  const res = await fetch(`${API}/posts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ title, content })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
})

// Delete post
export const deletePost = createAsyncThunk('posts/delete', async (id) => {
  const res = await fetch(`${API}/posts/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  })
  if (!res.ok) throw new Error(await res.text())
  return id
})

// Comments thunks
export const fetchComments = createAsyncThunk('posts/comments/list', async (postId) => {
  const res = await fetch(`${API}/posts/${postId}/comments`)
  if (!res.ok) throw new Error(await res.text())
  return { postId, comments: await res.json() }
})

export const addComment = createAsyncThunk('posts/comments/add', async ({ postId, message }) => {
  const res = await fetch(`${API}/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ message })
  })
  if (!res.ok) throw new Error(await res.text())
  return { postId, comment: await res.json() }
})

// Likes
export const likePost = createAsyncThunk('posts/like', async (postId) => {
  const res = await fetch(`${API}/posts/${postId}/like`, { method: 'POST', headers: { ...authHeader() } })
  if (!res.ok) throw new Error(await res.text())
  const data = await res.json()
  return { postId, likes: data.likes }
})

export const unlikePost = createAsyncThunk('posts/unlike', async (postId) => {
  const res = await fetch(`${API}/posts/${postId}/unlike`, { method: 'POST', headers: { ...authHeader() } })
  if (!res.ok) throw new Error(await res.text())
  const data = await res.json()
  return { postId, likes: data.likes }
})

// Slice
const slice = createSlice({
  name: 'posts',
  initialState: { items: [], current: null, comments: {}, status: 'idle', error: '' },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchPosts.fulfilled, (state, action) => { state.items = action.payload })
      .addCase(fetchPost.fulfilled, (state, action) => { state.current = action.payload })
      .addCase(createPost.fulfilled, (state, action) => { state.items.unshift(action.payload) })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.items = state.items.map(p => p._id === action.payload._id ? action.payload : p)
        if (state.current && state.current._id === action.payload._id) state.current = action.payload
      })
      .addCase(deletePost.fulfilled, (state, action) => { state.items = state.items.filter(p => p._id !== action.payload) })
      .addCase(fetchComments.fulfilled, (state, action) => { state.comments[action.payload.postId] = action.payload.comments })
      .addCase(addComment.fulfilled, (state, action) => {
        const arr = state.comments[action.payload.postId] || []
        arr.push(action.payload.comment)
        state.comments[action.payload.postId] = arr
      })
  }
})

export default slice.reducer
