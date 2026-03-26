// components/common/UI/Stepper.jsx
const Stepper = ({ steps, currentStep }) => {
  const progressPercent =
    ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="mb-10">
      <div className="relative flex items-center">
        
        {/* Zone de la ligne (entre les cercles) */}
        <div className="absolute left-0 right-0 top-1/3 -translate-y-1/2 px-[calc(50%/3)]">
          {/* Ligne de fond */}
          <div className="relative h-1 bg-gray-200 rounded-full">
            {/* Ligne active */}
            <div
              className="absolute left-0 top-0 h-1 bg-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        {steps.map((step) => {
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;

          return (
            <div
              key={step.id}
              className="relative z-10 flex-1 flex flex-col items-center text-center"
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold border-2 transition-all duration-300 ${
                  isCompleted
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : isActive
                    ? "bg-white border-indigo-600 text-indigo-600 shadow-lg"
                    : "bg-white border-gray-300 text-gray-400"
                }`}
              >
                {step.id}
              </div>

              <span
                className={`mt-2 text-sm font-medium ${
                  isActive ? "text-indigo-700" : "text-gray-500"
                }`}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Stepper;
