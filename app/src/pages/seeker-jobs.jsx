import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Briefcase, RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import { useStore } from '@/lib/store'
import { useLookups } from '@/lib/lookups'
import { useAsync } from '@/lib/async'
import { feed as feedApi, jobs as jobsApi } from '@/lib/api/endpoints'
import { items, total } from '@/lib/api/normalize'
import { WORK_ARRANGEMENTS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { JobList } from '@/components/jobs/job-list'
import { PostComposer } from '@/components/jobs/post-composer'
import { PostList } from '@/components/jobs/post-list'
import { normalizeApplication, normalizeJob, normalizePost } from '@/components/jobs/utils'

const POSTS_BATCH = 10
const JOBS_BATCH = 8

const FEED_TABS = [
  { id: 'for-you', label: 'لك' },
  { id: 'following', label: 'المتابَعون' },
  { id: 'saved', label: 'المحفوظة' },
]

const TODAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
}).format(new Date())

// Seeker home: single continuous page (no pagination buttons), efficient IntersectionObserver
// infinite loading with strict in-flight locks, and optimistic uploading posts.
export default function SeekerJobs() {
  const { me, searchQuery } = useStore()
  const { cities } = useLookups()
  const [tab, setTab] = useState('for-you')
  const [filtersOpen, setFiltersOpen] = useState(false)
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

  const statusByJob = useMemo(
    () => new Map((appsState.data || []).map(a => [a.jobId, a.status])),
    [appsState.data],
  )

  const filteredPosts = useMemo(() => {
    if (tab === 'following') return posts.filter(p => p.followingAuthor)
    if (tab === 'saved') return posts.filter(p => p.saved)
    return posts
  }, [posts, tab])

  const activeFilterCount = (work !== 'all' ? 1 : 0) + (city !== 'all' ? 1 : 0)

  return (
    <section className='grid min-w-0 content-start gap-5' aria-label='نبضك اليومي والموجز'>
      {/* Feed Header: Eyebrow date + Large heading + Filter action */}
      <header className='grid gap-4'>
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <p className='text-[12px] font-medium text-ink-muted'>{TODAY_LABEL}</p>
            <h1 className='mt-1 text-[24px] font-semibold leading-snug text-ink'>نبضك اليومي</h1>
          </div>

          <button
            type='button'
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen(o => !o)}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-[13px] font-medium transition-colors',
              filtersOpen || activeFilterCount > 0
                ? 'border-brand/30 bg-mint text-brand'
                : 'border-ink/14 bg-surface text-ink hover:bg-sand',
            )}
          >
            <SlidersHorizontal className='size-4' strokeWidth={1.75} aria-hidden='true' />
            <span>تصفية</span>
            {activeFilterCount > 0 && (
              <span className='flex size-5 items-center justify-center rounded-full bg-brand-solid text-[12px] font-medium text-white tabular-nums'>
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Inline collapsible filter bar */}
        {filtersOpen && (
          <div className='grid gap-4 rounded-[14px] border border-ink/12 bg-surface p-4 shadow-[0_1px_3px_rgba(23,43,44,0.04)] sm:grid-cols-2'>
            <label className='grid gap-1.5 text-[13px] font-medium text-ink'>
              نظام العمل
              <select
                value={work}
                onChange={e => setWork(e.target.value)}
                className='h-10 rounded-xl border border-ink/16 bg-surface px-3 text-[14px] text-ink outline-none focus:border-brand'
              >
                <option value='all'>كل الأنظمة</option>
                {Object.entries(WORK_ARRANGEMENTS).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </label>
            <label className='grid gap-1.5 text-[13px] font-medium text-ink'>
              المدينة
              <select
                value={city}
                onChange={e => setCity(e.target.value)}
                className='h-10 rounded-xl border border-ink/16 bg-surface px-3 text-[14px] text-ink outline-none focus:border-brand'
              >
                <option value='all'>كل المدن</option>
                {cities.map(c => (
                  <option key={c.name || c} value={c.name || c}>{c.name || c}</option>
                ))}
              </select>
            </label>
            {activeFilterCount > 0 && (
              <div className='flex items-center justify-end sm:col-span-2'>
                <button
                  type='button'
                  onClick={() => { setWork('all'); setCity('all') }}
                  className='inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-medium text-brand transition-colors hover:bg-mint/60'
                >
                  <RotateCcw className='size-3.5' strokeWidth={1.75} aria-hidden='true' />
                  إعادة ضبط الفلاتر
                </button>
              </div>
            )}
          </div>
        )}

        {/* Active filter pills */}
        {activeFilterCount > 0 && !filtersOpen && (
          <div className='flex flex-wrap items-center gap-2'>
            {work !== 'all' && (
              <button
                type='button'
                onClick={() => setWork('all')}
                className='inline-flex items-center gap-1.5 rounded-lg border border-ink/12 bg-surface px-3 py-1 text-[13px] font-medium text-ink transition-colors hover:bg-sand'
              >
                <span>{WORK_ARRANGEMENTS[work] || work}</span>
                <X className='size-3.5 text-ink-muted' aria-hidden='true' />
              </button>
            )}
            {city !== 'all' && (
              <button
                type='button'
                onClick={() => setCity('all')}
                className='inline-flex items-center gap-1.5 rounded-lg border border-ink/12 bg-surface px-3 py-1 text-[13px] font-medium text-ink transition-colors hover:bg-sand'
              >
                <span>{city}</span>
                <X className='size-3.5 text-ink-muted' aria-hidden='true' />
              </button>
            )}
          </div>
        )}

        {/* Feed Tabs: For you / Following / Saved (Teal active text + Terracotta underline) */}
        <div role='tablist' aria-label='تصنيف الموجز' className='flex items-center gap-6 border-b border-ink/10'>
          {FEED_TABS.map(item => {
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type='button'
                role='tab'
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  'relative pb-2.5 text-[14px] transition-colors outline-none',
                  active
                    ? 'font-semibold text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:rounded-full after:bg-copper-solid'
                    : 'font-medium text-ink-muted hover:text-ink',
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </header>

      <PostComposer
        authorName={me?.display_name}
        contextPosts={posts}
        onOptimisticStart={draft => setPendingPosts(prev => [draft, ...prev])}
        onOptimisticFinish={tempId => setPendingPosts(prev => prev.filter(p => p.id !== tempId))}
        onPosted={() => loadPostsBatch(1, true)}
      />

      <PostList
        posts={filteredPosts}
        pendingPosts={pendingPosts}
        loading={postsLoading}
        loadingMore={postsLoadingMore}
        hasMore={tab === 'for-you' && postsHasMore}
        onLoadMore={loadMorePosts}
        search={searchQuery}
      />

      {tab === 'for-you' && (
        <div className='grid gap-4 pt-2'>
          <div className='flex items-center justify-between gap-3 border-b border-ink/10 pb-2.5'>
            <div className='flex items-center gap-2'>
              <span className='flex size-7 items-center justify-center rounded-lg bg-peach text-clay'>
                <Briefcase className='size-4' aria-hidden='true' />
              </span>
              <h2 className='text-[16px] font-semibold text-ink'>فرص عمل مهيأة لك</h2>
            </div>
            {typeof totalJobs === 'number' && totalJobs > 0 && (
              <span className='rounded-full bg-mint px-2.5 py-0.5 text-[12px] font-medium text-brand tabular-nums'>
                {totalJobs} فرصة
              </span>
            )}
          </div>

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
        </div>
      )}
    </section>
  )
}
