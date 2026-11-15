import Select from "react-select";
import type { LanguageOption } from "../utils/LanguageLevelHelpers";

export default function LanguageSelect({
  inputId,
  options,
  isLoading,
  value,
  exclude,
  onChange,
}: {
  inputId: string;
  options: LanguageOption[];
  isLoading: boolean;
  value: LanguageOption | null;
  exclude?: string; // the language picked in the other select
  onChange: (option: LanguageOption | null) => void;
}) {
  return (
    <Select<LanguageOption>
      inputId={inputId}
      options={options}
      isLoading={isLoading}
      isDisabled={isLoading}
      loadingMessage={() => "Loading languages..."}
      getOptionValue={(option) => option.language}
      getOptionLabel={(option) => option.language}
      value={value}
      onChange={onChange}
      isOptionDisabled={(option) => option.language === exclude}
      placeholder={isLoading ? "Loading..." : "Choose a language"}
      formatOptionLabel={(option) => (
        <span className="flex items-center gap-2">
          <span aria-hidden="true">{option.flag}</span>
          {option.language}
        </span>
      )}
      unstyled
      classNames={{
        control: ({ isFocused }) =>
          `flex w-full cursor-pointer items-center rounded-xl border bg-white px-4 py-3 text-sm transition ${
            isFocused ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-300 hover:border-slate-400"
          }`,
        valueContainer: () => "flex flex-1 items-center gap-1",
        placeholder: () => "text-slate-400",
        singleValue: () => "text-slate-900",
        dropdownIndicator: () => "pl-2 text-slate-500",
        menu: () => "mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white text-sm shadow-lg",
        option: ({ isFocused, isSelected, isDisabled }) =>
          `px-4 py-2.5 ${
            isDisabled
              ? "cursor-not-allowed text-slate-300"
              : isSelected
              ? "cursor-pointer bg-indigo-600 text-white"
              : isFocused
              ? "cursor-pointer bg-indigo-50 text-slate-900"
              : "cursor-pointer text-slate-700"
          }`,
        noOptionsMessage: () => "px-4 py-3 text-slate-500",
      }}
    />
  );
}