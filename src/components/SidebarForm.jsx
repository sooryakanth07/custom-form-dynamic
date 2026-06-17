import { useState } from 'react'
import { FormSection, sectionHasError } from './form/FormSection'
import { FormActions } from './form/FormActions'

/**
 * Sidebar layout body: a section list on the left selects which section's fields
 * show in the right-hand panel (settings-page style). The right panel uses a
 * narrower 2-column grid since it doesn't span the full width.
 */
export function SidebarForm({ controller }) {
    const { visibleSections, errors } = controller
    const [active, setActive] = useState(visibleSections[0]?.Id)

    const activeSection =
        visibleSections.find((s) => s.Id === active) || visibleSections[0]

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden flex flex-col md:flex-row min-h-[28rem]">
            {/* Left nav */}
            <nav className="md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50 p-3 space-y-1">
                {visibleSections.map((section) => {
                    const isActive = section.Id === activeSection?.Id
                    return (
                        <button
                            key={section.Id}
                            type="button"
                            onClick={() => setActive(section.Id)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm font-medium text-left transition-colors ${
                                isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            <span className="truncate">{section.Name}</span>
                            {sectionHasError(section, errors) && (
                                <span
                                    className={`w-2 h-2 rounded-full shrink-0 ${
                                        isActive ? 'bg-red-200' : 'bg-red-500'
                                    }`}
                                    title="This section has validation errors"
                                />
                            )}
                        </button>
                    )
                })}
            </nav>

            {/* Right content + actions */}
            <div className="flex-1 flex flex-col">
                <div className="p-8 flex-1">
                    {activeSection && (
                        <>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                                {activeSection.Name}
                            </h3>
                            <FormSection
                                section={activeSection}
                                controller={controller}
                                columns={2}
                            />
                        </>
                    )}
                </div>
                <FormActions controller={controller} />
            </div>
        </div>
    )
}
