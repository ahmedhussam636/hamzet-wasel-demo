import { useState } from 'react'
import { cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { InquiryForm } from './InquiryForm'
import { ItemSummary } from './ItemSummary'
import { OrgHeader } from './OrgHeader'

// One approved association and the items it published, each with an "ask" form
export function OrgGroupCard({ group, isPending, onInquire }) {
  const [openItem, setOpenItem] = useState(null)
  const headingId = `org-${group.id}`

  return (
    <article aria-labelledby={headingId} className={`${cardClass} overflow-hidden`}>
      <OrgHeader id={headingId} org={group} />
      <ul className='divide-y divide-[#172B2C]/10'>
        {group.items.map(it => {
          const isOpen = openItem === it.id
          return (
            <li key={it.id} className='grid gap-3 p-6'>
              <div className='flex flex-wrap items-start justify-between gap-4'>
                <ItemSummary item={it} />
                {!isOpen && (
                  <Button variant='outline' className='h-10 px-4 text-[14px]' onClick={() => setOpenItem(it.id)}>
                    اسأل الجمعية
                  </Button>
                )}
              </div>
              {isOpen && (
                <InquiryForm
                  item={it}
                  pending={isPending(`inq:${it.id}`)}
                  onCancel={() => setOpenItem(null)}
                  onSend={async (subject, body) => {
                    const ok = await onInquire(it, subject, body)
                    if (ok) setOpenItem(null)
                    return ok
                  }}
                />
              )}
            </li>
          )
        })}
      </ul>
    </article>
  )
}
