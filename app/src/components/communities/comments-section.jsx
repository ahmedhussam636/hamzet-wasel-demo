import { Flag } from 'lucide-react'
import { social as socialApi } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items, pick } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { UserAvatar } from '@/components/user-avatar'
import { CommentForm } from './comment-form'
import { commentView } from './utils'

// Comments are not part of the timeline DTO: GET /social/posts/{id} returns { post, comments }.
// Mounted only when the reader opens the comments of a post.
export function CommentsSection({ postId, inputId, onAdded, onReport }) {
  const state = useAsync(
    async () => items(pick(await socialApi.post(postId), 'comments')).map(commentView),
    [postId],
  )

  const added = dto => {
    state.setData(list => [...(list || []), commentView(dto || {})])
    onAdded()
  }

  return (
    <div className='grid gap-3'>
      <AsyncState state={state} empty={null} isEmpty={d => !d?.length} loadingLabel='جارٍ تحميل التعليقات' rows={1}>
        {list => (
          <ul className='grid gap-2 rounded-xl bg-[#FAF6F2] p-3' aria-label='التعليقات'>
            {list.map((cm, i) => (
              <li key={cm.id || i} className='flex items-start justify-between gap-2 text-[14px]'>
                <div className='flex min-w-0 items-start gap-2'>
                  <UserAvatar userId={cm.authorId} name={cm.authorName} className='size-8 text-[13px]' />
                  <p className='min-w-0 pt-1'>
                    <span className='font-semibold text-[#172B2C]'>{cm.authorName}: </span>
                    <span className='text-[#595959]'>{cm.body}</span>
                  </p>
                </div>
                {cm.id && (
                  <button
                    type='button'
                    onClick={() => onReport({ kind: 'comment', id: cm.id })}
                    aria-label={`إبلاغ عن تعليق ${cm.authorName}`}
                    className='shrink-0 rounded-md p-1 text-[#595959] transition-colors hover:bg-[#172B2C]/6 hover:text-[#D93E39]'
                  >
                    <Flag className='size-3.5' aria-hidden='true' />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </AsyncState>
      <CommentForm postId={postId} inputId={inputId} onAdded={added} />
    </div>
  )
}
