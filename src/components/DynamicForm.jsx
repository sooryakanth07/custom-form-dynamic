import { useState } from 'react'
import { useFormController } from './form/useFormController'
import { FormShell } from './form/FormShell'
import { ClassicForm } from './ClassicForm'
import { StepperForm } from './StepperForm'
import { TabsForm } from './TabsForm'
import { AccordionForm } from './AccordionForm'
import { SidebarForm } from './SidebarForm'
import { EmployeeProfileForm } from './EmployeeProfileForm'
import { NeonForm } from './NeonForm'

/**
 * Dynamic Form Component — entry point for all form layout variants.
 *
 * Loads the form once (useFormController) and renders the selected layout body
 * inside the shared FormShell, which also provides a live in-app switcher so the
 * layout can be changed without reloading the form.
 *
 * Most variants are config-driven (auto-generated from getFormConfiguration).
 * 'employee' is a STATIC, hand-designed layout for the Employee Profile schema
 * that still binds to the live record via the shared controller.
 *
 * Props:
 * - flowType: "dataform" | "board" | "process"
 * - flowId: ID of the flow (also used as the form name fallback)
 * - formInstanceId: optional instance ID (creates a new record if omitted)
 * - variant: initial layout — 'classic' | 'stepper' | 'tabs' | 'accordion' |
 *            'sidebar' | 'employee'. The switcher takes over after first render.
 *            Default 'classic'.
 */
const BODY_BY_VARIANT = {
    classic: ClassicForm,
    stepper: StepperForm,
    tabs: TabsForm,
    accordion: AccordionForm,
    sidebar: SidebarForm,
    employee: EmployeeProfileForm,
    neon: NeonForm,
}

export function DynamicForm({
    flowType = 'dataform',
    flowId = 'Test_All_Fields_A00',
    formInstanceId = 'PkCT9cShTOek',
    variant = 'classic',
}) {
    const [activeVariant, setActiveVariant] = useState(variant)
    const controller = useFormController(flowType, flowId, formInstanceId)

    const Body = BODY_BY_VARIANT[activeVariant] || ClassicForm
    //ASDASD

    return (
        <FormShell
            flowId={flowId}
            controller={controller}
            variant={activeVariant}
            onVariantChange={setActiveVariant}
            showDebug={false}
        >
            <Body controller={controller} />
        </FormShell>
    )
}
