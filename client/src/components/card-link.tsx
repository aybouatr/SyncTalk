import type { ReactNode } from "react"
import { ArrowRight } from 'lucide-react'
import { NavLink } from "react-router-dom"

const recentPartnerLink = '/recent-partners';

export default function CardLink({ children }: { children: ReactNode }) {
  return (
    <div className="mt-auto pt-4">
      <NavLink
        to={recentPartnerLink}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 transition-colors hover:text-indigo-900"
      >
        {children}
        <ArrowRight className="size-4" />
      </NavLink>
    </div>
  )
}
