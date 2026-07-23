import { useState } from 'react';

export type FieldType = 'text' | 'number' | 'tel' | 'select' | 'checkbox';

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: readonly string[];
  /** Force le champ à occuper toute la largeur du formulaire dans une grille 2 colonnes. */
  fullWidth?: boolean;
}

type FormValues = Record<string, string | number | boolean>;

interface EntityFormProps {
  fields: FieldDef[];
  initialValues: object;
  submitLabel: string;
  onSubmit: (values: FormValues) => void;
  onCancel: () => void;
  /** Nombre de colonnes de la grille. Par défaut 2 si le formulaire compte plus de 4 champs, sinon 1. */
  columns?: 1 | 2;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1.5px solid #E7DED0',
  borderRadius: 8,
  fontSize: 13.5,
  color: '#1F2E35',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#6B6459',
  marginBottom: 6,
  display: 'block',
};

export function EntityForm({ fields, initialValues, submitLabel, onSubmit, onCancel, columns }: EntityFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues as FormValues);
  const colCount = columns ?? (fields.length > 4 ? 2 : 1);

  const setField = (key: string, value: string | number | boolean) =>
    setValues((v) => ({ ...v, [key]: value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values);
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${colCount}, 1fr)`,
          columnGap: 16,
          rowGap: 16,
          marginBottom: 22,
        }}
      >
        {fields.map((f) => (
          <div key={f.key} style={f.fullWidth ? { gridColumn: `span ${colCount}` } : undefined}>
            <label style={labelStyle} htmlFor={`field-${f.key}`}>
              {f.label}
            </label>
            {f.type === 'select' ? (
              <select
                id={`field-${f.key}`}
                style={{ ...inputStyle, cursor: 'pointer' }}
                value={String(values[f.key] ?? '')}
                onChange={(e) => setField(f.key, e.target.value)}
              >
                {(f.options ?? []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : f.type === 'checkbox' ? (
              <div style={{ display: 'flex', alignItems: 'center', height: 40 }}>
                <input
                  id={`field-${f.key}`}
                  type="checkbox"
                  checked={Boolean(values[f.key])}
                  onChange={(e) => setField(f.key, e.target.checked)}
                  style={{ width: 18, height: 18, cursor: 'pointer' }}
                />
              </div>
            ) : f.type === 'tel' ? (
              <input
                id={`field-${f.key}`}
                style={inputStyle}
                type="tel"
                inputMode="numeric"
                pattern="[0-9 +]*"
                placeholder="77 000 00 00"
                value={String(values[f.key] ?? '')}
                onChange={(e) => setField(f.key, e.target.value)}
              />
            ) : (
              <input
                id={`field-${f.key}`}
                style={inputStyle}
                type={f.type === 'number' ? 'number' : 'text'}
                value={String(values[f.key] ?? '')}
                onChange={(e) => setField(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 18, borderTop: '1px solid #E7DED0' }}>
        <button
          type="button"
          onClick={onCancel}
          style={{
            padding: '10px 18px',
            border: '1.5px solid #E7DED0',
            background: 'transparent',
            color: '#6B6459',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Annuler
        </button>
        <button
          type="submit"
          style={{
            padding: '10px 20px',
            border: 'none',
            background: '#164A23',
            color: '#FAF3EB',
            borderRadius: 8,
            fontFamily: "'Poppins',sans-serif",
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
