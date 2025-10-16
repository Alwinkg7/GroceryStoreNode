import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { createPost, fetchPost, updatePost } from '../store/postsSlice'

export default function PostForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [error, setError] = useState("")
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // Get user info from Redux or fallback to localStorage
  const { token, user } = useSelector(s => s.auth)
  const localUser = JSON.parse(localStorage.getItem('authUser') || '{}')

  useEffect(() => {
    if (isEdit) {
      dispatch(fetchPost(id)).unwrap()
        .then(p => {
          setTitle(p.title)
          setContent(p.content)
        })
        .catch(e => setError(e.message))
    }
  }, [id, isEdit, dispatch])

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      setError("")
      const payload = { 
        title, 
        content, 
        author: user?.name || localUser?.name || "Unknown", 
        authorId: user?.id || localUser?.id
      }

      if (isEdit) await dispatch(updatePost({ id, ...payload }))
      else await dispatch(createPost(payload))

      navigate('/')
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="container">
      <h2>{isEdit ? 'Edit Post' : 'New Post'}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="card">
        <label>Title</label>
        <input value={title} onChange={e => setTitle(e.target.value)} required />
        <label>Content</label>
        <textarea value={content} onChange={e => setContent(e.target.value)} rows={8} required />
        <button className="btn" type="submit" disabled={!token}>{isEdit ? 'Update' : 'Create'}</button>
      </form>
    </div>
  )
}
