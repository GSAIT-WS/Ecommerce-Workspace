import { COMPANY_ADDRESS_LINES, COMPANY_NAME } from "@/lib/companyInfo";
import { cn } from "@/lib/utils";

/** Company name and postal address as an <address> block. */
const CompanyAddress = ({
  className,
  nameClassName,
}: {
  className?: string;
  nameClassName?: string;
}) => (
  <address className={cn("not-italic leading-relaxed", className)}>
    <span className={cn("block font-semibold", nameClassName)}>{COMPANY_NAME}</span>
    {COMPANY_ADDRESS_LINES.map((line) => (
      <span key={line} className="block">
        {line}
      </span>
    ))}
  </address>
);

export default CompanyAddress;
