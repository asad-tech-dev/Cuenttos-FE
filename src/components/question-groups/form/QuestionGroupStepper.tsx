"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { STEPS, Step } from "./questionGroupFormConfig";

interface QuestionGroupStepperProps {
  currentStep: Step;
  loading: boolean;
  onStepClick: (step: Step) => void;
}

/** Numbered step indicators joined by progress bars; clickable to navigate. */
export default function QuestionGroupStepper({
  currentStep,
  loading,
  onStepClick,
}: QuestionGroupStepperProps) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      {STEPS.map((step, index) => {
        const isCompleted = currentStep > step.number;
        const isActive = currentStep === step.number;

        return (
          <div key={step.number} className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => onStepClick(step.number)}
              disabled={loading}
              className="group flex items-center gap-3 focus:outline-none disabled:cursor-not-allowed cursor-pointer"
              aria-current={isActive ? "step" : undefined}
            >
              <motion.div
                animate={{ scale: isActive ? 1.06 : 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                className={`relative flex h-[40px] w-[40px] items-center justify-center rounded-full text-[14px] font-semibold transition-colors duration-300 ${
                  isCompleted || isActive
                    ? "bg-violet text-white"
                    : "bg-gray-6 text-gray-7 group-hover:bg-light-violet group-hover:text-violet"
                } ${
                  isActive ? "shadow-[0_8px_24px_rgba(93,77,190,0.35)]" : ""
                }`}
              >
                {isActive && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-violet/30"
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 1.1, opacity: 0 }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                )}
                <AnimatePresence mode="wait" initial={false}>
                  {isCompleted ? (
                    <motion.span
                      key="check"
                      initial={{ scale: 0.4, opacity: 0, rotate: -45 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="relative"
                    >
                      <Check size={18} strokeWidth={3} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="num"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="relative"
                    >
                      {step.number}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>

              <div className="hidden flex-col items-start text-left sm:flex">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                    isActive || isCompleted ? "text-violet" : "text-gray-7"
                  }`}
                >
                  Step {step.number}
                </span>
                <span
                  className={`text-[14px] font-semibold transition-colors ${
                    isActive
                      ? "text-subtle-black"
                      : isCompleted
                        ? "text-dark-gray"
                        : "text-gray-7"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </button>

            {index < STEPS.length - 1 && (
              <div className="relative h-[3px] w-12 overflow-hidden rounded-full bg-light-gray sm:w-24">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-violet"
                  initial={false}
                  animate={{ width: isCompleted ? "100%" : "0%" }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
