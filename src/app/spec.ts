import { Loci } from 'molstar/lib/mol-model/loci';
import { StateActions } from 'molstar/lib/mol-plugin-state/actions';
import { StructureRepresentationBuiltInProps } from 'molstar/lib/mol-plugin-state/helpers/structure-representation-params';
import { VolumeStreamingCustomControls } from 'molstar/lib/mol-plugin-ui/custom/volume';
import { PluginUISpec } from 'molstar/lib/mol-plugin-ui/spec';
import { PluginBehaviors } from 'molstar/lib/mol-plugin/behavior';
import { DefaultFocusLociBindings } from 'molstar/lib/mol-plugin/behavior/dynamic/camera';
import { DefaultSelectLociBindings } from 'molstar/lib/mol-plugin/behavior/dynamic/representation';
import { CreateVolumeStreamingBehavior } from 'molstar/lib/mol-plugin/behavior/dynamic/volume-streaming/transformers';
import { PluginConfig } from 'molstar/lib/mol-plugin/config';
import { PluginSpec } from 'molstar/lib/mol-plugin/spec';
import { LigandQueryParam, MapParams, QueryParam } from './helpers';
import { PDBeLociLabelProvider } from './labels';
import { PDBeSIFTSMapping } from './sifts-mappings-behaviour';


export const DefaultPluginSpec = (): PluginSpec => ({
    actions: [
        PluginSpec.Action(StateActions.Structure.EnableStructureCustomProps),
    ],
    behaviors: [
        PluginSpec.Behavior(PluginBehaviors.Representation.HighlightLoci),
        PluginSpec.Behavior(PluginBehaviors.Representation.SelectLoci),
        PluginSpec.Behavior(PDBeLociLabelProvider),
        PluginSpec.Behavior(PluginBehaviors.Representation.FocusLoci),
        PluginSpec.Behavior(PluginBehaviors.Camera.FocusLoci),
        PluginSpec.Behavior(PluginBehaviors.Camera.CameraAxisHelper),

        PluginSpec.Behavior(PluginBehaviors.CustomProps.StructureInfo),
        PluginSpec.Behavior(PluginBehaviors.CustomProps.AccessibleSurfaceArea),
        PluginSpec.Behavior(PDBeSIFTSMapping, { autoAttach: true, showTooltip: true }),
        PluginSpec.Behavior(PluginBehaviors.CustomProps.Interactions),
        PluginSpec.Behavior(PluginBehaviors.CustomProps.SecondaryStructure),
        PluginSpec.Behavior(PluginBehaviors.CustomProps.ValenceModel),
        PluginSpec.Behavior(PluginBehaviors.CustomProps.CrossLinkRestraint),
    ],
    // animations: [],
    config: [
        [PluginConfig.VolumeStreaming.DefaultServer, 'https://www.ebi.ac.uk/pdbe/volume-server'],
        [PluginConfig.VolumeStreaming.EmdbHeaderServer, 'https://files.wwpdb.org/pub/emdb/structures'],
    ],
});

export const DefaultPluginUISpec = (): PluginUISpec => ({
    ...DefaultPluginSpec(),
    customParamEditors: [
        [CreateVolumeStreamingBehavior, VolumeStreamingCustomControls],
    ],
});


/** RGB color (r, g, b values 0-255) */
export interface ColorParams { r: number, g: number, b: number }

/** Color name (e.g. 'yellow') or hexcode (e.g. '#ffff00') or Molstar color encoding (e.g. 16776960) or RGB color object (e.g. { r: 255, g: 255, b: 0 }) */
export type AnyColor = ColorParams | string | number;


export const Preset = ['default', 'unitcell', 'all-models', 'supercell'] as const;
export type Preset = (typeof Preset)[number];

export const Lighting = ['flat', 'matte', 'glossy', 'metallic', 'plastic'] as const;
export type Lighting = (typeof Lighting)[number];

/** Structure component type ('het' includes Molstar types 'ligand' and 'ion') */
export const ComponentType = ['polymer', 'het', 'water', 'carbs', 'nonStandard', 'coarse'] as const;
export type ComponentType = (typeof ComponentType)[number];

/** Structure representation type */
export const VisualStyle = ['cartoon', 'ball-and-stick', 'carbohydrate', 'ellipsoid', 'gaussian-surface', 'molecular-surface', 'point', 'putty', 'spacefill'] as const;
export type VisualStyle = (typeof VisualStyle)[number];
/** Specification of visual style for a single component visual, e.g. `'cartoon'` or `{type: 'putty', size: 'uniform'}` */
type ComponentVisualStyleSpec = VisualStyle | StructureRepresentationBuiltInProps;
/** Specification of visual styles for individual component types, e.g. `'cartoon'` (all components as cartoon) or `{polymer: {type: 'putty', size: 'uniform'}, ligand: 'ball-and-stick'}` */
export type VisualStylesSpec = ComponentVisualStyleSpec | { [component in ComponentType]?: ComponentVisualStyleSpec };

/** Normalize a `VisualStylesSpec` to a form {polymer?:{...},het?:{...},...} */
export function resolveVisualStyleSpec(spec: VisualStylesSpec): { [component in ComponentType]?: StructureRepresentationBuiltInProps } {
    if (spec === undefined) {
        return {};
    }
    if (typeof spec === 'string' || 'type' in spec) {
        const commonStyle = resolveComponentVisualStyleSpec(spec);
        return Object.fromEntries(ComponentType.map(type => [type, commonStyle]));
    }
    return Object.fromEntries(Object.entries(spec).map(([type, compSpec]) => [type, resolveComponentVisualStyleSpec(compSpec)]));
}
function resolveComponentVisualStyleSpec(spec: ComponentVisualStyleSpec): StructureRepresentationBuiltInProps | undefined {
    if (spec === undefined) return undefined;
    if (typeof spec === 'string') return { type: spec };
    if ('type' in spec) return spec;
    throw new Error('TypeError');
}

export type InitParams = {
    moleculeId?: string, superposition?: boolean, pdbeUrl?: string, loadMaps?: boolean, validationAnnotation?: boolean, domainAnnotation?: boolean,
    lowPrecisionCoords?: boolean, landscape?: boolean, expanded?: boolean, hideControls?: boolean, hideCanvasControls?: ['expand', 'selection', 'animation', 'controlToggle', 'controlInfo'],
    subscribeEvents?: boolean, pdbeLink?: boolean, assemblyId?: string, selectInteraction?: boolean,
    ligandView?: LigandQueryParam,
    bgColor?: {r: number, g: number, b: number}, customData? : {url: string, format: string, binary: boolean}, loadCartoonsOnly? : boolean, isAfView?: boolean,
    selectColor?: {r: number, g: number, b: number}, highlightColor?: {r: number, g: number, b: number}, superpositionParams?: {matrixAccession?: string, segment?: number, cluster?: number[], superposeCompleteCluster?: boolean, ligandView?: boolean},
    hideStructure?: ['polymer', 'het', 'water', 'carbs', 'nonStandard', 'coarse'], visualStyle?: 'cartoon' | 'ball-and-stick', encoding: 'cif' | 'bcif'
    granularity?: Loci.Granularity, selection?: { data: QueryParam[], nonSelectedColor?: any, clearPrevious?: boolean }, mapSettings: any, [key: string]: any;
}

/** Default values for `InitParams` */
export const DefaultParams: InitParams = {
    moleculeId: undefined,
    customData: undefined,
    assemblyId: undefined,
    modelId: undefined,
    defaultPreset: 'default',
    ligandView: undefined,
    alphafoldView: false,
    superposition: false,
    superpositionParams: undefined,
    selection: undefined,
    galleryView: false,

    visualStyle: undefined,
    hideStructure: [],
    loadMaps: false,
    mapSettings: undefined,
    bgColor: { r: 0, g: 0, b: 0 },
    highlightColor: undefined,
    selectColor: undefined,
    lighting: undefined,

    validationAnnotation: false,
    domainAnnotation: false,
    symmetryAnnotation: false,
    pdbeUrl: 'https://www.ebi.ac.uk/pdbe/',
    encoding: 'bcif',
    lowPrecisionCoords: false,
    selectInteraction: true,
    selectBindings: undefined,
    focusBindings: undefined,
    granularity: undefined,
    subscribeEvents: false,

    hideControls: false,
    hideCanvasControls: [],
    sequencePanel: false,
    leftPanel: true,
    rightPanel: true,
    logPanel: false,
    pdbeLink: true,
    loadingOverlay: false,
    expanded: false,
    landscape: false,
    subscribeEvents: false,
    isAfView: false
};
