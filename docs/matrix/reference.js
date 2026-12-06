/**
 * Full component documentation as serializable data. No UI or model execution.
 * describe() and render() accept the same canonical example selection.
 * Example controls are teaching choices; reference applicability comes from the
 * public API inventory and local documentation, never from generated code.
 */
import { getComponent, validateOptions, matchesOptions, getControls, infoSections, versions, referenceSelection } from './matrix.js';
import { factory, sourceMode } from './shared.js';
import api from './reference/api.js';
import sdkDocs from './reference/sdk-docs.js';
import { componentReference, sourceModes, configSections, sdkGroups } from './reference/components.js';
import { commonProperties, componentProperties, sdkPropertyGroups } from './reference/properties.js';
import { concepts } from './reference/concepts.js';
import { shapeProperties, detailProperties, componentDetails } from './reference/details.js';
import { compactType } from './reference/type-display.js';
import { describeType } from './reference/type-reference.js';
import { sourceDocumentation } from './reference/sources.js';

export { infoSections, configSections, sdkGroups, concepts };
export { getSourceControl, selectSource, setLoads } from './matrix.js';
export const referenceVersions = versions;
const withTypeDocumentation = property => property.type ? {
  ...property, displayType: compactType(property.type, { optional: property.optional }),
  typeDescription: describeType(property.type),
} : property;
const records = name => {
  if (name == null) return [];
  if (!api.shapes[name]) throw new Error(`Unknown reference shape: ${name}`);
  return api.shapes[name].map(id => {
    const property = api.properties[id];
    const local = { ...detailProperties[name.split(':')[0]]?.[property.name], ...shapeProperties[name]?.[property.name] };
    const detail = local.detail ?? commonProperties[property.name]?.detail;
    const prose = api.documentation[name]?.[property.name];
    return { ...withTypeDocumentation(property),
      ...(!property.description && prose ? prose : {}),
      ...(!property.description && !prose && local.description ? { description: local.description, descriptionOrigin: 'casai' } : {}),
      ...(detail ? { details: typeDetail(detail, local.appliesTo) } : {}),
    };
  });
};
function typeDetail(name, appliesTo = 'Value') {
  const detail = api.details[name];
  if (!detail) throw new Error(`Unknown reference detail: ${name}`);
  return { name, appliesTo, type: detail.type, variants: detail.variants.map(variant => ({ type: variant.type, properties: records(variant.shape) })) };
}
const byName = list => Object.fromEntries(list.map(property => [property.name, property]));
const sharedCallFields = ['context', 'toolsContext', 'abortSignal'];
const commonInheritance = 'Constructor child values replace inherited values; omitted settings inherit. Supported invocation overrides apply only to that invocation.';

function selectedSpec(component, selected) {
  const base = componentReference[component.name];
  return { factory: component.name, types: component.name, ...base,
    ...(base.variants ?? []).find(variant => matchesOptions(component, variant, selected)) };
}

function describeProperty(property, spec, { definition, mode, selected, runKeys, operationRequired, choices }) {
  const name = property.name;
  const common = commonProperties[name] ?? {};
  const own = componentProperties[spec.types]?.[name] ?? {};
  const local = { ...common, ...own, ...componentDetails[spec.types]?.[name], ...spec.overrides?.[name] };
  const nativeShape = api.shapes[`${spec.types}_native`] ? `${spec.types}_native` : null;
  const native = [byName(records(own.nativeDocs))[name], property, byName(records(nativeShape))[name], byName(records(spec.nativeDocs))[name], byName(records(common.nativeDocs))[name]]
    .find(record => record?.source?.package && record.description);
  const isMain = name === definition?.main;
  const input = { ...Object.fromEntries(records(definition ? `${spec.types}_inputs` : null).map(property => [property.name, property.type])), ...spec.inputTypes };
  const sourceKind = sourceModes[mode];
  const toolConstruction = !spec.fragment && selected.includes('asTool') && (local.toolConstruction?.[mode] ?? local.toolConstruction?.default);
  const sourceTypes = {
    direct: input.direct,
    template: input.template,
    resource: 'string', media: 'string | URL | Uint8Array | ArrayBuffer | ReadableStream<Uint8Array>', script: 'string',
    function: `(context: PreparedContext) => ${input.prepared ?? 'unknown'} | PromiseLike<${input.prepared ?? 'unknown'}>`,
  };
  const requiredAtCreation = !spec.fragment && (definition?.required.includes(name)
    || (mode?.endsWith('-name') ? name === 'loader' : definition?.inlineRequired?.includes(name))
    || (selected.includes('asTool') && (definition?.toolRequired?.includes(name) || (isMain && mode !== 'text') || toolConstruction === true)));
  const constructor = !['abortSignal', 'messageHistory'].includes(name);
  const positional = definition && ((isMain && !spec.fixedImplementation) || spec.positional?.includes(name)
    || name === 'context' && (spec.coded || spec.contextPositional || mode !== 'text' || selected.includes('asTool')));
  const locations = local.locations ?? spec.locations ?? [...(constructor ? ['construction'] : []), ...(runKeys.includes(name) ? ['run'] : []), ...(positional ? ['ordinary'] : [])];
  const owner = native?.source?.package ?? property.source?.package;
  const origin = local.origin ?? (owner?.startsWith('cascada') ? 'cascada' : owner ? 'ai-sdk' : 'casai');
  const descriptor = records('Tool').some(record => record.name === name) && !records(definition ? `${spec.types}_settings` : null).some(record => record.name === name);
  const requiredForOperation = operationRequired.includes(name) || Boolean(definition?.inlineRequired?.includes(name)) || Boolean(isMain && spec.preparedSourceRequired && mode !== 'text');
  const section = isMain || requiredAtCreation || requiredForOperation ? 'essential' : local.section ?? (descriptor ? 'variants' : 'sdk');
  const sdkGroup = local.sdkGroup ?? Object.entries(sdkPropertyGroups).find(([, names]) => names.includes(name))?.[0] ?? 'operation';
  const type = local.type ?? (isMain && sourceKind ? sourceTypes[sourceKind.value] : property.type);
  const sourceDescription = isMain && sourceKind && sourceKind.value !== 'direct' ? sourceDocumentation(mode, definition, spec).description : null;
  const operations = spec.operationForms?.filter(form => records(form.shape).some(property => property.name === name)).map(form => form.operation);
  return {
    id: name, name, type, displayType: compactType(type, { optional: !requiredAtCreation, alternative: isMain || local.type ? undefined : native?.type }),
    typeDescription: describeType(type),
    description: sourceDescription ?? local.description ?? native?.description ?? property.description ?? '',
    descriptionOrigin: sourceDescription || local.description ? 'casai' : native?.source?.package ?? 'casai',
    default: Object.hasOwn(local, 'default') ? local.default : property.tags?.find(tag => ['default', 'defaultValue'].includes(tag.name))?.text ?? native?.tags?.find(tag => ['default', 'defaultValue'].includes(tag.name))?.text ?? null,
    required: { construction: Boolean(requiredAtCreation), operation: requiredForOperation,
      ...(typeof toolConstruction === 'string' ? { constructionWhen: toolConstruction } : {}),
      description: local.required ?? (requiredAtCreation ? 'Required when constructing the finished component, possibly inherited.' : isMain ? 'Must resolve from configuration or invocation unless an alternative native input satisfies the operation.' : 'Optional.') },
    locations, override: local.override ?? spec.override ?? (runKeys.includes(name) ? 'Supported through .run(); see the property-specific merge/clearing rule.' : 'Fixed at construction; derive a component to replace it.'),
    inheritance: local.inheritance ?? commonInheritance,
    scope: local.scope ?? 'component', origin, adaptation: local.adaptation ?? null,
    applicability: { component: spec.factory, sourceMode: isMain || local.sourceModes ? mode ?? null : null, operations: local.operations ?? (operations?.length ? operations : null) },
    section, sdkGroup, notes: local.notes ?? null,
    sourceMode: isMain ? mode : null,
    relatedOptions: choices.filter(choice => choice.properties.includes(name)).map(choice => choice.id),
    upstream: native?.source?.package ? { ...native.source, description: native.description, type: native.type, tags: native.tags } : null,
    source: property.source ?? null,
    nested: local.nested ? records(local.nested) : [],
    details: local.detail ? typeDetail(local.detail, local.appliesTo) : null,
    deprecated: property.tags?.find(tag => tag.name === 'deprecated')?.text ?? native?.tags?.find(tag => tag.name === 'deprecated')?.text ?? null,
    aliasFor: local.aliasFor ?? null,
  };
}

function methodReference(method, properties) {
  const { settings, omit = [], ...details } = method;
  const names = [...new Set([...(method.properties ?? []), ...(settings === 'run' ? Object.values(properties).filter(property => property.locations.includes('run')).map(property => property.name) : [])])].filter(name => !omit.includes(name));
  return { ...details,
    arguments: method.shape ? records(method.shape).map(property => ({ ...property, ...method.argumentOverrides?.[property.name],
      ...(method.argumentOverrides?.[property.name]?.description ? { descriptionOrigin: 'casai' } : {}),
    })) : [],
    propertyIds: names.filter(name => properties[name]),
    properties: names.filter(name => !properties[name]).map(name => withTypeDocumentation({ name, ...(commonProperties[name] ?? {}) })),
    result: method.resultShape ? records(method.resultShape) : [],
    ...(method.additionalProperties ? { additionalProperties: method.additionalProperties.map(withTypeDocumentation) } : {}),
  };
}

function invocationMethods(component, spec, definition, properties, options, tool) {
  const callable = Boolean(definition);
  const source = { withTemplate: 'template', withScript: 'script', withFunction: 'prepare', loadText: 'fileName', loadTemplate: 'fileName', loadScript: 'fileName' }[sourceMode(options)];
  return [
    ...(callable ? [
      { name: 'call', signature: typeof spec.call === 'function' ? spec.call(source, tool) : spec.call, description: spec.sourceCallDescriptions?.[sourceMode(options)] ?? spec.callDescription ?? 'Shorthand invocation: pass the main arguments directly in the order shown. `component(input)` and the corresponding `component.run({ ... })` call execute the same component and return the same kind of result. You can omit configured arguments when the remaining argument types are unambiguous.' },
      { name: 'run', signature: spec.runSignature ?? 'component.run({ context?, ...supportedInputsAndOverrides })', description: spec.runDescription ?? 'Pass the component\'s input properties by name, such as `prompt`, `input`, `text` or `audio`. Pass structured application data under `context`. You can also include supported per-call settings, such as `abortSignal`, without changing the reusable configuration. Supply required values that are not already configured.', propertyIds: Object.values(properties).filter(property => property.locations.includes('run')).map(property => property.id) },
      { name: 'config', signature: 'component.config', description: 'The resolved configuration. Treat it as immutable; construct a new component to replace captured dependencies.' },
    ] : []),
    ...(spec.methods ?? []).filter(method => matchesOptions(component, method, options)).map(method => methodReference(method, properties)),
    ...(tool && callable ? [
      { name: 'bindToolContext', signature: 'component.bindToolContext(trustedContext)', description: 'Returns { tool, context } with validated trusted bindings and declared public defaults. Use the bound descriptor and matching context for SDK execution.' },
      { name: 'execute', signature: 'tool.execute(parsedInput, nativeToolOptions)', description: 'Native SDK descriptor entry: input is already parsed by the owning SDK path. Ordinary component calls validate raw input; do not use descriptor execution to bypass that boundary.' },
    ] : []),
  ];
}

function sourceForms(definition, tool, spec) {
  if (spec.sourceForms) return spec.sourceForms;
  return definition && definition.defaultMode !== null ? [
    { modifier: null, mode: definition.defaultMode, ...sourceModes[definition.defaultMode] },
    ...Object.entries(definition.modifiers).map(([modifier, mode]) => ({ modifier, mode, ...sourceModes[mode] })),
  ].map(form => ({ ...form, ...sourceDocumentation(form.mode, definition, spec),
    toolSupported: !spec.streamModifier && definition.toolModes.includes(form.mode), applicable: !tool || !spec.streamModifier && definition.toolModes.includes(form.mode) })) : [];
}

function fragmentAlternatives(options, mode) {
  return Object.entries(api.definitions).flatMap(([type, definition]) => {
    const source = sourceMode(options);
    if (source && mode !== definition.defaultMode && !Object.values(definition.modifiers).includes(mode)) return [];
    if (options.includes('asTool') && !definition.toolModes.includes(source ? mode : definition.defaultMode)) return [];
    if (options.includes('asStream') && !definition.asStream) return [];
    const [name] = Object.entries(componentReference).find(([name, reference]) =>
      (reference.types ?? name) === type || reference.variants?.some(variant => variant.types === type));
    const selected = [...options.filter(id => ['asTool', 'asStream'].includes(id)),
      ...(source && mode !== definition.defaultMode ? [source] : [])];
    const activeOptions = referenceSelection(name, selected).activeOptions;
    const spec = selectedSpec(getComponent(name), activeOptions);
    if (spec.types !== type) return [];
    return [{ component: name, factory: factory(spec.factory, activeOptions.filter(id => id !== 'asStream' || spec.streamModifier)),
      shape: `${type}_config`, activeOptions }];
  });
}

export function describe(name, selected = getComponent(name).activeOptions) {
  const component = getComponent(name);
  const options = validateOptions(name, selected);
  const spec = selectedSpec(component, options);
  const definition = api.definitions[spec.types];
  const modifier = sourceMode(options)?.replace(/^load/, 'loads');
  const mode = definition?.modifiers[modifier] ?? definition?.defaultMode ?? spec.sourceForms?.find(form => form.modifier === (modifier ?? null))?.mode ?? null;
  const tool = options.includes('asTool');
  const config = byName((spec.propertyShapes ?? [`${spec.types}_config`]).flatMap(records));
  if (tool) for (const property of records('Tool')) config[property.name] ??= property;
  const settingRecords = (spec.settingsShapes ?? [definition ? `${spec.types}_settings` : null]).flatMap(records);
  const settings = settingRecords.map(property => property.name);
  const operationRequired = records(definition ? `${spec.types}_settings` : null).filter(property => !property.optional).map(property => property.name);
  const runKeys = !definition ? [] : spec.runShape ? [...records(spec.runShape).map(property => property.name), ...sharedCallFields]
    : spec.coded ? [...(spec.fixedImplementation ? [] : [definition.main]), ...sharedCallFields]
    : [...settings.filter(name => !definition?.fixedSettings?.includes(name)), ...sharedCallFields];
  if (definition) config.abortSignal = { name: 'abortSignal', type: 'AbortSignal', tags: [] };
  if (spec.runShape) config.messageHistory = { name: 'messageHistory', type: 'readonly ModelMessage[]', tags: [] };
  const properties = Object.values(config).filter(property => {
    const local = { ...commonProperties[property.name], ...componentProperties[spec.types]?.[property.name], ...spec.overrides?.[property.name] };
    return !spec.omit?.includes(property.name) && (spec.fragment || ((!local.sourceModes || local.sourceModes.includes(mode)) && (!local.toolOnly || tool)));
  })
    .map(property => describeProperty(property, spec, { definition, mode, selected: options, runKeys, operationRequired, choices: component.groups.flatMap(group => group.choices) }));
  const map = byName(properties);
  const methods = invocationMethods(component, spec, definition, map, options, tool);
  const controls = getControls(name, options);
  const notices = [...component.workInProgress, component.experimental,
    ...component.groups.flatMap(group => group.choices).filter(choice => options.includes(choice.id)).map(choice => choice.experimental)].filter(Boolean);
  const forms = sourceForms(definition, tool, spec).map(form => options.includes('asStream') ? { ...form, toolSupported: false } : form);
  const resultShapes = spec.resultShapes ?? (spec.result ? [spec.result] : []);
  const conceptsForComponent = [...new Set(['configuration', ...(spec.concepts ?? [])])];
  const summary = sdkDocs[spec.summaryOperation];
  const related = byName((spec.relatedPropertyShapes ?? []).flatMap(records));
  return {
    component: name, activeOptions: options, canonical: referenceSelection(name, options), versions: referenceVersions,
    form: { factory: definition || spec.fragment ? factory(spec.factory, options.filter(id => id !== 'asStream' || spec.streamModifier)) : null,
      primaryProperty: definition?.main ?? null, operation: spec.operation ?? null, sourceMode: mode ?? null, sourceModifier: modifier ?? null,
      workInProgress: component.workInProgress, notices },
    info: { shortDescription: summary?.description ?? component.shortDescription,
      shortDescriptionSource: summary ? { operation: spec.summaryOperation, ...summary, reuse: 'verbatim' } : component.shortDescriptionSource ?? null,
      description: spec.description ?? component.description,
      descriptionSources: spec.descriptionSources ?? component.descriptionSources,
      ...(spec.selectionNote || options.includes('asStream') ? { selectionNote: spec.selectionNote ?? 'No source form of an .asStream component can be exposed with .asTool. Calling registered tools is a separate capability.' } : {}),
      kind: component.kind, input: spec.input, result: spec.resultSummary, controls },
    config: {
      properties: map,
      sections: configSections.map(section => ({ ...section, propertyIds: properties.filter(property => property.section === section.id).map(property => property.id),
        ...(section.id === 'variants' && tool ? { name: 'Tool configuration' } : {}),
        ...(section.id === 'sdk' ? { groups: sdkGroups.map(group => ({ ...group, propertyIds: properties.filter(property => property.section === 'sdk' && property.sdkGroup === group.id).map(property => property.id) })) } : {}),
        ...(section.id === 'invocation' ? { methods } : {}),
      })),
      index: properties.map(property => ({ name: property.name, propertyId: property.id, section: property.section, deprecated: property.deprecated, aliasFor: property.aliasFor })).sort((a, b) => a.name.localeCompare(b.name)),
      highlightedPropertyIds: properties.filter(property => property.relatedOptions.some(option => options.includes(option))).map(property => property.id),
      requiredPropertyIds: properties.filter(property => property.required.construction || property.required.operation).map(property => property.id),
      supportedSources: forms,
      alternatives: spec.fragment ? fragmentAlternatives(options, mode) : [],
      operationAlternatives: (spec.operationForms ?? []).map(({ shape, ...form }) => ({ ...form, properties: records(shape).filter(property => Object.hasOwn(map, property.name)) })),
    },
    result: { description: spec.resultDescription ?? spec.resultSummary, tool: tool ? spec.toolResult ?? null : null,
      shapes: resultShapes.map(result => ({ name: result, properties: records(`${result}_result`) })),
      additionalProperties: (spec.additionalResults ?? []).map(withTypeDocumentation) },
    concepts: conceptsForComponent.map(id => ({ id, ...concepts[id] })),
    relatedComponents: component.kind === 'configuration' ? Object.entries(componentReference).filter(([name, spec]) => !spec.fragment && api.definitions[spec.types ?? name]).map(([name]) => name) : [],
    relatedProperties: (spec.relatedProperties ?? []).map(name => describeProperty(related[name] ?? { name, type: commonProperties[name]?.type ?? 'unknown', tags: [] }, spec, { definition: undefined, mode: undefined, selected: [], runKeys: [], operationRequired: [], choices: [] })),
    example: { constraints: component.groups.flatMap(group => group.choices).filter(choice => choice.requires || choice.excludes).map(choice => ({ id: choice.id, requires: choice.requires, excludes: choice.excludes })),
      note: spec.exampleNote ?? 'Customize this example to explore one workflow. The configuration reference covers the full API; highlighted settings relate to your selected options.' },
  };
}
