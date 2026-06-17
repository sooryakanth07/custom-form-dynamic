import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { FormSection, sectionHasError } from './form/FormSection'

/**
 * Stepper / Wizard layout body.
 *
 * Renders each visible config section as its own step. Navigation is free:
 * Back / Next or jump directly via the clickable step pills. Steps are never
 * blocked; sections with validation errors are flagged, and Save jumps to the
 * first errored step on failure. Page chrome lives in FormShell.
 */
export function StepperForm({ controller }) {
    const {
        errors,
        loading,
        isDirty,
        handleSubmit,
        handleReset,
        visibleSections,
    } = controller

    const total = visibleSections.length
    const [currentStep, setCurrentStep] = useState(0)

    // Keep currentStep in range as config loads / changes.
    useEffect(() => {
        setCurrentStep((s) => Math.min(s, Math.max(0, total - 1)))
    }, [total])

    const goTo = (i) => setCurrentStep(Math.max(0, Math.min(i, total - 1)))

    const onSubmit = async (e) => {
        const success = await handleSubmit(e)
        if (!success) {
            const firstErrored = visibleSections.findIndex((s) =>
                sectionHasError(s, errors)
            )
            if (firstErrored >= 0) goTo(firstErrored)
        }
    }

    const activeSection = visibleSections[currentStep]
    const isLast = currentStep === total - 1
    const isFirst = currentStep === 0
    const progressValue = total > 0 ? ((currentStep + 1) / total) * 100 : 0

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Step header */}
            <div className="px-8 pt-6 pb-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3 text-sm">
                    <span className="font-semibold text-gray-700">
                        Step {currentStep + 1} of {total}
                    </span>
                    <span className="text-gray-400">
                        {Math.round(progressValue)}%
                    </span>
                </div>
                <Progress value={progressValue} />

                {/* Clickable step pills */}
                <div className="mt-5 flex flex-wrap gap-2">
                    {visibleSections.map((section, i) => {
                        const isActive = i === currentStep
                        const hasError = sectionHasError(section, errors)
                        return (
                            <button
                                key={section.Id}
                                type="button"
                                onClick={() => goTo(i)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                                    isActive
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                                <span
                                    className={`flex items-center justify-center w-5 h-5 rounded-full text-xs ${
                                        isActive
                                            ? 'bg-white/20'
                                            : 'bg-gray-100 text-gray-500'
                                    }`}
                                >
                                    {i + 1}
                                </span>
                                <span>{section.Name}</span>
                                {hasError && (
                                    <span
                                        className={`w-2 h-2 rounded-full ${
                                            isActive ? 'bg-red-200' : 'bg-red-500'
                                        }`}
                                        title="This step has validation errors"
                                    />
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Active step body */}
            <div className="p-8">
                {activeSection && (
                    <>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4!">
                            {activeSection.Name}
                        </h3>
                        <FormSection
                            section={activeSection}
                            controller={controller}
                        />
                    </>
                )}
            </div>

            {/* Footer: navigation + submit */}
            <div className="border-t border-gray-200"></div>
            <div className="px-8 py-6 bg-gray-50 flex items-center gap-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => goTo(currentStep - 1)}
                    disabled={isFirst}
                >
                    Back
                </Button>

                <div className="flex-1" />

                <Button
                    type="button"
                    variant="ghost"
                    onClick={handleReset}
                    disabled={loading || !isDirty}
                >
                    Reset
                </Button>

                {isLast ? (
                    <Button
                        type="button"
                        onClick={onSubmit}
                        disabled={loading || !isDirty}
                    >
                        {loading ? 'Saving...' : 'Save'}
                    </Button>
                ) : (
                    <Button
                        type="button"
                        onClick={() => goTo(currentStep + 1)}
                    >
                        Next
                    </Button>
                )}
            </div>
        </div>
    )
}
