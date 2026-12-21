import { finishes } from './finishes';

type Props = {
  finish: number;
  onSelect: (index: number) => void;
};

export default function FinishSwatches({ finish, onSelect }: Props) {
  return (
    <div className="swatches" role="group" aria-label="Housing finish">
      {finishes.map(({ name, color }, index) => (
        <button
          key={name}
          type="button"
          className={index === finish ? 'swatch selected' : 'swatch'}
          style={{ '--swatch': color } as React.CSSProperties}
          aria-label={name}
          aria-pressed={index === finish}
          title={name}
          onClick={() => onSelect(index)}
        >
          <span />
        </button>
      ))}
    </div>
  );
}
