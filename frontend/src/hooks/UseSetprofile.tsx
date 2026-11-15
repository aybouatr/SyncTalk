
import { type FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "./useRegisterData";
import useNationalities from "../services/country";
import {
  parseBirthDate,
  formatBirthDate,
  daysInMonth,
  validate,
  type BirthDate,
  type Errors,
  type Option,
  LEAP_YEAR,
} from "../utils/setYourProfileHelpers";    

export default function useSetProfile() {
const navigate = useNavigate();
  const { data, updateData } = useRegisterData();
  const {
    data: countries = [],
    isLoading: countriesLoading,
    isError: countriesError,
    refetch: refetchCountries,
  } = useNationalities();

  const [birth, setBirth] = useState<BirthDate>(() => parseBirthDate(data.dateOfBirth));
  const [countryName, setCountryName] = useState(data.nationality);
  const country = countries.find((option) => option.label === countryName) ?? null;
  const [submitted, setSubmitted] = useState(false);
  const errors: Errors = submitted ? validate(birth, country) : {};
  const dayOptions = useMemo<Option[]>(() => {
    const month = Number(birth.month) || 1;
    const year = Number(birth.year) || LEAP_YEAR;
    return Array.from({ length: daysInMonth(month, year) }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [birth.month, birth.year]);

  const handleBirthChange = (name: keyof BirthDate, value: string) => {
    setBirth((prev) => {
      const next = { ...prev, [name]: value };
      if (next.day && next.month) {
        const max = daysInMonth(
          Number(next.month),
          Number(next.year) || LEAP_YEAR
        );
        if (Number(next.day) > max) next.day = "";
      }
      return next;
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);

    if (Object.keys(validate(birth, country)).length > 0) return;
    updateData({
      dateOfBirth: formatBirthDate(birth),
      nationality: country!.label,
    });
    navigate("/setphonenumber");
  };
  return {
    birth,
    country,
    countries,
    countriesLoading,
    countriesError,
    refetchCountries,
    errors,
    handleBirthChange,
    handleSubmit,
    dayOptions,
    setCountryName,
  };
}