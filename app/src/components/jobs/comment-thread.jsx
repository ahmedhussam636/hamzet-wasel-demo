import { useState } from 'react'
import { AsyncState } from '@/components/async-state'
import { fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { UserAvatar } from '@/components/user-avatar'

function CommentItem({ comment }) {
  return (
    <li className={cn('flex items-start gap-3', comment.pending && 'opacity-60')} aria-busy={comment.pending || undefined}>
      <UserAvatar userId={comment.authorId} name={comment.authorName} className='size-8 text-[13px]' />
      <div className='min-w-0 flex-1 rounded-xl bg-[#172B2C]/4 px-3.5 py-2.5'>
        <p className='text-[14px] font-semibold text-[#172B2C]'>{comment.authorName}</p>
        <p className='whitespace-pre-line wrap-break-word text-[14px] leading-[1.7] text-[#172B2C]'>{comment.body}</p>
      </div>
    </li>
  )
}

// Comment list (loading / error / empty) plus the add-comment form. comments comes from useComments.
export function CommentThread({ comments, inputLabel }) {
  const [text, setText] = useState('')
  const { state, pending, busy, submit } = comments

  const onSubmit = async e => {
    e.preventDefault()
    const body = text
    if (!body.trim() || busy) return
    setText('')
    const ok = await submit(body)
    if (!ok) setText(body)
  }

  return (
    <div className='grid gap-3 border-t border-[#172B2C]/10 pt-4'>
      <AsyncState
        state={state}
        rows={1}
        loadingLabel='جارٍ تحميل التعليقات'
        isEmpty={list => !list?.length && pending.length === 0}
        empty={<p className='text-[14px] text-[#595959]'>لا توجد تعليقات بعد، كن أول من يعلّق</p>}
      >
        {list => (
          <ul className='grid gap-3'>
            {[...(list || []), ...pending].map(c => <CommentItem key={c.id} comment={c} />)}
          </ul>
        )}
      </AsyncState>
      <form className='flex gap-2' onSubmit={onSubmit}>
        <input
          aria-label={inputLabel}
          placeholder='اكتب تعليقك'
          value={text}
          maxLength={2000}
          onChange={e => setText(e.target.value)}
          className={cn(fieldClass, 'min-h-10 min-w-0 flex-1')}
        />
        <Button type='submit' disabled={busy || !text.trim()} className='h-10 px-4'>
          {busy ? 'جارٍ النشر…' : 'نشر التعليق'}
        </Button>
      </form>
    </div>
  )
}
