type Props = {
  id: string;
  label: string;
  type: "text" | "email" | "password" | "url";
  value: string;
  required?: boolean;
  onChange: (_value: string) => void;
};

/**
 * A reusable form field component for authentication forms (login and register). It renders a labeled input with appropriate types and change handling.
 */
const AuthFormField = ({
  id,
  label,
  type,
  value,
  required = false,
  onChange,
}: Props) => {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-slate-700">
      {label}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
      />
    </label>
  );
};

export default AuthFormField;
