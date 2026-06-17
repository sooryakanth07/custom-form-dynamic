import { useState } from 'react'
import { FormSection, sectionHasError } from './form/FormSection'

/**
 * Neon layout body — a radical dark, cyberpunk / glassmorphism theme.
 *
 * A near-black scene with glowing neon blobs and a grid overlay, a neon section
 * rail on the left, and the active section's fields floating in a frosted glass
 * panel. Reuses FormSection (so every field type still works) and the shared
 * controller; the page goes dark via the `dark` flag on this variant in the
 * registry (see FormShell).
 */
export function NeonForm({ controller }) {
    const {
        visibleSections,
        errors,
        loading,
        isDirty,
        handleSubmit,
        handleReset,
    } = controller

    const [active, setActive] = useState(0)
    const index = active < visibleSections.length ? active : 0
    const section = visibleSections[index]

    const gridStyle = {
        backgroundImage:
            'linear-gradient(rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.25) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
    }

    return (
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a16] p-6 md:p-8">
            {/* Neon glow blobs */}
            <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
            <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />
            {/* Grid overlay */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={gridStyle}
            />

            <div className="relative flex flex-col gap-6 md:flex-row">
                {/* Section rail */}
                <nav className="shrink-0 space-y-2 md:w-64">
                    <p className="mb-3 px-1 font-mono text-xs uppercase tracking-[0.2em] text-cyan-300/70">
                        Sections
                    </p>
                    {visibleSections.map((s, i) => {
                        const isActive = i === index
                        const hasError = sectionHasError(s, errors)
                        return (
                            <button
                                key={s.Id}
                                type="button"
                                onClick={() => setActive(i)}
                                className={`w-full rounded-xl border px-4 py-3 text-left transition-all ${
                                    isActive
                                        ? 'border-cyan-400/60 bg-cyan-400/10 shadow-[0_0_22px_-4px_rgba(34,211,238,0.7)]'
                                        : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className={`font-mono text-xs ${
                                            isActive
                                                ? 'text-cyan-300'
                                                : 'text-white/40'
                                        }`}
                                    >
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                    <span
                                        className={`text-sm font-medium ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-white/70'
                                        }`}
                                    >
                                        {s.Name}
                                    </span>
                                    {hasError && (
                                        <span className="ml-auto h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.9)]" />
                                    )}
                                </div>
                            </button>
                        )
                    })}
                </nav>

                {/* Glass panel */}
                <div className="min-w-0 flex-1">
                    <div className="neon-scope overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50 shadow-2xl backdrop-blur-xl">
                        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5 md:px-8">
                            <span className="font-mono text-xs text-cyan-300">
                                {String(index + 1).padStart(2, '0')} /
                            </span>
                            <h3 className="text-lg font-semibold text-white">
                                {section?.Name}
                            </h3>
                        </div>
                        <div className="p-6 md:p-8">
                            {section && (
                                <FormSection
                                    section={section}
                                    controller={controller}
                                    columns={2}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Neon action bar */}
            <div className="relative mt-6 flex flex-wrap items-center gap-3">
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading || !isDirty}
                    className="rounded-lg bg-cyan-400 px-6 py-2.5 font-semibold text-[#0a0a16] shadow-[0_0_24px_-4px_rgba(34,211,238,0.8)] transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                >
                    {loading ? 'Saving...' : 'Save'}
                </button>
                <button
                    type="button"
                    onClick={handleReset}
                    disabled={loading || !isDirty}
                    className="rounded-lg border border-white/20 bg-white/5 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Reset
                </button>
                <span
                    className={`ml-auto font-mono text-sm ${
                        isDirty ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                >
                    {isDirty ? '● UNSAVED' : '● SAVED'}
                </span>
            </div>
        </div>
    )
}
