"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { FontScale, Question, StudentAnswer } from "@/types/cbt";

interface QuestionRendererProps {
  question: Question;
  answer: StudentAnswer | undefined;
  onChange: (next: StudentAnswer) => void;
  fontScale?: FontScale;
  disabled?: boolean;
  showAnswerKey?: boolean;
}

const QUESTION_TYPE_LABELS: Record<Question["type"], string> = {
  PG: "Pilihan Ganda",
  PGK: "Pilihan Ganda Kompleks",
  BS: "Benar / Salah",
  MATCHING: "Menjodohkan",
};

const PROMPT_SIZE_CLASS: Record<FontScale, string> = {
  sm: "text-[14px]",
  md: "text-[16px]",
  lg: "text-[18px]",
};

const OPTION_SIZE_CLASS: Record<FontScale, string> = {
  sm: "text-[13px]",
  md: "text-[15px]",
  lg: "text-[17px]",
};

export function QuestionRenderer({
  question,
  answer,
  onChange,
  fontScale = "md",
  disabled = false,
  showAnswerKey = false,
}: QuestionRendererProps) {
  const promptSize = PROMPT_SIZE_CLASS[fontScale];
  const optionSize = OPTION_SIZE_CLASS[fontScale];

  return (
    <div>
      {/* Header nomor & tipe soal */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex h-8 min-w-[32px] items-center justify-center rounded-[8px] bg-[#2563EB] px-2.5 text-[14px] font-bold text-white tabular-nums">
          {question.number}
        </span>
        <Badge tone="primary">{QUESTION_TYPE_LABELS[question.type]}</Badge>
      </div>

      {/* Teks Pertanyaan */}
      <p
        className={[
          "font-medium leading-relaxed text-[#1F2937]",
          promptSize,
        ].join(" ")}
      >
        {question.prompt}
      </p>

      {/* 1. Pilihan Ganda (PG) */}
      {question.type === "PG" && question.options ? (
        <div role="radiogroup" aria-label={`Pilihan soal ${question.number}`} className="mt-5 space-y-2.5">
          {question.options.map((opt) => {
            const selected = answer === opt.id;
            const isKey = showAnswerKey && question.answerKey === opt.id;
            return (
              <label
                key={opt.id}
                className={[
                  "flex min-h-[48px] items-center gap-3.5 rounded-[12px] border px-4 py-3 transition-colors",
                  disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
                  selected
                    ? "border-[#2563EB] bg-[#EFF6FF]"
                    : "border-[#E5EAF2] bg-white hover:bg-[#F8FAFC]",
                ].join(" ")}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={opt.id}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onChange(opt.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={[
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold",
                    selected
                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[#CBD5E1] bg-white text-[#475569]",
                  ].join(" ")}
                >
                  {opt.id}
                </span>
                <span className={["flex-1 text-[#1F2937]", optionSize].join(" ")}>
                  {opt.text}
                </span>
                {isKey ? (
                  <Badge tone="success">Kunci</Badge>
                ) : null}
              </label>
            );
          })}
        </div>
      ) : null}

      {/* 2. Pilihan Ganda Kompleks (PGK) */}
      {question.type === "PGK" && question.options ? (
        <div className="mt-5 space-y-2.5">
          <p className="text-[12px] font-medium text-[#64748B]">
            Pilih lebih dari satu jawaban yang benar.
          </p>
          {question.options.map((opt) => {
            const currentArr = Array.isArray(answer) ? answer : [];
            const selected = currentArr.includes(opt.id);
            const isKey =
              showAnswerKey &&
              Array.isArray(question.answerKey) &&
              question.answerKey.includes(opt.id);

            const toggleOption = () => {
              if (disabled) return;
              const next = selected
                ? currentArr.filter((id) => id !== opt.id)
                : [...currentArr, opt.id];
              onChange(next);
            };

            return (
              <label
                key={opt.id}
                className={[
                  "flex min-h-[48px] items-center gap-3.5 rounded-[12px] border px-4 py-3 transition-colors",
                  disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
                  selected
                    ? "border-[#2563EB] bg-[#EFF6FF]"
                    : "border-[#E5EAF2] bg-white hover:bg-[#F8FAFC]",
                ].join(" ")}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={disabled}
                  onChange={toggleOption}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={[
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border",
                    selected
                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[#CBD5E1] bg-white text-transparent",
                  ].join(" ")}
                >
                  <Check className="h-4 w-4" />
                </span>
                <span className={["flex-1 text-[#1F2937]", optionSize].join(" ")}>
                  <strong className="mr-1.5">{opt.id}.</strong>
                  {opt.text}
                </span>
                {isKey ? <Badge tone="success">Kunci</Badge> : null}
              </label>
            );
          })}
        </div>
      ) : null}

      {/* 3. Benar / Salah (BS) */}
      {question.type === "BS" && question.statements ? (
        <div className="mt-5 space-y-3">
          <div className="overflow-hidden rounded-[12px] border border-[#E5EAF2]">
            <table className="w-full border-collapse text-left">
              <thead className="hidden bg-[#F8FAFC] sm:table-header-group">
                <tr className="border-b border-[#E5EAF2] text-[13px] font-semibold text-[#475569]">
                  <th className="px-4 py-3">Pernyataan</th>
                  <th className="w-28 px-3 py-3 text-center">
                    {question.trueLabel ?? "Benar"}
                  </th>
                  <th className="w-28 px-3 py-3 text-center">
                    {question.falseLabel ?? "Salah"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] bg-white">
                {question.statements.map((stmt, idx) => {
                  const currentArr = Array.isArray(answer)
                    ? [...answer]
                    : question.statements!.map(() => "");
                  const val = currentArr[idx] || "";
                  const keyVal =
                    showAnswerKey && Array.isArray(question.answerKey)
                      ? question.answerKey[idx]
                      : null;

                  const setRowValue = (choice: "B" | "S") => {
                    if (disabled) return;
                    const updated = question.statements!.map((_, i) =>
                      i === idx ? choice : currentArr[i] || ""
                    );
                    onChange(updated);
                  };

                  return (
                    <tr
                      key={stmt.id}
                      className="flex flex-col gap-3 p-4 sm:table-row sm:p-0"
                    >
                      <td className={["sm:px-4 sm:py-3.5 text-[#1F2937]", optionSize].join(" ")}>
                        <span>{stmt.text}</span>
                        {keyVal ? (
                          <span className="ml-2 inline-block">
                            <Badge tone="success">
                              Kunci: {keyVal === "B" ? question.trueLabel ?? "Benar" : question.falseLabel ?? "Salah"}
                            </Badge>
                          </span>
                        ) : null}
                      </td>
                      <td className="sm:px-3 sm:py-3.5 sm:text-center">
                        <button
                          type="button"
                          disabled={disabled}
                          aria-pressed={val === "B"}
                          onClick={() => setRowValue("B")}
                          className={[
                            "min-h-[44px] w-full rounded-[8px] border px-3 text-[13px] font-semibold sm:w-24",
                            val === "B"
                              ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                              : "border-[#E5EAF2] bg-white text-[#475569] hover:bg-[#F8FAFC]",
                          ].join(" ")}
                        >
                          {question.trueLabel ?? "Benar"}
                        </button>
                      </td>
                      <td className="sm:px-3 sm:py-3.5 sm:text-center">
                        <button
                          type="button"
                          disabled={disabled}
                          aria-pressed={val === "S"}
                          onClick={() => setRowValue("S")}
                          className={[
                            "min-h-[44px] w-full rounded-[8px] border px-3 text-[13px] font-semibold sm:w-24",
                            val === "S"
                              ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                              : "border-[#E5EAF2] bg-white text-[#475569] hover:bg-[#F8FAFC]",
                          ].join(" ")}
                        >
                          {question.falseLabel ?? "Salah"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* 4. Menjodohkan (Matching) */}
      {question.type === "MATCHING" && question.premises && question.responses ? (
        <div className="mt-5 space-y-3">
          <p className="text-[12px] font-medium text-[#64748B]">
            Pilih pasangan yang sesuai untuk setiap pernyataan di sebelah kiri.
          </p>
          {question.premises.map((premise) => {
            const currentMap =
              answer && typeof answer === "object" && !Array.isArray(answer)
                ? (answer as Record<string, string>)
                : {};
            const selectedRespId = currentMap[premise.id] ?? "";
            const keyMap =
              showAnswerKey &&
              question.answerKey &&
              typeof question.answerKey === "object" &&
              !Array.isArray(question.answerKey)
                ? (question.answerKey as Record<string, string>)
                : null;

            return (
              <div
                key={premise.id}
                className="flex flex-col gap-2.5 rounded-[12px] border border-[#E5EAF2] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className={["font-medium text-[#1F2937]", optionSize].join(" ")}>
                  <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F1F5F9] text-[12px] font-bold text-[#475569]">
                    {premise.id}
                  </span>
                  {premise.text}
                  {keyMap?.[premise.id] ? (
                    <span className="ml-2 inline-block">
                      <Badge tone="success">Kunci: {keyMap[premise.id]}</Badge>
                    </span>
                  ) : null}
                </div>

                <div className="sm:w-56">
                  <label
                    htmlFor={`match-${question.id}-${premise.id}`}
                    className="sr-only"
                  >
                    Pasangan untuk {premise.text}
                  </label>
                  <select
                    id={`match-${question.id}-${premise.id}`}
                    disabled={disabled}
                    value={selectedRespId}
                    onChange={(e) => {
                      onChange({
                        ...currentMap,
                        [premise.id]: e.target.value,
                      });
                    }}
                    className={[
                      "min-h-[44px] w-full rounded-[8px] border px-3 text-[14px] font-medium",
                      selectedRespId
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#E5EAF2] bg-white text-[#1F2937]",
                    ].join(" ")}
                  >
                    <option value="">-- Pilih Pasangan --</option>
                    {question.responses!.map((resp) => (
                      <option key={resp.id} value={resp.id}>
                        {resp.id}. {resp.text}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
