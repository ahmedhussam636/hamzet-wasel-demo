import { useState } from 'react'
import { AsyncState } from '@/components/async-state'
import { Alert, ProgressBar, Radio, cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { volunteer } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { cn } from '@/lib/utils'

// Awareness quiz. Questions come without answers (GET /me/training/quiz); the server grades.
export function TrainingQuiz({ state, onPassed }) {
  const { run, isPending } = useAction()
  const [answers, setAnswers] = useState({})
  const [wrong, setWrong] = useState(() => new Set())
  const [error, setError] = useState('')
  const pending = isPending('quiz')

  const submit = async (e, questions) => {
    e.preventDefault()
    if (pending) return
    if (questions.some(q => answers[q.questionId] === undefined)) return setError('أجب عن كل الأسئلة قبل الإرسال')
    setError('')
    const body = questions.map(q => ({ questionId: q.questionId, optionIndex: answers[q.questionId] }))
    const res = await run('quiz', () => volunteer.submitQuiz(body), { onError: msg => setError(msg) })
    if (!res.ok) return
    const result = res.data || {}
    if (result.passed) {
      onPassed()
      return
    }
    const failed = (Array.isArray(result.questions) ? result.questions : []).filter(q => !q.correct).map(q => q.questionId)
    setWrong(new Set(failed))
    setError(`بعض الإجابات غير صحيحة${typeof result.correctCount === 'number' ? ` (أصبت ${result.correctCount} من ${result.totalQuestions})` : ''}. راجع الأسئلة المحددة وأعد الإرسال لاجتياز الاختبار التوعوي`)
  }

  return (
    <AsyncState state={state} rows={2} loadingLabel='جاري تحميل الاختبار التوعوي' isEmpty={d => !Array.isArray(d) || d.length === 0} empty={null}>
      {questions => {
        const answered = questions.filter(q => answers[q.questionId] !== undefined).length
        return (
          <form className={`${cardClass} grid gap-5 p-5 sm:p-6`} aria-labelledby='training-title' onSubmit={e => submit(e, questions)} noValidate>
            <div className='grid gap-3'>
              <div>
                <h2 id='training-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>الاختبار التوعوي للتعامل المحترم</h2>
                <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>أجب عن الأسئلة التالية قبل تقديم عروض المساعدة</p>
              </div>
              <ProgressBar label='تقدم الأسئلة' value={(answered / questions.length) * 100} />
            </div>
            {questions.map((q, qi) => {
              const isWrong = wrong.has(q.questionId)
              return (
                <fieldset key={q.questionId || qi} className={cn('grid gap-2 rounded-xl border p-4', isWrong ? 'border-[#D93E39]/50' : 'border-[#172B2C]/10')} aria-invalid={isWrong || undefined}>
                  <legend className='px-1 text-[15px] font-semibold text-[#172B2C]'>{q.question}</legend>
                  {(q.options || []).map((opt, idx) => (
                    <Radio
                      key={idx}
                      id={`q-${qi}-${idx}`}
                      name={`q-${qi}`}
                      checked={answers[q.questionId] === idx}
                      onChange={() => {
                        setAnswers(a => ({ ...a, [q.questionId]: idx }))
                        setWrong(w => { const n = new Set(w); n.delete(q.questionId); return n })
                        setError('')
                      }}
                      label={opt}
                    />
                  ))}
                  {isWrong && <p className='text-[13px] text-[#D93E39]'>إجابة هذا السؤال غير صحيحة</p>}
                </fieldset>
              )
            })}
            {error && <Alert tone='error'>{error}</Alert>}
            <div><Button type='submit' size='lg' loading={pending}>إرسال الإجابات</Button></div>
          </form>
        )
      }}
    </AsyncState>
  )
}
