import { cn } from "@/lib/utils"

interface RegisterProgressProps {
  /** Paso actual (1-based), máximo `totalSteps`. */
  currentStep: number
  totalSteps: number
  ariaLabel: string
}

export function RegisterProgress({
  currentStep,
  totalSteps,
  ariaLabel,
}: RegisterProgressProps) {
  return (
    <div
      className="mb-8 flex gap-1"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-valuenow={currentStep}
      aria-label={ariaLabel}
    >
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepIndex = i + 1
        const isActive = stepIndex <= currentStep
        return (
          <div
            key={stepIndex}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              isActive ? "bg-[#1E3A8A]" : "bg-[#E2E8F0]"
            )}
          />
        )
      })}
    </div>
  )
}
