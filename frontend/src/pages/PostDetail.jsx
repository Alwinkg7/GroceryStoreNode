import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchPost, fetchComments } from '../store/postsSlice'
import CommentForm from './CommentForm'

export default function PostDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { current: post, comments } = useSelector(s => s.posts)
  const [commentList, setCommentList] = useState([])

  useEffect(() => {
    dispatch(fetchPost(id))
    dispatch(fetchComments(id))
  }, [id, dispatch])

  useEffect(() => {
    if (comments[id]) setCommentList(comments[id])
  }, [comments, id])

  return (
    <div className="container">
      {post && (
        <>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
          <p>by {post.author || 'Unknown'}</p>

          <h3>Comments ({commentList.length})</h3>
          <ul>
            {commentList.map(c => (
              <li key={c._id}>{c.message} <span className="muted">- {c.userId}</span></li>
            ))}
          </ul>

          <CommentForm postId={id} onCommentAdded={() => dispatch(fetchComments(id))} />
        </>
      )}
    </div>
  )
}
