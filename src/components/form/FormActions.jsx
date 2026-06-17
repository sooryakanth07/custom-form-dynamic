/**
 * Shared Save + Reset footer used by the non-stepper variants (classic, tabs,
 * accordion, sidebar). The stepper builds its own Back/Next/Save footer.
 *
 * Pulls handlers + state off the shared controller (see useFormController).
 */
export function FormActions({ controller }) {
    const { handleSubmit, handleReset, loading, isDirty, errors } = controller

    const errorCount = Object.keys(errors?.['_root'] || {}).length

    return (
        <div className="border-t border-gray-200 bg-gray-50 px-8 py-6">
            <div className="flex flex-wrap items-center gap-3">
                {/* <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading || !isDirty}
                    className={`px-6 py-2.5 font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                        loading || !isDirty
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
                    }`}
                >
                    {loading ? (
                        <>
                            <svg
                                className="w-4 h-4 animate-spin"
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
                            Saving...
                        </>
                    ) : (
                        <>
                            <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path d="M19.414 1.586a2 2 0 00-2.828 0L7 11.172V15h3.828l9.586-9.586a2 2 0 000-2.828z" />
                                <path
                                    fillRule="evenodd"
                                    d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            Save
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={handleReset}
                    disabled={loading || !isDirty}
                    className={`px-6 py-2.5 font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                        loading || !isDirty
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800'
                    }`}
                >
                    <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path
                            fillRule="evenodd"
                            d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 1119.414 9.414 1 1 0 11-1.414-1.414A5 5 0 004.059 4.059V3a1 1 0 01-1-1z"
                            clipRule="evenodd"
                        />
                    </svg>
                    Reset
                </button> */}

                <div className="ml-auto flex items-center gap-6 text-sm">
                    <span
                        className={`font-semibold ${isDirty ? 'text-amber-600' : 'text-green-600'}`}
                    >
                        {isDirty ? 'Unsaved' : 'Saved'}
                    </span>
                    <span
                        className={`font-semibold ${errorCount > 0 ? 'text-red-600' : 'text-green-600'}`}
                    >
                        {errorCount} error{errorCount !== 1 ? 's' : ''}
                    </span>
                </div>
            </div>
        </div>
    )
}
