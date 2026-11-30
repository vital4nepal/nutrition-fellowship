import { Info } from 'lucide-react';

// A keyboard reachable button that opens the explanation of a section.
const InfoButton = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`About ${label}`}
    className="-my-3 flex h-11 w-11 shrink-0 items-center justify-center text-green transition-colors hover:text-deep"
  >
    <Info className="h-5 w-5" aria-hidden="true" />
  </button>
);

export default InfoButton;
