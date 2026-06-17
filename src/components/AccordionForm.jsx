import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { FormSection, sectionHasError } from './form/FormSection'
import { FormActions } from './form/FormActions'

/**
 * Accordion layout body: each section is a collapsible panel; multiple can be
 * open at once. All sections start expanded. Panels with validation errors show
 * an "Errors" badge in the header.
 */
export function AccordionForm({ controller }) {
    const { visibleSections, errors } = controller
    const allIds = visibleSections.map((s) => s.Id)

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <Accordion
                type="multiple"
                defaultValue={allIds}
                className="px-8 py-2"
            >
                {visibleSections.map((section) => (
                    <AccordionItem key={section.Id} value={section.Id}>
                        <AccordionTrigger className="hover:no-underline">
                            <span className="flex items-center gap-3 text-sm font-semibold text-gray-700 uppercase tracking-wider">
                                {section.Name}
                                {sectionHasError(section, errors) && (
                                    <Badge variant="destructive">Errors</Badge>
                                )}
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 pb-6">
                            <FormSection
                                section={section}
                                controller={controller}
                            />
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
            <FormActions controller={controller} />
        </div>
    )
}
