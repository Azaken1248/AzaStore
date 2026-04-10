import { useState } from 'react'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faEnvelope,
  faMessage,
  faPaperPlane,
  faTicket,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth.js'
import { createSupportTicket } from '../../services/support-tickets.js'

const DEFAULT_FORM_VALUES = {
  contactName: '',
  contactEmail: '',
  subject: '',
  category: 'Order',
  priority: 'Medium',
  message: '',
}

function validateTicket(values) {
  const errors = {}

  if (!values.contactName.trim() || values.contactName.trim().length < 2) {
    errors.contactName = 'Please enter your name.'
  }

  if (!/^\S+@\S+\.\S+$/.test(values.contactEmail.trim())) {
    errors.contactEmail = 'Please enter a valid email.'
  }

  if (!values.subject.trim() || values.subject.trim().length < 5) {
    errors.subject = 'Subject should be at least 5 characters.'
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please provide a little more detail (10+ chars).'
  }

  return errors
}

function SupportTicketForm({ onSubmitted }) {
  const { currentUser } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState({})
  const [values, setValues] = useState(() => ({
    ...DEFAULT_FORM_VALUES,
    contactName: currentUser?.fullName || '',
    contactEmail: currentUser?.email || '',
  }))

  const handleFieldChange = (field, value) => {
    setValues((previous) => ({ ...previous, [field]: value }))

    if (errors[field]) {
      setErrors((previous) => {
        const next = { ...previous }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = validateTicket(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please complete required support details.', {
        toastId: 'support-form-validation',
      })
      return
    }

    setIsSubmitting(true)

    window.setTimeout(() => {
      const ticket = createSupportTicket({
        contactName: values.contactName.trim(),
        contactEmail: values.contactEmail.trim(),
        ownerEmail: currentUser?.email || values.contactEmail.trim(),
        subject: values.subject.trim(),
        category: values.category,
        priority: values.priority,
        message: values.message.trim(),
      })

      setIsSubmitting(false)

      if (!ticket) {
        toast.error('Unable to raise ticket right now. Please try again.', {
          toastId: 'support-form-failed',
        })
        return
      }

      toast.success(`Ticket ${ticket.id} submitted successfully.`, {
        toastId: ticket.id,
      })

      if (onSubmitted) {
        onSubmitted(ticket)
      }

      setValues((previous) => ({
        ...DEFAULT_FORM_VALUES,
        contactName: currentUser?.fullName || previous.contactName,
        contactEmail: currentUser?.email || previous.contactEmail,
      }))
      setErrors({})
    }, 500)
  }

  return (
    <Motion.form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-surface-0 bg-base p-5 shadow-soft"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
    >
      <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-text">
        <FontAwesomeIcon icon={faTicket} className="text-blue" />
        Raise Support Ticket
      </h2>
      <p className="mt-1 text-sm text-subtext-1">Tell us what went wrong and we will get back to you.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
            <FontAwesomeIcon icon={faUser} className="text-overlay-1" />
            Name
          </span>
          <input
            type="text"
            value={values.contactName}
            onChange={(event) => handleFieldChange('contactName', event.target.value)}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
            placeholder="Jane Doe"
          />
          {errors.contactName && <p className="text-xs text-red">{errors.contactName}</p>}
        </label>

        <label className="block space-y-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
            <FontAwesomeIcon icon={faEnvelope} className="text-overlay-1" />
            Email
          </span>
          <input
            type="email"
            value={values.contactEmail}
            onChange={(event) => handleFieldChange('contactEmail', event.target.value)}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
            placeholder="you@example.com"
          />
          {errors.contactEmail && <p className="text-xs text-red">{errors.contactEmail}</p>}
        </label>

        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Subject</span>
          <input
            type="text"
            value={values.subject}
            onChange={(event) => handleFieldChange('subject', event.target.value)}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
            placeholder="Issue with delivery tracking"
          />
          {errors.subject && <p className="text-xs text-red">{errors.subject}</p>}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Category</span>
          <select
            value={values.category}
            onChange={(event) => handleFieldChange('category', event.target.value)}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
          >
            <option value="Order">Order</option>
            <option value="Payment">Payment</option>
            <option value="Delivery">Delivery</option>
            <option value="Returns">Returns</option>
            <option value="Account">Account</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Priority</span>
          <select
            value={values.priority}
            onChange={(event) => handleFieldChange('priority', event.target.value)}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </label>

        <label className="block space-y-1.5 sm:col-span-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
            <FontAwesomeIcon icon={faMessage} className="text-overlay-1" />
            Description
          </span>
          <textarea
            rows={5}
            value={values.message}
            onChange={(event) => handleFieldChange('message', event.target.value)}
            className="w-full resize-y rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
            placeholder="Please describe what happened and include relevant order details."
          />
          {errors.message && <p className="text-xs text-red">{errors.message}</p>}
        </label>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-blue px-4 py-2.5 text-sm font-semibold text-crust transition hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-70"
        >
          <FontAwesomeIcon icon={faPaperPlane} className="text-xs" />
          {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </div>
    </Motion.form>
  )
}

export default SupportTicketForm
