import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@/lib/store'
import { useLookups } from '@/lib/lookups'
import { useAsync } from '@/lib/async'
import { feed as feedApi, jobs as jobsApi } from '@/lib/api/endpoints'
import { items, total } from '@/lib/api/normalize'
import { FollowSuggestions } from '@/components/jobs/follow-suggestions'
import { JobFilters } from '@/components/jobs/job-filters'
import { JobList } from '@/components/jobs/job-list'
import { PostComposer } from '@/components/jobs/post-composer'
import { PostList } from '@/components/jobs/post-list'
import { normalizeApplication, normalizeJob, normalizePost } from '@/components/jobs/utils'

const POSTS_BATCH = 10
const JOBS_BATCH = 8

// Seeker home: single continuous page (no pagination buttons), efficient IntersectionObserver
// infinite loading with strict in-flight locks, and optimistic uploading posts.
export default function SeekerJobs() {
  const { me, searchQuery } = useStore()
  const { cities } = useLookups()
  const [work, setWork] = useState('all')
  const [city, setCity] = useState('all')

  // Optimistic uploading posts (low opacity + unclickable + loading bar until upload finishes)
  const [pendingPosts, setPendingPosts] = useState([])

  // Incremental posts feed state (single request per batch, no duplicate bursts)
  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [postsLoadingMore, setPostsLoadingMore] = useState(false)
  const [postsHasMore, setPostsHasMore] = useState(true)
  const postsPageRef = useRef(1)
  const postsBusyRef = useRef(false)

  const loadPostsBatch = useCallback(async (pageNum, replace = false) => {
    if (postsBusyRef.current) return
    postsBusyRef.current = true
    if (replace) setPostsLoading(true)
    else setPostsLoadingMore(true)
    try {
      const res = await feedApi.posts({ page: pageNum, limit: POSTS_BATCH })
      const batch = items(res).map(normalizePost).filter(p => p.id)
      const totalCount = total(res)
      setPosts(prev => {
        if (replace) return batch
        const seen = new Set(prev.map(x => x.id))
        return [...prev, ...batch.filter(x => !seen.has(x.id))]
      })
      postsPageRef.current = pageNum
      setPostsHasMore(batch.length >= POSTS_BATCH && (!totalCount || pageNum * POSTS_BATCH < totalCount))
    } catch {
      setPostsHasMore(false)
    } finally {
      postsBusyRef.current = false
      setPostsLoading(false)
      setPostsLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    loadPostsBatch(1, true)
  }, [loadPostsBatch])

  const loadMorePosts = useCallback(() => {
    if (!postsHasMore || postsBusyRef.current) return
    loadPostsBatch(postsPageRef.current + 1, false)
  }, [postsHasMore, loadPostsBatch])

  // Incremental jobs feed state (resets cleanly whenever search or filter changes)
  const [jobs, setJobs] = useState([])
  const [totalJobs, setTotalJobs] = useState(null)
  const [jobsLoading, setJobsLoading] = useState(true)
  const [jobsLoadingMore, setJobsLoadingMore] = useState(false)
  const [jobsHasMore, setJobsHasMore] = useState(true)
  const jobsPageRef = useRef(1)
  const jobsBusyRef = useRef(false)
  const jobsFilterIdRef = useRef(0)

  const loadJobsBatch = useCallback(async (pageNum, replace = false) => {
    if (jobsBusyRef.current && !replace) return
    const runId = replace ? ++jobsFilterIdRef.current : jobsFilterIdRef.current
    jobsBusyRef.current = true
    if (replace) setJobsLoading(true)
    else setJobsLoadingMore(true)
    try {
      const res = await jobsApi.list({
        q: searchQuery.trim() || undefined,
        workArrangement: work !== 'all' ? work : undefined,
        location: city !== 'all' ? city : undefined,
        page: pageNum,
        pageSize: JOBS_BATCH,
      })
      if (runId !== jobsFilterIdRef.current) return
      const batch = items(res).map(normalizeJob).filter(j => j.id)
      const count = total(res)
      setTotalJobs(count)
      setJobs(prev => {
        if (replace) return batch
        const seen = new Set(prev.map(x => x.id))
        return [...prev, ...batch.filter(x => !seen.has(x.id))]
      })
      jobsPageRef.current = pageNum
      setJobsHasMore(batch.length >= JOBS_BATCH && pageNum * JOBS_BATCH < count)
    } catch {
      if (runId === jobsFilterIdRef.current) setJobsHasMore(false)
    } finally {
      if (runId === jobsFilterIdRef.current) {
        jobsBusyRef.current = false
        setJobsLoading(false)
        setJobsLoadingMore(false)
      }
    }
  }, [searchQuery, work, city])

  useEffect(() => {
    const timer = setTimeout(() => loadJobsBatch(1, true), searchQuery.trim() ? 250 : 0)
    return () => clearTimeout(timer)
  }, [loadJobsBatch, searchQuery])

  const loadMoreJobs = useCallback(() => {
    if (!jobsHasMore || jobsBusyRef.current) return
    loadJobsBatch(jobsPageRef.current + 1, false)
  }, [jobsHasMore, loadJobsBatch])

  const appsState = useAsync(async () => items(await feedApi.myApplications()).map(normalizeApplication), [])
  const suggestionsState = useAsync(async () => items(await feedApi.followSuggestions(5)), [])

  const statusByJob = useMemo(
    () => new Map((appsState.data || []).map(a => [a.jobId, a.status])),
    [appsState.data],
  )

  return (
    <div className='grid gap-7 xl:grid-cols-[minmax(0,1fr)_288px]'>
      <section className='grid min-w-0 content-start gap-5' aria-label='الموجز والوظائف'>
        <PostComposer
          authorName={me?.display_name}
          onOptimisticStart={draft => setPendingPosts(prev => [draft, ...prev])}
          onOptimisticFinish={tempId => setPendingPosts(prev => prev.filter(p => p.id !== tempId))}
          onPosted={() => loadPostsBatch(1, true)}
        />

        <PostList
          posts={posts}
          pendingPosts={pendingPosts}
          loading={postsLoading}
          loadingMore={postsLoadingMore}
          hasMore={postsHasMore}
          onLoadMore={loadMorePosts}
          search={searchQuery}
        />

        <JobFilters
          work={work}
          city={city}
          cities={cities}
          total={totalJobs}
          onWork={setWork}
          onCity={setCity}
          onClear={() => { setWork('all'); setCity('all') }}
        />

        <JobList
          jobs={jobs}
          loading={jobsLoading}
          loadingMore={jobsLoadingMore}
          hasMore={jobsHasMore}
          onLoadMore={loadMoreJobs}
          statusByJob={statusByJob}
          filtered={work !== 'all' || city !== 'all'}
          onApplied={() => { appsState.reload(); loadJobsBatch(1, true) }}
        />
      </section>

      <FollowSuggestions state={suggestionsState} />
    </div>
  )
}
