import { TextField, TextFieldProps } from "@mui/material"

/**
 * Formatea hasta 8 dígitos como dd/mm/yyyy (inserta / automáticamente).
 */
function formatDateDigits(digits: string): string {
  const d = digits.replace(/\D/g, "").slice(0, 8)
  let out = d.slice(0, 2)
  if (d.length > 2) out += "/" + d.slice(2, 4)
  if (d.length > 4) out += "/" + d.slice(4, 8)
  return out
}

export interface DateFieldProps extends Omit<TextFieldProps, "value" | "onChange"> {
  value: string
  onChange: (value: string) => void
}

/**
 * Campo de fecha dd/mm/aaaa: solo permite dígitos y autoformatea con /.
 * El usuario escribe números y se saltan/insertan los slash solos.
 */
export default function DateField({ value, onChange, ...rest }: DateFieldProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 8)
    onChange(formatDateDigits(digits))
  }

  return (
    <TextField
      {...rest}
      value={value}
      onChange={handleChange}
      placeholder="dd/mm/aaaa"
      inputProps={{
        inputMode: "numeric",
        maxLength: 10,
        pattern: "[0-9/]*",
        "aria-label": rest.label as string
      }}
    />
  )
}
