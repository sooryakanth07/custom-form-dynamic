import { FormSection } from './form/FormSection'
import { FormActions } from './form/FormActions'

/**
 * Classic layout body: every section stacked top-to-bottom. Page chrome
 * (title, switcher, banners, loading/empty, debug) lives in FormShell.
 */
export function ClassicForm({ controller }) {
    const { visibleSections } = controller

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="p-8 space-y-10">
                {visibleSections.map((section) => (
                    <div key={section.Id} className="mt-8 first:mt-0">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                            {section.Name}
                        </h3>
                        <FormSection section={section} controller={controller} />
                    </div>
                ))}
            </div>
            <FormActions controller={controller} />
        </div>
    )
}
