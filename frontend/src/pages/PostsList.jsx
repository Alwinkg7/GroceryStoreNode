import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchPosts, deletePost, likePost, unlikePost } from '../store/postsSlice'

export default function PostsList() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items: posts } = useSelector(s => s.posts)
  const { user, token } = useSelector(s => s.auth)
  const [commentsCount, setCommentsCount] = useState({})

  // Fetch posts on mount
  useEffect(() => {
    dispatch(fetchPosts())
  }, [dispatch])

  // Fetch comments count for each post
  useEffect(() => {
    posts.forEach(async (p) => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/posts/${p._id}/comments`)
        if (!res.ok) return
        const data = await res.json()
        setCommentsCount(prev => ({ ...prev, [p._id]: data.length }))
      } catch (e) {
        console.error(e)
      }
    })
  }, [posts])

  const handleDelete = async (id) => {
    if (!confirm('Delete this post?')) return
    await dispatch(deletePost(id))
  }

  const handleLike = async (p) => {
    if (!user) return
    if (p.likes.includes(user.id)) await dispatch(unlikePost(p._id))
    else await dispatch(likePost(p._id))
  }

  return (
    <div className="container">
      <div className="row between">
        <h2>Posts</h2>
        {user && <button className="btn" onClick={() => navigate('/posts/new')}>New Post</button>}
      </div>

      {!posts.length && <p>No posts yet.</p>}

      <div className="grid">
        {posts.map(p => (
          <div key={p._id} className="card">
            <h3><Link to={`/posts/${p._id}`}>{p.title}</Link></h3>
            <p className="muted">
              by {p.name || 'Unknown'} • {new Date(p.createdAt).toLocaleString()}
            </p>
            <p>{p.content.slice(0, 140)}{p.content.length > 140 ? '…' : ''}</p>

            <div className="row gap" style={{ marginTop: '10px', alignItems: 'center' }}>
              <button className="btn small" onClick={() => handleLike(p)}>
                {p.likes.includes(user?.id) ? '❤️ Unlike' : '🤍 Like'} ({p.likes.length})
              </button>
              <span>{commentsCount[p._id] || 0} Comments</span>
            </div>

            {token && user && p.authorId === user.id && (
              <div className="row gap" style={{ marginTop: '10px' }}>
                <button className="btn" onClick={() => navigate(`/posts/${p._id}/edit`)}>Edit</button>
                <button className="btn" onClick={() => handleDelete(p._id)}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
