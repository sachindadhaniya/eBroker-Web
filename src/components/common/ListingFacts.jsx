import CardSvgIcon from '../cards/CardSvgIcon';
import { getDisplayValueForOption, isNonEmptyParameter } from '@/utils/helperFunction';

export default function ListingFacts({ parameters, extra = [] }) {
  const facts = (Array.isArray(parameters) ? parameters : [])
    .filter(isNonEmptyParameter)
    .map(item => ({ label: item.translated_name || item.name, value: getDisplayValueForOption(item), unit: item.unit, image: item.image }))
    .filter(item => item.label && item.value).slice(0, 4);
  for (const item of extra) {
    if (item.value && !facts.some(fact => fact.label === item.label)) facts.push(item);
  }
  if (!facts.length) return null;
  return (
    <dl className="grid w-full grid-cols-2 gap-2 rounded-xl bg-muted p-3 md:grid-cols-4">
      {facts.map(({ label, value, unit, image }, index) => (
        <div key={label + index} className="min-w-0 break-words px-1" title={label}>
          <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span aria-hidden="true" className="shrink-0 text-primary">
              <CardSvgIcon src={image} alt={label} className="h-4 w-4 object-contain" />
            </span>
            <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
          </dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {value}{typeof unit === 'string' && !String(value).toLowerCase().endsWith(unit.trim().toLowerCase()) ? ' ' + unit.trim() : ''}
          </dd>
        </div>
      ))}
    </dl>
  );
}
