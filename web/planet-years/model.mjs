// The JPL table gives periods in years. Use its Earth entry as the comparison unit.
export const dayScale = 365.25;
export function orbit(earthYears, earthPeriod, period) {
  if (!Number.isFinite(earthYears) || earthYears < 0 || earthYears > 200 ||
      ![earthPeriod,period].every(y => Number.isFinite(y) && y>0)) throw new RangeError('Invalid period');
  const raw = earthYears * (earthPeriod / period);
  const completed = Math.floor(raw);
  const fraction = raw - completed;
  return {completed, fraction, laps:raw, days:period*dayScale, next:(1-fraction)*period*dayScale};
}

const labels = {
  rejected:'Access was rejected.', quota:'The provider’s request limit was reached.',
  upstream:'The service was unavailable.', invalid:'The response could not be verified.',
  missing:'The server credential was missing.'
};
function date(s) {
  if (typeof s !== 'string' || !Number.isFinite(Date.parse(s)) ||
      new Date(s).toISOString().replace('.000Z','Z') !== s) throw new Error('Invalid date');
  return s.replace('T',' ').replace('Z',' UTC');
}
export function comparison(doc, names, edition, now=Date.now()) {
  if (!doc || !edition || doc.edition !== edition) throw new Error('Check belongs to another reference');
  if (doc.status === 'pending') return {warning:true, note:'The first comparison is pending.'};
  const {status,checkedAt,lastSuccessAt:last,matches}=doc;
  const time=date(checkedAt);
  if (Date.parse(checkedAt) > now + 300000 || !Object.hasOwn(labels,status) && status !== 'ok' ||
      (status==='ok') !== (last===checkedAt)) throw new Error('Invalid check');
  const overdue = now-Date.parse(checkedAt)>216*3600000;
  const note=[];
  if (overdue) note.push('Weekly check overdue.');
  if (status!=='ok') note.push(time+' · '+labels[status]);
  if (last===null && matches===null) return {warning:true,note:note.join(' ')+' No earlier comparison is available.'};
  const stamp=date(last);
  if (Date.parse(last)>Date.parse(checkedAt) || Object.keys(matches).length!==names.length ||
      !names.every(name=>typeof matches[name]==='boolean')) throw new Error('Invalid coverage');
  const review=names.filter(name=>!matches[name]);
  note.push((status==='ok'?'Compared ':'Previous comparison ')+stamp+' · '+(names.length-review.length)+
    ' of '+names.length+' periods agree within 0.1%.');
  if (review.length) note.push('Outside that tolerance — '+review.join(', ')+'.');
  return {warning:overdue || status!=='ok' || review.length>0,note:note.join(' '), matches};
}
