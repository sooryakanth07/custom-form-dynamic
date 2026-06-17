import { useEffect, useState } from 'react'
import { useForm } from '../../hooks/useForm'

/**
 * Shared form controller used by every renderer variant (classic, stepper, ...).
 *
 * Wraps the `useForm` data hook and owns the presentation-level concerns both
 * layouts need: the local-state mirror (so typing feels instant while the SDK
 * validates on blur), the change/blur/submit/reset handlers, and the list of
 * visible sections.
 *
 * Returns the full `useForm` API plus:
 *   - localState, handleLocalChange, handleFieldBlur
 *   - handleSubmit, handleReset, submitSuccess
 *   - visibleSections
 */
export function useFormController(flowType, flowId, formInstanceId) {
    const [submitSuccess, setSubmitSuccess] = useState(false)

    const form = useForm(flowType, flowId, formInstanceId)
    const { formData, config, updateField, save, reset } = form

    const [localState, setLocalState] = useState(formData)

    useEffect(() => {
        setLocalState(formData)
    }, [formData])

    const handleLocalChange = (fieldId, value) => {
        setLocalState((prev) => ({ ...prev, [fieldId]: value }))
    }

    const handleFieldBlur = async (fieldId, value) => {
        try {
            await updateField(fieldId, value)
            setSubmitSuccess(false)
        } catch (err) {
            console.error('Field update failed:', err)
        }
    }

    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault()
        try {
            setSubmitSuccess(false)
            const success = await save()
            if (success) {
                setSubmitSuccess(true)
                if (window.kf?.client?.showInfo) {
                    window.kf.client.showInfo('Form saved successfully!')
                }
            }
            return success
        } catch (err) {
            console.error('Save failed:', err)
            return false
        }
    }

    const handleReset = () => {
        reset()
        setSubmitSuccess(false)
    }

    const visibleSections = Array.isArray(config.sections)
        ? config.sections.filter((s) => !s.isHidden)
        : []

    return {
        ...form,
        localState,
        handleLocalChange,
        handleFieldBlur,
        handleSubmit,
        handleReset,
        submitSuccess,
        visibleSections,
    }
}
