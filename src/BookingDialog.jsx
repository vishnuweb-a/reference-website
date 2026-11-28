import React, { useLayoutEffect, useRef, useState } from 'react'
import { Dialog } from 'radix-ui'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import gsap from 'gsap'
import { DAYS_AHEAD, addDays, getAvailability, todayIST, weekday } from './booking-data.js'

const asDate = key => new Date(key + 'T00:00:00Z')
const formatDate = (key, options) => asDate(key).toLocaleDateString('en-IN', { timeZone: 'UTC', ...options })
const fullDate = key => formatDate(key, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const formatTime = time => { const [h, m] = time.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }
const shiftMonth = (month, n) => { const d = asDate(month + '-01'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7) }
const greenButton = 'pill pill-green inline-flex items-center justify-center'
const weekdays =['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function monthCells(month) {
  const [y, m] = month.split('-').map(Number)
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return [...Array(weekday(month + '-01')).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)]
}

// Lives inside the dialog portal, so it unmounts on close and every open starts a fresh demo.
function BookingFlow({ onCloseAutoFocus }) {
  const [today] = useState(todayIST)
  const [days] = useState(() => getAvailability(today))
  const [month, setMonth] = useState(today.slice(0, 7))
  const [date, setDate] = useState(null)
  const [time, setTime] = useState(null)
  const [step, setStep] = useState('pick')
  const panel = useRef(null)
  const firstStep = useRef(true)
  const lastMonth = addDays(today, DAYS_AHEAD).slice(0, 7)

  useLayoutEffect(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      // opacity, not autoAlpha: visibility:hidden would stop Radix moving focus into the dialog
      gsap.from(panel.current, { y: 18, opacity: 0, duration: .4, ease: 'power2.out', clearProps: 'transform,opacity' })
    })
    return () => motion.revert()
  }, [])

  useLayoutEffect(() => {
    if (firstStep.current) { firstStep.current = false; return }
    panel.current.querySelector('[data-step-title]')?.focus()
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.booking-step > *', { y: 10, opacity: 0, duration: .3, stagger: .04, ease: 'power2.out', clearProps: 'transform,opacity' })
    }, panel)
    return () => motion.revert()
  }, [step])

  function pickDate(key) {
    setDate(key)
    setTime(null)
  }

  const day = date && days[date]
  const selection = date && time && <dl className="booking-summary"><div><dt>Date</dt><dd>{fullDate(date)}</dd></div><div><dt>Time</dt><dd>{formatTime(time)} IST</dd></div></dl>

  return <Dialog.Content ref={panel} className="booking" onCloseAutoFocus={onCloseAutoFocus}>
    <div className="booking-head">
      <div><p className="eyebrow"><span /> Demo availability</p><Dialog.Title>Book a consultation</Dialog.Title></div>
      <Dialog.Close className="icon-button" aria-label="Close booking"><X /></Dialog.Close>
    </div>
    <Dialog.Description className="booking-note">Sample times for this demo. No appointment will be scheduled.</Dialog.Description>

    {step === 'pick' && <div className="booking-body booking-step booking-pick">
      <section aria-labelledby="booking-month">
        <div className="cal-head">
          <button className="icon-button" onClick={() => setMonth(shiftMonth(month, -1))} disabled={month <= today.slice(0, 7)} aria-label="Previous month"><ChevronLeft /></button>
          <h3 id="booking-month" aria-live="polite">{formatDate(month + '-01', { month: 'long', year: 'numeric' })}</h3>
          <button className="icon-button" onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= lastMonth} aria-label="Next month"><ChevronRight /></button>
        </div>
        <div className="cal-grid">
          {weekdays.map(name => <span key={name} className="cal-weekday" aria-hidden="true">{name}</span>)}
          {monthCells(month).map((key, i) => {
            if (!key) return <span key={'blank' + i} />
            const info = days[key]
            const state = !info ? 'unavailable' : info.full ? 'fully booked' : 'available'
            return <button key={key} className={'cal-day' + (info?.full ? ' is-full' : '')} disabled={state !== 'available'} aria-pressed={date === key} aria-label={`${fullDate(key)}, ${state}`} onClick={() => pickDate(key)}>{Number(key.slice(8))}</button>
          })}
        </div>
        <p className="cal-legend"><span className="dot dot-open" /> Available <span className="dot dot-selected" /> Selected <span className="dot dot-full" /> Fully booked</p>
      </section>
      <section aria-labelledby="booking-times" className="booking-times">
        <h3 id="booking-times">{date ? formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Available times'}</h3>
        <p className="booking-hint">{date ? 'All times are in IST (India Standard Time).' : 'Choose a date to see its times.'}</p>
        {day && <div className="slot-grid">{day.slots.map(slot => <button key={slot.time} className="slot" disabled={slot.booked} aria-pressed={time === slot.time} onClick={() => setTime(slot.time)}>
          {formatTime(slot.time)} IST{slot.booked && <small>Booked</small>}
        </button>)}</div>}
      </section>
    </div>}

    {step === 'review' && <div className="booking-body booking-step">
      <h3 data-step-title tabIndex={-1}>Review your booking</h3>
      {selection}
      <button className="quiet-link booking-edit" onClick={() => setStep('pick')}><ArrowLeft size={16} aria-hidden="true" /> Edit date or time</button>
    </div>}

    {step === 'done' && <div className="booking-body booking-step booking-done">
      <span className="booking-check" aria-hidden="true"><Check /></span>
      <h3 data-step-title tabIndex={-1}>Demo booking confirmed</h3>
      {selection}
      <p className="booking-disclaimer">This is a demo. No appointment has been scheduled.</p>
    </div>}

    <div className="booking-foot">
      {step === 'pick' && <><p className="booking-hint" aria-live="polite">{date && time ? `${formatDate(date, { day: 'numeric', month: 'short' })}, ${formatTime(time)} IST` : 'Select a date and time'}</p>
        <button className={greenButton} disabled={!date || !time} onClick={() => setStep('review')}>Review booking</button></>}
      {step === 'review' && <button className={greenButton} onClick={() => setStep('done')}>Confirm demo booking</button>}
      {step === 'done' && <Dialog.Close className={greenButton}>Done</Dialog.Close>}
    </div>
  </Dialog.Content>
}

export function BookingDialog({ open, onOpenChange, onCloseAutoFocus }) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <BookingFlow onCloseAutoFocus={onCloseAutoFocus} />
    </Dialog.Portal>
  </Dialog.Root>
}
