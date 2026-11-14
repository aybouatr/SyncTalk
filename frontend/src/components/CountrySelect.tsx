import Select from "react-select";
import { fieldBase, fieldBorder, type Option } from "../utils/setYourProfileHelpers";

type CountrySelectProps = {
  options: Option[];
  isLoading: boolean;
  value: Option | null;
  invalid: boolean;
  describedBy?: string;
  onChange: (option: Option | null) => void;
};

export default function CountrySelect({
  options,
  isLoading,
  value,
  invalid,
  describedBy,
  onChange,
}: CountrySelectProps) {
  return (
    <Select<Option>
      inputId="nationality"
      options={options}
      isLoading={isLoading}
      isDisabled={isLoading}
      value={value}
      onChange={onChange}
      placeholder={isLoading ? "Loading..." : "Choose your nationality"}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      unstyled
      classNames={{
        control: ({ isFocused }) =>
          `${fieldBase} ${fieldBorder(invalid)} ${
            isFocused ? "ring-2 ring-blue-500" : ""
          } flex cursor-pointer items-center`,
        valueContainer: () => "flex flex-1 items-center gap-1",
        placeholder: () => "text-slate-500",
        dropdownIndicator: () => "pl-2 text-slate-500",
        menu: () =>
          "mt-1 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-lg",
        option: ({ isFocused, isSelected }) =>
          `cursor-pointer px-4 py-2 ${
            isSelected
              ? "bg-blue-600 text-white"
              : isFocused
              ? "bg-slate-100"
              : ""
          }`,
        noOptionsMessage: () => "px-4 py-3 text-slate-500",
      }}
    />
  );
}