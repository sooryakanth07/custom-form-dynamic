import { useState } from 'react'
import {
    User,
    Mail,
    MapPin,
    Briefcase,
    Phone,
    Award,
    Pencil,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { ImageField } from './fields/ImageField'
import { AttachmentField } from './fields/AttachmentField'
import { FormActions } from './form/FormActions'

/**
 * Static "Employee Profile" form — a hand-designed, hardcoded layout (in
 * contrast to the config-driven dynamic variants). It still binds to the live
 * record through the shared controller: each input reads from `localState` and
 * commits via `handleFieldBlur` (→ SDK updateField), so it's fully editable and
 * savable. Field keys map to the Employee Profile dataform schema
 * (First_Name, Last_Name, …). Point the page at that form for data to load.
 */

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say']
const MARITAL_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed']
const EMPLOYMENT_OPTIONS = ['Full-time', 'Part-time', 'Contractor', 'Intern']

// Synthetic field descriptors so the existing file/image field components
// (which expect a config `field` object) can be reused here.
const PROFILE_IMAGE_FIELD = { Id: 'Profile_Image', Name: 'Profile Image' }
const RESUME_FIELD = { Id: 'Resume_CV', Name: 'Resume / CV' }

// A labelled text/date/email input bound to one record key.
function TextField({ controller, fieldKey, label, type = 'text', placeholder, full }) {
    const { localState, handleLocalChange, handleFieldBlur, errors, loading } =
        controller
    const value = localState[fieldKey] ?? ''
    const error = errors[fieldKey]
    return (
        <div className={`space-y-1.5 ${full ? 'sm:col-span-2' : ''}`}>
            <Label htmlFor={fieldKey} className="text-gray-600">
                {label}
            </Label>
            <Input
                id={fieldKey}
                type={type}
                value={value}
                onChange={(e) => handleLocalChange(fieldKey, e.target.value)}
                onBlur={(e) => handleFieldBlur(fieldKey, e.target.value)}
                placeholder={placeholder}
                disabled={loading}
                className={error ? 'border-red-300 bg-red-50' : ''}
            />
            {error && (
                <p className="text-xs text-red-600">
                    {Array.isArray(error) ? error[0] : error}
                </p>
            )}
        </div>
    )
}

// A labelled dropdown bound to one record key. The current value is merged into
// the option list so externally-set values still display.
function ChoiceField({ controller, fieldKey, label, options }) {
    const { localState, handleLocalChange, handleFieldBlur, errors, loading } =
        controller
    const value = localState[fieldKey] ?? ''
    const error = errors[fieldKey]
    const opts = value && !options.includes(value) ? [value, ...options] : options

    const commit = (next) => {
        handleLocalChange(fieldKey, next)
        handleFieldBlur(fieldKey, next)
    }

    return (
        <div className="space-y-1.5">
            <Label htmlFor={fieldKey} className="text-gray-600">
                {label}
            </Label>
            <Select value={value} onValueChange={commit} disabled={loading}>
                <SelectTrigger
                    id={fieldKey}
                    className={`w-full ${error ? 'border-red-300 bg-red-50' : ''}`}
                >
                    <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                    {opts.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                            {opt}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {error && (
                <p className="text-xs text-red-600">
                    {Array.isArray(error) ? error[0] : error}
                </p>
            )}
        </div>
    )
}

// A titled section card.
function Section({ icon: Icon, title, children, cols = 2 }) {
    const grid = cols === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
    return (
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <header className="flex items-center gap-2.5 px-6 py-4 border-b border-gray-100">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600">
                    <Icon className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    {title}
                </h3>
            </header>
            <div className={`grid gap-5 p-6 ${grid}`}>{children}</div>
        </section>
    )
}

// Click-to-edit single value on the hero card. Shows text with a pencil on
// hover; clicking turns it into an input that commits on blur / Enter.
function InlineField({
    controller,
    fieldKey,
    type = 'text',
    placeholder,
    icon: Icon,
    displayClassName = '',
    inputClassName = '',
}) {
    const { localState, handleLocalChange, handleFieldBlur } = controller
    const [editing, setEditing] = useState(false)
    const value = localState[fieldKey] ?? ''

    if (editing) {
        const finish = (e) => {
            handleFieldBlur(fieldKey, e.target.value)
            setEditing(false)
        }
        return (
            <span className="inline-flex items-center gap-1.5">
                {Icon && <Icon className="w-4 h-4 text-gray-400" />}
                <input
                    autoFocus
                    type={type}
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => handleLocalChange(fieldKey, e.target.value)}
                    onBlur={finish}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') finish(e)
                        if (e.key === 'Escape') setEditing(false)
                    }}
                    className={`rounded-md border border-gray-300 px-2 py-1 outline-none focus:border-blue-500 ${inputClassName}`}
                />
            </span>
        )
    }

    return (
        <button
            type="button"
            onClick={() => setEditing(true)}
            className={`group inline-flex items-center gap-1.5 text-left ${displayClassName}`}
        >
            {Icon && <Icon className="w-4 h-4 text-gray-400" />}
            <span className={value ? '' : 'text-gray-400 italic'}>
                {value || placeholder}
            </span>
            <Pencil className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
    )
}

// Click-to-edit employee name (First + Last) on the hero card.
function InlineName({ controller }) {
    const { localState, handleLocalChange, handleFieldBlur } = controller
    const [editing, setEditing] = useState(false)
    const first = localState.First_Name ?? ''
    const last = localState.Last_Name ?? ''
    const fullName = [first, last].filter(Boolean).join(' ') || 'Employee'

    if (editing) {
        const nameInput =
            'w-40 text-2xl font-bold text-gray-900 rounded-md border border-gray-300 px-2 py-1 outline-none focus:border-blue-500'
        return (
            <div
                className="flex flex-wrap gap-2"
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                        setEditing(false)
                }}
            >
                <input
                    autoFocus
                    value={first}
                    placeholder="First name"
                    onChange={(e) =>
                        handleLocalChange('First_Name', e.target.value)
                    }
                    onBlur={(e) => handleFieldBlur('First_Name', e.target.value)}
                    onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
                    className={nameInput}
                />
                <input
                    value={last}
                    placeholder="Last name"
                    onChange={(e) =>
                        handleLocalChange('Last_Name', e.target.value)
                    }
                    onBlur={(e) => handleFieldBlur('Last_Name', e.target.value)}
                    onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
                    className={nameInput}
                />
            </div>
        )
    }

    return (
        <button
            type="button"
            onClick={() => setEditing(true)}
            className="group inline-flex items-center gap-2 text-left"
        >
            <h2 className="text-3xl font-bold text-gray-900 truncate">
                {fullName}
            </h2>
            <Pencil className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
        </button>
    )
}

export function EmployeeProfileForm({ controller }) {
    const { localState, handleLocalChange, handleFieldBlur, loading } = controller

    const subtitle = [localState.Job_Title, localState.Department]
        .filter(Boolean)
        .join('  ·  ')

    const bindFile = (fieldKey) => ({
        value: localState[fieldKey],
        onChange: (val) => handleLocalChange(fieldKey, val),
        onBlur: (val) => handleFieldBlur(fieldKey, val),
        disabled: loading,
    })

    return (
        <div className="space-y-6">
            {/* Hero */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 flex flex-col sm:flex-row gap-8">
                <div className="shrink-0">
                    <ImageField field={PROFILE_IMAGE_FIELD} {...bindFile('Profile_Image')} />
                </div>
                <div className="flex-1 min-w-0">
                    <InlineName controller={controller} />
                    {subtitle && (
                        <p className="text-gray-500 mt-1">{subtitle}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                        {localState.Employment_Status && (
                            <Badge>{localState.Employment_Status}</Badge>
                        )}
                        {localState.Employee_ID && (
                            <Badge variant="outline">
                                ID: {localState.Employee_ID}
                            </Badge>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-gray-600">
                        <InlineField
                            controller={controller}
                            fieldKey="Work_Email"
                            type="email"
                            icon={Mail}
                            placeholder="Add work email"
                            inputClassName="text-sm w-56"
                        />
                        <InlineField
                            controller={controller}
                            fieldKey="Phone_Number"
                            icon={Phone}
                            placeholder="Add phone number"
                            inputClassName="text-sm w-44"
                        />
                    </div>
                </div>
            </div>

            {/* Detail sections */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Section icon={User} title="Personal Information">
                    <TextField controller={controller} fieldKey="First_Name" label="First Name" />
                    <TextField controller={controller} fieldKey="Last_Name" label="Last Name" />
                    <TextField controller={controller} fieldKey="Date_of_Birth" label="Date of Birth" type="date" />
                    <ChoiceField controller={controller} fieldKey="Gender" label="Gender" options={GENDER_OPTIONS} />
                    <TextField controller={controller} fieldKey="Nationality" label="Nationality" />
                    <ChoiceField controller={controller} fieldKey="Marital_Status" label="Marital Status" options={MARITAL_OPTIONS} />
                </Section>

                <Section icon={Mail} title="Contact">
                    <TextField controller={controller} fieldKey="Personal_Email" label="Personal Email" type="email" />
                    <TextField controller={controller} fieldKey="Work_Email" label="Work Email" type="email" />
                    <TextField controller={controller} fieldKey="Phone_Number" label="Phone Number" />
                </Section>

                <Section icon={MapPin} title="Address">
                    <TextField controller={controller} fieldKey="Address_Line_1" label="Address Line 1" full />
                    <TextField controller={controller} fieldKey="Address_Line_2" label="Address Line 2" full />
                    <TextField controller={controller} fieldKey="City" label="City" />
                    <TextField controller={controller} fieldKey="State_Province" label="State / Province" />
                    <TextField controller={controller} fieldKey="Postal_Code" label="Postal Code" />
                </Section>

                <Section icon={Briefcase} title="Employment">
                    <TextField controller={controller} fieldKey="Employee_ID" label="Employee ID" />
                    <TextField controller={controller} fieldKey="Department" label="Department" />
                    <TextField controller={controller} fieldKey="Job_Title" label="Job Title" />
                    <TextField controller={controller} fieldKey="Hire_Date" label="Hire Date" type="date" />
                    <ChoiceField controller={controller} fieldKey="Employment_Status" label="Employment Status" options={EMPLOYMENT_OPTIONS} />
                </Section>

                <Section icon={Phone} title="Emergency Contact">
                    <TextField controller={controller} fieldKey="Contact_Name" label="Contact Name" />
                    <TextField controller={controller} fieldKey="Relationship" label="Relationship" />
                    <TextField controller={controller} fieldKey="Contact_Phone_Number" label="Phone Number" />
                    <TextField controller={controller} fieldKey="Contact_Email" label="Email" type="email" />
                </Section>

                <Section icon={Award} title="Skills & Certifications">
                    <TextField controller={controller} fieldKey="Skills" label="Skills" full />
                    <TextField controller={controller} fieldKey="Certifications" label="Certifications" full />
                </Section>
            </div>

            {/* Documents */}
            <Section icon={Briefcase} title="Documents">
                <div className="sm:col-span-2">
                    <AttachmentField field={RESUME_FIELD} {...bindFile('Resume_CV')} />
                </div>
            </Section>

            {/* Save / Reset */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <FormActions controller={controller} />
            </div>
        </div>
    )
}
