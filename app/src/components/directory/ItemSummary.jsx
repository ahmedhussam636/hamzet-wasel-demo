import { TypeLabel } from './Badges'

// Type, start date, title and description of a directory item
export function ItemSummary({ item, extra }) {
  return (
    <div className='grid min-w-0 max-w-[65ch] gap-1.5'>
      <div className='flex flex-wrap items-center gap-2'>
        <TypeLabel type={item.type} />
        {item.type !== 'service' && item.startsAt && (
          <span className='text-[13px] text-[#595959]'>يبدأ في <bdi className='tabular-nums'>{item.startsAt}</bdi></span>
        )}
        {extra}
      </div>
      <h3 className='text-[17px] font-semibold leading-[1.5] text-[#172B2C]'>{item.title}</h3>
      {item.description && <p className='whitespace-pre-line text-[15px] leading-[1.7] text-[#595959]'>{item.description}</p>}
    </div>
  )
}
