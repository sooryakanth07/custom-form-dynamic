import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { FormBanners } from './FormBanners'
import { FORM_VARIANTS } from './variants'

/**
 * Shared page chrome for every form layout variant: full-width gradient page,
 * the form name, the live variant switcher (dropdown), status banners, the
 * loading / empty states, and the debug panels. Each variant body is passed as
 * `children` and rendered only once data is loaded and there are sections.
 */
export function FormShell({ flowId, controller, variant, onVariantChange, children, showDebug = true }) {
    const {
        formData,
        config,
        errors,
        loading,
        error,
        isNewRecord,
        submitSuccess,
        visibleSections,
    } = controller

    // The form's display name isn't a guaranteed config field; fall back to the
    // dataform/flow id (its identifier) when no name is present.
    const formName = config?.Name || config?.Title || flowId || 'Form'

    // Variants can opt into a dark page theme via `dark: true` in the registry.
    const activeMeta = FORM_VARIANTS.find((v) => v.key === variant)
    const dark = !!activeMeta?.dark

    return (
        <div
            className={`min-h-screen w-full py-2 px-4 sm:px-6 lg:px-8 ${
                dark
                    ? 'bg-linear-to-br from-[#070711] via-[#0a0a16] to-[#10061f]'
                    : 'bg-linear-to-br from-slate-50 via-slate-100 to-slate-200'
            }`}
        >
            <div className="w-full">
                {/* Header: form name + layout switcher */}
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        {/* <h1 className="text-4xl font-bold text-gray-900 mb-2">
                            {formName}
                        </h1> */}
                        {/* <div className="h-1 w-24 bg-linear-to-r from-blue-500 to-blue-600 rounded-full"></div> */}
                    </div>

                    <div className="flex items-center gap-2">
                        <span
                            className={`text-sm font-semibold ${
                                dark ? 'text-gray-300' : 'text-gray-500'
                            }`}
                        >
                            Layout:
                        </span>
                        <Select value={variant} onValueChange={onVariantChange}>
                            <SelectTrigger
                                className={`w-44 ${
                                    dark
                                        ? 'bg-white/10 text-white border-white/20'
                                        : 'bg-white'
                                }`}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {FORM_VARIANTS.map((v) => (
                                    <SelectItem key={v.key} value={v.key}>
                                        {v.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <FormBanners
                    error={error}
                    submitSuccess={submitSuccess}
                    isNewRecord={isNewRecord}
                />

                {/* Body / loading / empty */}
                {loading ? (
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col items-center gap-3 py-16">
                        <svg
                            className="w-8 h-8 text-blue-600 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            ></circle>
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                        </svg>
                        <p className="text-gray-600">Loading form...</p>
                    </div>
                ) : visibleSections.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 py-16">
                        <p className="text-center text-gray-500">
                            No fields available
                        </p>
                    </div>
                ) : (
                    children
                )}

                {/* Debug */}
                {showDebug && visibleSections.length > 0 && (
                    <div className="mt-8 space-y-4">
                        <details className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <summary className="px-6 py-4 cursor-pointer hover:bg-gray-50 font-semibold text-gray-700">
                                Form Data (Debug)
                            </summary>
                            <pre className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-xs overflow-x-auto text-gray-800">
                                {JSON.stringify(formData, null, 2)}
                            </pre>
                        </details>
                        <details className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <summary className="px-6 py-4 cursor-pointer hover:bg-gray-50 font-semibold text-gray-700">
                                Validation Errors (Debug)
                            </summary>
                            <pre className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-xs overflow-x-auto text-gray-800">
                                {JSON.stringify(errors, null, 2)}
                            </pre>
                        </details>
                        <details className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <summary className="px-6 py-4 cursor-pointer hover:bg-gray-50 font-semibold text-gray-700">
                                Form Config (Debug)
                            </summary>
                            <pre className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-xs overflow-x-auto text-gray-800">
                                {JSON.stringify(config, null, 2)}
                            </pre>
                        </details>
                    </div>
                )}
            </div>
        </div>
    )
}
