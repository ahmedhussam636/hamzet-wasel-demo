import { useCallback, useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '@/lib/store'
import { useAction, useAsync } from '@/lib/async'
import { social as socialApi } from '@/lib/api/endpoints'
import { items } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { PageHeader } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { CommunitySidebar } from '@/components/communities/community-sidebar'
import { NewCommunityForm } from '@/components/communities/new-community-form'
import { PostComposer } from '@/components/communities/post-composer'
import { PostList } from '@/components/communities/post-list'
import { ReportDialog } from '@/components/communities/report-dialog'
import { POSTS_PAGE_SIZE, communityView, postView } from '@/components/communities/utils'

export default function Communities() {
  const { me } = useStore()
  const { run, isPending } = useAction()
  const [selectedId, setSelectedId] = useState('')
  const [followingOnly, setFollowingOnly] = useState(false)
  const [showNewCommunity, setShowNewCommunity] = useState(false)
  const [reportTarget, setReportTarget] = useState(null)

  const communities = useAsync(
    async () => items(await socialApi.communities()).map(communityView),
    [],
  )

  const posts = useAsync(
    async () => items(await socialApi.posts({
      communityId: selectedId || undefined,
      following: followingOnly || undefined,
      page: 1,
      pageSize: POSTS_PAGE_SIZE,
    })).map(p => postView(p, me?.user_id)),
    [selectedId, followingOnly, me?.user_id],
  )

  const patchCommunity = (id, fields) => communities.setData(list => (list || []).map(c => (c.id === id ? { ...c, ...fields } : c)))
  const { setData: setPosts } = posts
  const patchPost = useCallback((id, fields) => setPosts(list => (list || []).map(p => (p.id === id ? { ...p, ...fields } : p))), [setPosts])
  const removePost = useCallback(id => setPosts(list => (list || []).filter(p => p.id !== id)), [setPosts])

  // Optimistic join / leave, rolled back if the request fails
  const toggleJoin = async c => {
    const key = `join-${c.id}`
    if (isPending(key)) return
    patchCommunity(c.id, { joined: !c.joined })
    const res = await run(
      key,
      () => (c.joined ? socialApi.leave(c.id) : socialApi.join(c.id)),
      { success: c.joined ? 'غادرت المجتمع' : 'انضممت إلى المجتمع' },
    )
    if (!res.ok) patchCommunity(c.id, { joined: c.joined })
  }

  // The composer may target a community the caller has not joined yet: POST /social/posts requires membership
  const ensureJoined = async id => {
    const target = (communities.data || []).find(c => c.id === id)
    if (!target || target.joined) return true
    const res = await run(`join-${id}`, () => socialApi.join(id), { success: 'انضممت إلى المجتمع' })
    if (res.ok) patchCommunity(id, { joined: true })
    return res.ok
  }

  const selectCommunity = id => { setSelectedId(id); setFollowingOnly(false) }
  const canCreateCommunity = me?.role === 'admin'
  const canPost = me?.role !== 'admin'

  return (
    <div className='grid gap-6'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <PageHeader title='المجتمعات' description='تواصل مع المجتمعات، شارك تجربتك، وتابع الأعضاء' />
        {canCreateCommunity && (
          <Button type='button' aria-expanded={showNewCommunity} onClick={() => setShowNewCommunity(s => !s)}>
            <Plus className='size-4' aria-hidden='true' />
            إنشاء مجتمع
          </Button>
        )}
      </div>

      {showNewCommunity && (
        <NewCommunityForm
          onCancel={() => setShowNewCommunity(false)}
          onCreated={() => { setShowNewCommunity(false); communities.reload() }}
        />
      )}

      <div className='grid min-w-0 gap-5'>
        <CommunitySidebar
          communities={communities}
          selectedId={selectedId}
          followingOnly={followingOnly}
          onSelect={selectCommunity}
          onFollowing={() => { setSelectedId(''); setFollowingOnly(true) }}
          onToggleJoin={toggleJoin}
          isPending={isPending}
        />

        <section className='grid min-w-0 gap-5' aria-label='المنشورات'>
          {canPost && (
            <PostComposer
              communities={communities.data || []}
              defaultCommunityId={selectedId}
              ensureJoined={ensureJoined}
              onPosted={posts.reload}
              contextPosts={posts.data || []}
            />
          )}

          <AsyncState state={posts} empty='لا توجد منشورات بعد' isEmpty={d => !d?.length} loadingLabel='جارٍ تحميل المنشورات'>
            {list => <PostList posts={list} onPatch={patchPost} onRemove={removePost} onReport={setReportTarget} />}
          </AsyncState>
        </section>
      </div>

      <ReportDialog target={reportTarget} onClose={() => setReportTarget(null)} />
    </div>
  )
}
