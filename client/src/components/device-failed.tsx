interface DeviceFieldProps {
  id?: string
  label?: string
  status?: string
  value?: string
}

export default function DeviceField({ id, label, status, value }: DeviceFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </label>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
          <span className="size-1.5 rounded-full bg-emerald-600" />
          {status}
        </span>
      </div>
      <select
        id={id}
        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-indigo-50/60 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option>{value}</option>
      </select>
    </div>
  )
}