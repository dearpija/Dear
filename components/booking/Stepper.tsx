const STEP_LABELS = ["เลือกบริการ", "เลือกวัน", "เลือกเวลา", "กรอกข้อมูล", "ยินยอมข้อมูล"];

export function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="stepper">
      {STEP_LABELS.map((label, i) => {
        const n = i + 1;
        let cls = "step";
        if (n < currentStep) cls += " done";
        if (n === currentStep) cls += " active";
        return (
          <div key={label} className={cls}>
            <span className="num">0{n}</span>
            {label}
          </div>
        );
      })}
    </div>
  );
}
