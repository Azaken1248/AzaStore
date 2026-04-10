import { motion as Motion } from 'motion/react'
import SupportTicketForm from '../components/help/SupportTicketForm.jsx'
import SupportTicketInfoPanel from '../components/help/SupportTicketInfoPanel.jsx'

function HelpPage() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Motion.section
        className="rounded-3xl border border-surface-0 bg-linear-to-br from-base via-mantle to-crust p-6 shadow-soft"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
      >
        <h1 className="text-2xl font-extrabold text-text sm:text-3xl">Help Center</h1>
        <p className="mt-2 max-w-3xl text-subtext-1">
          Raise a support ticket for orders, payments, deliveries, and account queries.
          Submitted tickets are saved and visible from your profile.
        </p>
      </Motion.section>

      <Motion.section
        className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut', delay: 0.03 }}
      >
        <SupportTicketForm />
        <SupportTicketInfoPanel />
      </Motion.section>
    </main>
  )
}

export default HelpPage
