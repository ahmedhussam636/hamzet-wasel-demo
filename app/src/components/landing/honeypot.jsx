// Spam trap: the API rejects submissions whose `website` field is filled.
// Kept off-screen, out of the tab order and hidden from assistive technology, so only bots fill it.
export function Honeypot({ value, onChange }) {
  return (
    <div aria-hidden='true' className='pointer-events-none absolute -start-[9999px] top-auto size-px overflow-hidden opacity-0'>
      <label>
        Website
        <input type='text' name='website' tabIndex={-1} autoComplete='off' value={value} onChange={e => onChange(e.target.value)} />
      </label>
    </div>
  )
}
