// Turns the names found in a text into problems. `installed` is the project's package, or null.
const { nearest } = require('./suggest');

const SEVERITIES = ['error', 'warning', 'information'];

function diagnose(found, index, installed, severity) {
  if (!SEVERITIES.includes(severity)) return [];
  const stale = installed && installed.version !== index.version;
  const level = stale ? 'information' : severity;
  const where = stale ? ` Data is for Ristrel ${index.version}; this project has ${installed.version}.` : '';
  const problems = [];
  // A name that begins a known name is probably still being typed.
  const begins = (name, known) => [...known].some((candidate) => candidate.startsWith(name));
  const report = (item, message, extra = {}) => problems.push({ start: item.start, end: item.end, severity: level, message: message + where, ...extra });

  for (const item of found) {
    if (item.kind === 'class') {
      const entry = index.classes.get(item.name);
      if (!entry && !installed?.classes.has(item.name)) {
        const suggestion = nearest(item.name, [...index.classes.keys(), ...(installed?.classes ?? [])]);
        report(item, `"${item.name}" is not a Ristrel class.${suggestion ? ` Did you mean "${suggestion}"?` : ''}`, { code: 'unknown-class', suggestion, partial: begins(item.name, index.classes.keys()) });
      } else if (entry?.kind === 'component' && !entry.package && installed && !installed.classes.has(item.name)) {
        problems.push({ start: item.start, end: item.end, severity: 'warning', message: `"${item.name}" is not in the installed Ristrel ${installed.version}. Update the package.`, code: 'not-installed' });
      }
    } else if (item.kind === 'attribute') {
      if (!index.attributes.has(item.name)) {
        const suggestion = nearest(item.name, index.attributes.keys());
        report(item, `"${item.name}" is not a Ristrel data attribute.${suggestion ? ` Did you mean "${suggestion}"?` : ''}`, { code: 'unknown-attribute', suggestion, partial: begins(item.name, index.attributes.keys()) });
      }
    } else if (item.kind === 'value') {
      const values = index.attributes.get(item.attribute)?.values ?? [];
      if (values.length && !values.includes(item.name)) {
        const suggestion = nearest(item.name, values);
        report(item, `"${item.name}" is not a value of ${item.attribute}. Use ${values.join(', ')}.${suggestion ? ` Did you mean "${suggestion}"?` : ''}`, { code: 'unknown-value', suggestion });
      }
    } else if (item.kind === 'property' && !index.properties.has(item.name) && !installed?.properties.has(item.name)) {
      const suggestion = nearest(item.name, [...index.properties.keys(), ...(installed?.properties ?? [])]);
      report(item, `"${item.name}" is not a Ristrel custom property.${suggestion ? ` Did you mean "${suggestion}"?` : ''}`, { code: 'unknown-property', suggestion, partial: begins(item.name, index.properties.keys()) });
    }
  }
  return problems;
}

module.exports = { diagnose, SEVERITIES };
