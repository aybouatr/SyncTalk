import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "./useRegisterData";
import useInterests from "../services/interestsQuery";
import { MAX_INTERESTS, splitTotal } from "../utils/InterestsHelpers";

export default function useInterestSelection() {
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();
  const {
    data: interests = [],
    isLoading: loading,
    isError,
    refetch,
  } = useInterests();

  const [selected, setSelected] = useState<number[]>(() =>
    splitTotal(data.interest ?? 0).slice(0, MAX_INTERESTS)
  );

  const selectedInterests = interests.filter((i) =>
    selected.includes(i.valueToExtractInterests)
  );
  const atMax = selectedInterests.length >= MAX_INTERESTS;
  const canContinue = selectedInterests.length >= 1;

  const interestTotal = selectedInterests.reduce(
    (sum, i) => sum + i.valueToExtractInterests,
    0
  );

  const toggleInterest = (value: number) => {
    setSelected((prev) => {
      if (prev.includes(value)) return prev.filter((x) => x !== value);
      if (prev.length >= MAX_INTERESTS) return prev;
      return [...prev, value];
    });
  };

  function handleContinue() {
    if (!canContinue) return;
    updateData({ interest: interestTotal });
    navigate("/topics");
  }

  function handleBack() {
    updateData({ interest: selected.reduce((sum, v) => sum + v, 0) });
    navigate("/setphonenumber");
  }

  return {
    interests,
    loading,
    isError,
    refetch,
    selected,
    selectedInterests,
    atMax,
    canContinue,
    toggleInterest,
    handleContinue,
    handleBack,
  };
}