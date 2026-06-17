import { useState } from 'react'
import {
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
} from '@/components/ui/tabs'
import { FormSection, sectionHasError } from './form/FormSection'
import { FormActions } from './form/FormActions'

/**
 * Tabs layout body: one tab per section, content swaps on tab change. Tabs whose
 * fields have validation errors show a red dot.
 */
export function TabsForm({ controller }) {
    const { visibleSections, errors } = controller
    const [active, setActive] = useState(visibleSections[0]?.Id)

    // Guard against a stale active tab if sections change.
    const activeId = visibleSections.some((s) => s.Id === active)
        ? active
        : visibleSections[0]?.Id

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <Tabs
                value={activeId}
                onValueChange={setActive}
                className="w-full gap-0"
            >
                <TabsList className="h-auto w-full justify-start flex-wrap rounded-none border-b border-gray-200 bg-gray-50 px-4 py-2">
                    {visibleSections.map((section) => (
                        <TabsTrigger
                            key={section.Id}
                            value={section.Id}
                            className="flex items-center gap-2"
                        >
                            {section.Name}
                            {sectionHasError(section, errors) && (
                                <span
                                    className="w-2 h-2 rounded-full bg-red-500"
                                    title="This section has validation errors"
                                />
                            )}
                        </TabsTrigger>
                    ))}
                </TabsList>

                {visibleSections.map((section) => (
                    <TabsContent key={section.Id} value={section.Id} className="p-8">
                        <FormSection section={section} controller={controller} />
                    </TabsContent>
                ))}
            </Tabs>
            <FormActions controller={controller} />
        </div>
    )
}
