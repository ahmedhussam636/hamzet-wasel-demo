// import { Chip } from '@/components/kit'
// import { NativeSelect } from '@/components/ui/native-select'
// import { WORK_ARRANGEMENTS } from '@/lib/constants'
// import { cn } from '@/lib/utils'
// import { focusRing, jobsCountLabel } from './utils'

// const WORK_OPTIONS = [
//   { id: 'all', label: 'كل الأنظمة' },
//   ...Object.entries(WORK_ARRANGEMENTS).map(([id, label]) => ({ id, label })),
// ]

// // Heading, result count, work-arrangement chips and city select. total is null while the list loads.
// export function JobFilters({ work, city, cities, total, onWork, onCity, onClear }) {
//   const filtered = work !== 'all' || city !== 'all'
//   return (
//     <div className='grid gap-4 pt-3' role='region' aria-label='تصفية الوظائف'>
//       <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
//         {total !== null && (
//           <p className='text-[14px] text-[#595959]' aria-live='polite'>
//             {jobsCountLabel(total) ?? <><bdi className='tabular-nums'>{total}</bdi> {total <= 10 ? 'وظائف' : 'وظيفة'}</>}
//           </p>
//         )}
//       </div>

//       <div className='flex flex-wrap items-center justify-between gap-3'>
//         <div className='flex flex-wrap items-center gap-2' role='group' aria-label='نظام العمل'>
//           {WORK_OPTIONS.map(opt => (
//             <Chip key={opt.id} pressed={work === opt.id} onClick={() => onWork(opt.id)}>{opt.label}</Chip>
//           ))}
//         </div>

//         <div className='flex items-center gap-3'>
//           <NativeSelect
//             aria-label='تصفية حسب المدينة'
//             value={city}
//             onChange={e => onCity(e.target.value)}
//             wrapperClassName='w-40'
//           >
//             <option value='all'>كل المدن</option>
//             {cities.map(c => <option key={c.key || c.name} value={c.name}>{c.name}</option>)}
//           </NativeSelect>
//           {filtered && (
//             <button
//               type='button'
//               onClick={onClear}
//               className={cn('min-h-10 rounded-lg px-2 text-[14px] font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]', focusRing)}
//             >
//               إزالة التصفية
//             </button>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }
