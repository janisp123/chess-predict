const riga = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Riga', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export function formatBuildId(date) {
  const parts = Object.fromEntries(riga.formatToParts(date).map(({type,value})=>[type,value]));
  return `public_v1_${parts.day}${parts.month}${parts.year}_${parts.hour}.${parts.minute}`;
}
