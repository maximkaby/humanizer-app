import { ChipGroup, type ChipOption } from '@/components/ui/chip-group';
import { SectionHeader } from '@/components/ui/grouped-list';

type Props<T extends string> = {
  title: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** A titled row of capsules for one rewrite option: Purpose, Strength or Tone. */
export function OptionChips<T extends string>({ title, options, value, onChange }: Props<T>) {
  return (
    <>
      <SectionHeader title={title} />
      <ChipGroup options={options} value={value} onChange={onChange} accessibilityLabel={title} />
    </>
  );
}
