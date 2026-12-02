import { motion } from 'framer-motion'
import { Bell, CalendarCheck, Target, UserPlus } from 'lucide-react'
import { Counter } from './Counter'

// Illustrative demo data only.
const stats = [
  { label: 'Total leads', value: 4850 },
  { label: 'Active telecallers', value: 24 },
  { label: 'Calls today', value: 1240 },
  { label: 'Connected calls', value: 840 },
  { label: 'Conversions', value: 186 },
  { label: 'Pending follow-ups', value: 342 },
]
const week = [
  { day: 'Mon', calls: 62 }, { day: 'Tue', calls: 78 }, { day: 'Wed', calls: 71 },
  { day: 'Thu', calls: 90 }, { day: 'Fri', calls: 84 }, { day: 'Sat', calls: 48 },
]
const leaderboard = [
  { name: 'Ananya R.', conv: 31 }, { name: 'Rahul M.', conv: 27 }, { name: 'Sneha K.', conv: 24 },
]
const statuses = [
  { label: 'New', pct: 38, color: 'bg-blue' },
  { label: 'Contacted', pct: 27, color: 'bg-teal' },
  { label: 'Interested', pct: 21, color: 'bg-navy' },
  { label: 'Converted', pct: 14, color: 'bg-emerald-500' },
]
const max = Math.max(...week.map((w) => w.calls))

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
}

export function DashboardPreview() {
  return (
    <motion.div
      className="relative"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      role="img"
      aria-label="Illustrative SOZO CallOps dashboard with sample data"
    >
      <motion.div variants={item} className="rounded-2xl border border-line bg-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <p className="text-sm font-semibold">Team overview</p>
          <span className="text-xs text-muted">Sample data</span>
        </div>

        <div className="grid grid-cols-3 gap-px bg-line">
          {stats.map((s) => (
            <motion.div key={s.label} variants={item} className="bg-white p-3">
              <p className="text-[11px] text-muted">{s.label}</p>
              <p className="font-display text-xl font-bold tabular-nums"><Counter to={s.value} /></p>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-5">
          <motion.div variants={item} className="sm:col-span-3">
            <p className="mb-3 text-xs font-medium text-muted">Calls this week</p>
            <div className="flex h-28 items-end gap-2">
              {week.map((w, i) => (
                <div key={w.day} className="flex flex-1 flex-col items-center gap-1">
                  <motion.div
                    className="w-full rounded-t bg-blue/85"
                    initial={{ height: 0 }}
                    animate={{ height: `${(w.calls / max) * 100}%` }}
                    transition={{ duration: 0.7, delay: 0.3 + i * 0.06, ease: 'easeOut' }}
                  />
                  <span className="text-[10px] text-muted">{w.day}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={item} className="space-y-2 sm:col-span-2">
            <p className="text-xs font-medium text-muted">Leaderboard</p>
            {leaderboard.map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-sm">
                <span>{i + 1}. {p.name}</span>
                <span className="font-semibold tabular-nums">{p.conv}</span>
              </div>
            ))}
          </motion.div>

          <motion.div variants={item} className="space-y-2 sm:col-span-5">
            <p className="text-xs font-medium text-muted">Lead status</p>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-mist">
              {statuses.map((s) => (
                <div key={s.label} className={s.color} style={{ width: `${s.pct}%` }} />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {statuses.map((s) => (
                <span key={s.label}>{s.label} {s.pct}%</span>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Floating notifications (illustrative) */}
      <FloatingCard className="-left-4 top-24 hidden sm:flex" delay={0.9} icon={<UserPlus size={16} />} text="250 leads assigned successfully" />
      <FloatingCard className="-right-3 top-8 hidden sm:flex" delay={1.1} icon={<Target size={16} />} text="Daily calling target achieved" />
      <FloatingCard className="-bottom-4 right-10 hidden sm:flex" delay={1.3} icon={<CalendarCheck size={16} />} text="New follow-up scheduled" />
      <div className="mt-6 flex items-center gap-2 text-xs text-muted sm:hidden">
        <Bell size={14} aria-hidden /> Notifications: 250 leads assigned, target achieved, follow-up scheduled.
      </div>
    </motion.div>
  )
}

function FloatingCard({ className, delay, icon, text }: { className: string; delay: number; icon: React.ReactNode; text: string }) {
  return (
    <motion.div
      className={`absolute items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium shadow-lg ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
    >
      <span className="grid h-6 w-6 place-items-center rounded-md bg-teal/10 text-teal">{icon}</span>
      {text}
    </motion.div>
  )
}
