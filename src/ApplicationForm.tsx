import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { today } from "./dates";
import { STATUSES, type ApplicationDraft, type JobApplication, type Status } from "./types";
import { validateDraft, type DraftErrors } from "./validation";

type Props = {
  /** The application being edited, or null when adding a new one */
  editing: JobApplication | null;
  onSave: (draft: ApplicationDraft) => void;
  onCancel: () => void;
};

function emptyDraft(): ApplicationDraft {
  return { company: "", role: "", status: "Applied", appliedOn: today(), followUpOn: "" };
}

export function ApplicationForm({ editing, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<ApplicationDraft>(editing ?? emptyDraft);
  const [errors, setErrors] = useState<DraftErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  // The form is a new component for each application (see the key in App),
  // so this runs once when editing starts
  useEffect(() => {
    if (editing) {
      focusField("company");
    }
  }, [editing]);

  function update(changes: Partial<ApplicationDraft>) {
    const next = { ...draft, ...changes };
    setDraft(next);

    // Clear an error as soon as it is fixed, but do not show new ones while typing
    const remaining = validateDraft(next, today());
    setErrors((current) =>
      Object.fromEntries(
        Object.keys(current)
          .filter((field) => field in remaining)
          .map((field) => [field, remaining[field as keyof DraftErrors]]),
      ),
    );
  }

  function focusField(name: string) {
    formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const found = validateDraft(draft, today());
    setErrors(found);

    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    onSave({ ...draft, company: draft.company.trim(), role: draft.role.trim() });

    if (!editing) {
      setDraft(emptyDraft());
      focusField("company");
    }
  }

  /** Links an input to its error message for screen readers. */
  function errorProps(field: keyof DraftErrors) {
    return {
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field] ? `${field}-error` : undefined,
    };
  }

  return (
    <form ref={formRef} className="form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? "Edit application" : "Add an application"}</h2>

      <Field name="company" label="Company" error={errors.company}>
        <input
          id="company"
          name="company"
          autoComplete="off"
          value={draft.company}
          onChange={(event) => update({ company: event.target.value })}
          {...errorProps("company")}
        />
      </Field>

      <Field name="role" label="Role" error={errors.role}>
        <input
          id="role"
          name="role"
          autoComplete="off"
          value={draft.role}
          onChange={(event) => update({ role: event.target.value })}
          {...errorProps("role")}
        />
      </Field>

      <Field name="status" label="Status">
        <select
          id="status"
          name="status"
          value={draft.status}
          onChange={(event) => update({ status: event.target.value as Status })}
        >
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </Field>

      <Field name="appliedOn" label="Date applied" error={errors.appliedOn}>
        <input
          id="appliedOn"
          name="appliedOn"
          type="date"
          max={today()}
          value={draft.appliedOn}
          onChange={(event) => update({ appliedOn: event.target.value })}
          {...errorProps("appliedOn")}
        />
      </Field>

      <Field name="followUpOn" label="Follow up on (optional)" error={errors.followUpOn}>
        <input
          id="followUpOn"
          name="followUpOn"
          type="date"
          min={draft.appliedOn}
          value={draft.followUpOn}
          onChange={(event) => update({ followUpOn: event.target.value })}
          {...errorProps("followUpOn")}
        />
      </Field>

      <div className="actions">
        <button type="submit">{editing ? "Save changes" : "Add application"}</button>
        {editing && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

type FieldProps = {
  name: string;
  label: string;
  error?: string;
  children: ReactNode;
};

function Field({ name, label, error, children }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children}
      {error && (
        <p className="field-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
