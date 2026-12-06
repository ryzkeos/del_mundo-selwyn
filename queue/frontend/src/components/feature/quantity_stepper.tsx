import { IconButton } from "@/components/common/icon_button";

interface QuantityStepperProps {
  value: number;
  min?: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
}

export function QuantityStepper({ value, min = 1, max, label, onChange }: QuantityStepperProps) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity for ${label}`}>
      <IconButton icon="minus" label="Decrease" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} />
      <span className="stepper_value" aria-live="polite">{value}</span>
      <IconButton icon="plus" label="Increase" disabled={value >= max} reason="No more stock" onClick={() => onChange(Math.min(max, value + 1))} />
    </div>
  );
}
