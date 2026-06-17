import {
    TextField,
    NumberField,
    EmailField,
    DateField,
    DateTimeField,
    TextareaField,
    SelectField,
    MultiSelectField,
    CheckboxField,
    BooleanField,
    RadioField,
    CurrencyField,
    RatingField,
    SliderField,
    UserSelectField,
    MultiUserSelectField,
    SequenceNumberField,
    AggregationField,
    ImageField,
    AttachmentField,
    ChecklistField,
    LookupField,
    getFieldComponent,
    SignatureField
} from '../fields'
import { TableFieldCell } from '../tablefields/index.js'

const componentMap = {
    TextField,
    NumberField,
    EmailField,
    DateField,
    DateTimeField,
    TextareaField,
    SelectField,
    MultiSelectField,
    CheckboxField,
    BooleanField,
    RadioField,
    CurrencyField,
    RatingField,
    SliderField,
    UserSelectField,
    MultiUserSelectField,
    SequenceNumberField,
    AggregationField,
    ImageField,
    AttachmentField,
    ChecklistField,
    LookupField,
    SignatureField
}

// Fixed grid class strings (Tailwind can't see dynamically built class names).
const COLUMN_CLASSES = {
    1: 'grid gap-6 grid-cols-1',
    2: 'grid gap-6 sm:grid-cols-2',
    3: 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3',
    4: 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4',
}

// Resolve typed field component from field.Type + field.Widget
function resolveFieldComponent(field) {
    const componentName = getFieldComponent(field.Type, field.Widget)
    return componentMap[componentName] || TextField
}

/**
 * Renders a single form section. Shared by every renderer variant.
 * - section.Type === 'Section' → grid of field components
 * - section.Type === 'Model'   → editable child table with inline row editing
 *
 * All form state + handlers come from the `controller` (see useFormController).
 */
export function FormSection({ section, controller, columns }) {
    const {
        localState,
        errors,
        loading,
        handleLocalChange,
        handleFieldBlur,
        getFieldOptions,
        getTable,
    } = controller

    // ── Field section ──────────────────────────────────────────────
    if (section.Type === 'Section') {
        // Default to a dense, full-width-friendly responsive grid; callers in
        // narrower containers (e.g. the sidebar variant) can pass a smaller count.
        const gridClass =
            columns != null
                ? COLUMN_CLASSES[columns] || COLUMN_CLASSES[2]
                : 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
        return (
            <div className={gridClass}>
                {(section.Fields || []).map((field) => {
                    const FieldComponent = resolveFieldComponent(field)
                    return (
                        <FieldComponent
                            key={field.Id}
                            field={field}
                            value={localState[field.Id]}
                            onChange={(value) =>
                                handleLocalChange(field.Id, value)
                            }
                            onBlur={(value) =>
                                handleFieldBlur(field.Id, value)
                            }
                            error={errors[field.Id]}
                            disabled={loading}
                            getFieldOptions={getFieldOptions}
                        />
                    )
                })}
            </div>
        )
    }

    // ── Child table section ────────────────────────────────────────
    if (section.Type === 'Model') {
        const table = getTable(section.Id)
        const columns = section.Fields || []
        const rows = localState[`Table::${section.Id}`] || []
        return (
            <div>
                <div className="flex items-center justify-end mb-3">
                    <button
                        type="button"
                        onClick={() => table.addRow({})}
                        disabled={loading}
                        className="px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        + Add Row
                    </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                {columns.map((col) => (
                                    <th
                                        key={col.Id}
                                        className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                                    >
                                        {col.Name}
                                    </th>
                                ))}
                                <th className="px-4 py-2.5 w-12"></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {rows.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={columns.length + 1}
                                        className="px-4 py-6 text-center text-gray-400 text-sm"
                                    >
                                        No rows yet. Click + Add Row to begin.
                                    </td>
                                </tr>
                            ) : (
                                rows.map((row) => (
                                    <tr
                                        key={row._id}
                                        className="hover:bg-gray-50"
                                    >
                                        {columns.map((col) => (
                                            <td
                                                key={col.Id}
                                                className="px-2 py-1 border-b border-gray-100"
                                            >
                                                <TableFieldCell
                                                    field={col}
                                                    rowId={row._id}
                                                    tableId={section.Id}
                                                    value={row[col.Id]}
                                                    table={table}
                                                    loading={loading}
                                                    getFieldOptions={
                                                        getFieldOptions
                                                    }
                                                />
                                            </td>
                                        ))}
                                        <td className="px-4 py-2 text-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    table.deleteRow(row._id)
                                                }
                                                disabled={loading}
                                                className="text-red-500 hover:text-red-700 disabled:opacity-40 disabled:cursor-not-allowed"
                                                title="Delete row"
                                            >
                                                <svg
                                                    className="w-4 h-4"
                                                    fill="currentColor"
                                                    viewBox="0 0 20 20"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {rows.length > 0 && (
                    <p className="mt-1.5 text-xs text-gray-400">
                        {rows.length} row{rows.length !== 1 ? 's' : ''}
                    </p>
                )}
            </div>
        )
    }

    return null
}

/** True if any field in this section currently has a validation error. */
export function sectionHasError(section, errors) {
    if (!section || section.Type !== 'Section') return false
    return (section.Fields || []).some((f) => errors[f.Id])
}
