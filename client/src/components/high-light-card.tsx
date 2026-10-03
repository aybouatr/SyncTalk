import Container from "./Container"
import { useState, type ReactNode } from 'react'
import { twMerge } from "tailwind-merge"

interface HighlightCardProps {
  icon: ReactNode
  iconClass: string
  aside: ReactNode
  title: string
  description: string
  children: ReactNode
  className: string
}

export default function HighlightCard({ icon, iconClass, aside, title, description, children, className }: HighlightCardProps) {
  return (
    <Container className={twMerge("flex min-w-0 flex-col rounded-xl border border-slate-100 bg-white p-6 shadow-sm", className)}>
      <div className="flex items-start justify-between">
        <div className={`grid size-10 place-items-center rounded-lg ${iconClass}`}>{icon}</div>
        {aside}
      </div>
      <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
      {children}
    </Container>
  )
}