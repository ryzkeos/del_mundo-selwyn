import { IconButton } from "./icon_button";
import { Row } from "./row";

interface QuantityStepperProps { value: number; max: number; label: string; onChange: (value: number) => void }

export function QuantityStepper({ value, max, label, onChange }: QuantityStepperProps) {
  return (
    <Row justify="between" className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <IconButton icon="minus" label={`Remove One ${label}`} onClick={() => onChange(value - 1)} />
      <output className="stepper_value" aria-live="polite">{value}</output>
      <IconButton icon="plus" label={`Add One ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} />
    </Row>
  );
}
