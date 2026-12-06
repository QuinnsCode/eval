import * as circuit_json from 'circuit-json';
import { AnyCircuitElement } from 'circuit-json';
import { RootCircuitEventName as RootCircuitEventName$1, RootCircuit } from '@tscircuit/core';
import { PlatformConfig } from '@tscircuit/props';
import { EasyEdaProxyConfig, JlcPcbPartsEngineOptions } from '@tscircuit/parts-engine';

type RootCircuitEventName = RootCircuitEventName$1 | "debug:logOutput";
type PartsEngineOptions = Pick<JlcPcbPartsEngineOptions, "jlcSearchBaseUrl" | "datasheetApiBaseUrl">;
interface CircuitRunnerConfiguration {
    snippetsApiBaseUrl: string;
    cjsRegistryUrl: string;
    verbose?: boolean;
    platform?: PlatformConfig;
    projectConfig?: Partial<PlatformConfig>;
    /**
     * Session token for authenticating with the tscircuit npm registry.
     * Used to fetch private @tsci/* packages from npm.tscircuit.com
     */
    tscircuitSessionToken?: string;
    /**
     * Configuration for proxying EasyEDA API requests, used by the parts engine
     * when fetching part circuit JSON (e.g. for connector footprints).
     */
    easyEdaProxyConfig?: EasyEdaProxyConfig;
    /** Serializable base URLs for the default parts engine. */
    partsEngineOptions?: PartsEngineOptions;
}
interface WebWorkerConfiguration extends CircuitRunnerConfiguration {
    evalVersion?: string;
    /**
     * @deprecated, renamed to webWorkerBlobUrl
     */
    webWorkerUrl?: URL | string;
    webWorkerBlobUrl?: URL | string;
    /**
     * Enable fetch proxy to route worker fetch requests through parent thread.
     * Useful when running in restricted environments (like ChatGPT) where
     * worker fetch requests are blocked.
     * Default: false
     */
    enableFetchProxy?: boolean;
    /**
     * Disable npm package resolution from jsDelivr CDN.
     * When true, import statements for npm packages will throw an error instead
     * of being resolved from the CDN.
     * Default: false
     */
    disableCdnLoading?: boolean;
}
/**
 * API for the CircuitRunner class, used for eval'ing circuits
 */
interface CircuitRunnerApi {
    version: () => Promise<string>;
    execute: (code: string, opts?: {
        name?: string;
    }) => Promise<void>;
    executeComponent: (component: any) => Promise<void>;
    executeWithFsMap(opts: {
        entrypoint?: string;
        fsMap: Record<string, string>;
        name?: string;
    }): Promise<void>;
    renderUntilSettled: () => Promise<void>;
    getCircuitJson: () => Promise<AnyCircuitElement[]>;
    setSnippetsApiBaseUrl: (baseUrl: string) => Promise<void>;
    setDisableCdnLoading: (disable: boolean) => Promise<void>;
    setPlatformConfig: (platform: PlatformConfig) => Promise<void>;
    setProjectConfig: (project: Partial<PlatformConfig>) => Promise<void>;
    setPlatformConfigProperty: (property: string, value: any) => Promise<void>;
    setProjectConfigProperty: (property: string, value: any) => Promise<void>;
    setTscircuitSessionToken: (token: string) => Promise<void>;
    setEasyEdaProxyConfig: (config: EasyEdaProxyConfig) => Promise<void>;
    setPartsEngineOptions: (options: PartsEngineOptions) => Promise<void>;
    enableDebug: (namespace: string) => Promise<void>;
    on: (event: RootCircuitEventName, callback: (...args: any[]) => void) => void;
    clearEventListeners: () => void;
    kill: () => Promise<void>;
}
type CircuitWebWorker = {
    execute: (code: string) => Promise<void>;
    executeComponent: (component: any) => Promise<void>;
    executeWithFsMap: (opts: {
        entrypoint?: string;
        mainComponentPath?: string;
        fsMap: Record<string, string>;
    }) => Promise<void>;
    renderUntilSettled: () => Promise<void>;
    getCircuitJson: () => Promise<AnyCircuitElement[]>;
    on: (event: RootCircuitEventName, callback: (...args: any[]) => void) => void;
    clearEventListeners: () => Promise<void>;
    enableDebug: (namespace: string) => Promise<void>;
    version: () => Promise<string>;
    kill: () => Promise<void>;
};

type TsConfig = {
    compilerOptions?: {
        baseUrl?: string;
        paths?: Record<string, string[]>;
        [key: string]: unknown;
    };
    extends?: string | string[];
    files?: string[];
    references?: Array<Record<string, unknown>>;
    include?: string[];
    exclude?: string[];
    [key: string]: unknown;
};

interface StoredLogger {
    info: (message: string) => void;
    getLogs: () => Array<{
        msg: string;
    }>;
    stringifyLogs: () => string;
}
interface ExecutionContext extends WebWorkerConfiguration {
    fsMap: Record<string, string>;
    entrypoint: string;
    preSuppliedImports: Record<string, any>;
    circuit: RootCircuit;
    logger: StoredLogger;
    tsConfig: TsConfig | null;
    importStack: string[];
    currentlyImporting: Set<string>;
}
declare function createExecutionContext(webWorkerConfiguration: WebWorkerConfiguration, opts?: {
    name?: string;
    platform?: PlatformConfig;
    projectConfig?: Partial<PlatformConfig>;
    debugNamespace?: string;
}): ExecutionContext;

declare class CircuitRunner implements CircuitRunnerApi {
    _executionContext: ReturnType<typeof createExecutionContext> | null;
    _circuitRunnerConfiguration: CircuitRunnerConfiguration;
    _eventListeners: Record<string, ((...args: any[]) => void)[]>;
    _debugNamespace: string | undefined;
    constructor(configuration?: Partial<CircuitRunnerConfiguration>);
    version(): Promise<string>;
    executeWithFsMap(ogOpts: {
        entrypoint?: string;
        mainComponentPath?: string;
        mainComponentName?: string;
        fsMap: Record<string, string>;
        name?: string;
        mainComponentProps?: Record<string, any>;
    }): Promise<void>;
    execute(code: string, opts?: {
        name?: string;
    }): Promise<void>;
    executeComponent(component: any, opts?: {
        name?: string;
    }): Promise<void>;
    on(event: string, callback: (...args: any[]) => void): void;
    renderUntilSettled(): Promise<void>;
    getCircuitJson(): Promise<AnyCircuitElement[]>;
    clearEventListeners(): void;
    kill(): Promise<void>;
    setSnippetsApiBaseUrl(baseUrl: string): Promise<void>;
    setDisableCdnLoading(disable: boolean): Promise<void>;
    setPlatformConfig(platform: PlatformConfig): Promise<void>;
    setPlatformConfigProperty(property: string, value: any): Promise<void>;
    setProjectConfig(project: Partial<PlatformConfig>): Promise<void>;
    setProjectConfigProperty(property: string, value: any): Promise<void>;
    setTscircuitSessionToken(token: string): Promise<void>;
    setEasyEdaProxyConfig(config: {
        proxyEndpointUrl: string;
        headers?: Record<string, string>;
    }): Promise<void>;
    setPartsEngineOptions(options: PartsEngineOptions): Promise<void>;
    enableDebug(namespace: string): Promise<void>;
    private _bindEventListeners;
}

declare function runTscircuitCode(filesystemOrCodeString: Record<string, string> | string, opts?: Omit<Parameters<CircuitRunner["executeWithFsMap"]>[0], "fsMap"> & {
    /** Session token for authenticating with the tscircuit npm registry */
    tscircuitSessionToken?: string;
}): Promise<({
    type: "pcb_via";
    pcb_via_id: string;
    x: number;
    y: number;
    outer_diameter: number;
    hole_diameter: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_group_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    topmost_drill_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    bottommost_drill_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    through_hole?: boolean | undefined;
    from_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    to_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    pcb_port_ids?: string[] | undefined;
    pcb_trace_id?: string | undefined;
    source_trace_id?: string | undefined;
    source_net_id?: string | undefined;
    net_is_assignable?: boolean | undefined;
    net_assigned?: boolean | undefined;
    tented_on_top?: boolean | undefined;
    tented_on_bottom?: boolean | undefined;
} | {
    type: "system_block_page";
    system_block_page_id: string;
    width: number;
    height: number;
    name?: string | undefined;
    display_name?: string | undefined;
    description?: string | undefined;
} | {
    type: "system_block_group";
    system_block_group_id: string;
    system_block_page_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    parent_system_block_group_id?: string | undefined;
    name?: string | undefined;
    display_name?: string | undefined;
    description?: string | undefined;
    pcb_component_ids?: string[] | undefined;
    pcb_group_id?: string | undefined;
} | {
    type: "system_block_component";
    system_block_component_id: string;
    system_block_page_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    system_block_group_id?: string | undefined;
    name?: string | undefined;
    display_name?: string | undefined;
    description?: string | undefined;
    pcb_component_ids?: string[] | undefined;
    pcb_group_id?: string | undefined;
} | {
    type: "system_block_connection";
    system_block_connection_id: string;
    system_block_page_id: string;
    from_system_block_component_id: string;
    to_system_block_component_id: string;
    is_signal: boolean;
    is_power: boolean;
    direction: "none" | "forward" | "both";
    route: {
        x: number;
        y: number;
        cubic_bezier_control_points?: [{
            x: number;
            y: number;
        }, {
            x: number;
            y: number;
        }] | undefined;
    }[];
    name?: string | undefined;
    color?: string | undefined;
    line_style?: "solid" | "dashed" | "dotted" | undefined;
    label?: string | undefined;
    label_anchor_center?: {
        x: number;
        y: number;
    } | undefined;
} | {
    type: "pcb_quote_estimate";
    pcb_quote_estimate_id: string;
    pcb_board_id: string;
    supplier_name: string;
    currency: string;
    quantity: number;
    estimated_at: string;
    is_manufacturing_cost_complete: boolean;
    is_landed_cost_complete: boolean;
    assembled_quantity?: number | undefined;
    expires_at?: string | undefined;
    pricing_model_version?: string | undefined;
    quote_request_hash?: string | undefined;
    destination_country_code?: string | undefined;
    shipping_service?: string | undefined;
    pcb_fabrication_cost?: number | undefined;
    pcb_setup_cost?: number | undefined;
    assembly_setup_cost?: number | undefined;
    assembly_placement_cost?: number | undefined;
    assembly_labor_cost?: number | undefined;
    stencil_cost?: number | undefined;
    packaging_cost?: number | undefined;
    parts_placement_confirmation_cost?: number | undefined;
    special_components_cost?: number | undefined;
    expedited_build_cost?: number | undefined;
    components_cost?: number | undefined;
    extended_component_loading_cost?: number | undefined;
    component_attrition_cost?: number | undefined;
    component_baking_cost?: number | undefined;
    hand_soldering_cost?: number | undefined;
    x_ray_inspection_cost?: number | undefined;
    small_hole_cost?: number | undefined;
    via_in_pad_cost?: number | undefined;
    via_filling_cost?: number | undefined;
    kelvin_test_cost?: number | undefined;
    impedance_control_cost?: number | undefined;
    surface_finish_cost?: number | undefined;
    panelization_cost?: number | undefined;
    engineering_cost?: number | undefined;
    other_manufacturing_cost?: number | undefined;
    shipping_cost?: number | undefined;
    duties_cost?: number | undefined;
    import_tax_cost?: number | undefined;
    customs_duties_and_taxes_cost?: number | undefined;
    tax_cost?: number | undefined;
    brokerage_cost?: number | undefined;
    discount_cost?: number | undefined;
    manufacturing_cost?: number | undefined;
    total_cost?: number | undefined;
    unit_cost?: number | undefined;
    assumptions?: string[] | undefined;
    warnings?: string[] | undefined;
} | {
    type: "drawing_assembly_stage";
    drawing_assembly_stage_id: string;
    name: string;
    source_component_ids?: string[] | undefined;
    pcb_board_ids?: string[] | undefined;
    includes_stage_ids?: string[] | undefined;
    display_name?: string | undefined;
} | {
    type: "drawing_part_label";
    drawing_part_label_id: string;
    text: string;
    anchor: {
        x: number;
        y: number;
        z: number;
    };
    source_component_ids?: string[] | undefined;
    pcb_board_ids?: string[] | undefined;
    includes_stage_ids?: string[] | undefined;
    drawing_part_view_id?: string | undefined;
    drawing_explosion_view_id?: string | undefined;
    label_position?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    x_offset_from_view_center?: number | undefined;
    y_offset_from_view_center?: number | undefined;
} | {
    type: "drawing_page_note";
    drawing_page_note_id: string;
    drawing_page_id: string;
    text: string;
    position?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    x_offset_from_view_center?: number | undefined;
    y_offset_from_view_center?: number | undefined;
    drawing_part_view_id?: string | undefined;
    drawing_explosion_view_id?: string | undefined;
    font_size?: number | undefined;
} | {
    type: "drawing_page";
    drawing_page_id: string;
    width: number;
    height: number;
    name?: string | undefined;
    display_name?: string | undefined;
    page_size?: "ansi_b" | "iso_a0" | "iso_a1" | "iso_a2" | "iso_a3" | "iso_a4" | "ansi_a" | "ansi_c" | "ansi_d" | "ansi_e" | undefined;
    orientation?: "landscape" | "portrait" | undefined;
    anchor_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
} | {
    type: "drawing_page_title_block";
    drawing_page_title_block_id: string;
    drawing_page_id: string;
    title: string;
    legal_owner?: string | undefined;
    identification_number?: string | undefined;
    revision_index?: string | undefined;
    date_of_issue?: string | undefined;
    creator?: string | undefined;
    approval_person?: string | undefined;
    sheet_number?: number | undefined;
    number_of_sheets?: number | undefined;
} | {
    type: "drawing_part_view";
    drawing_part_view_id: string;
    drawing_page_id: string;
    direction: "x_positive" | "x_negative" | "y_positive" | "y_negative" | "z_positive" | "z_negative" | "isometric";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    source_group_id?: string | undefined;
    source_component_ids?: string[] | undefined;
    drawing_assembly_stage_id?: string | undefined;
    drawing_explosion_id?: undefined;
    moves?: undefined;
    factor?: undefined;
    show_trails?: undefined;
    name?: string | undefined;
    display_name?: string | undefined;
    scale?: number | undefined;
    show_hidden_edges?: boolean | undefined;
    section?: {
        axis: "x" | "y" | "z";
        offset: number;
        keep_side: "less" | "greater";
        hatch_spacing?: number | undefined;
    } | undefined;
} | {
    width: number;
    height: number;
    center: {
        x: number;
        y: number;
    };
    direction: "x_positive" | "x_negative" | "y_positive" | "y_negative" | "z_positive" | "z_negative" | "isometric";
    drawing_page_id: string;
    type: "drawing_explosion_view";
    drawing_explosion_view_id: string;
    drawing_assembly_stage_id: string;
    moves: {
        translation: {
            x: number;
            y: number;
            z: number;
        };
        source_component_ids?: string[] | undefined;
        pcb_board_ids?: string[] | undefined;
        includes_stage_ids?: string[] | undefined;
    }[];
    name?: string | undefined;
    scale?: number | undefined;
    display_name?: string | undefined;
    show_hidden_edges?: boolean | undefined;
    drawing_explosion_id?: undefined;
    section?: {
        axis: "x" | "y" | "z";
        offset: number;
        keep_side: "less" | "greater";
        hatch_spacing?: number | undefined;
    } | undefined;
    factor?: number | undefined;
    show_trails?: boolean | undefined;
    source_group_id?: undefined;
    source_component_ids?: undefined;
} | {
    type: "drawing_dimension_line";
    drawing_dimension_line_id: string;
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    text: string;
    drawing_part_view_id?: string | undefined;
    drawing_explosion_view_id?: string | undefined;
    edge_ref_start?: {
        x: number;
        y: number;
    } | undefined;
    edge_ref_end?: {
        x: number;
        y: number;
    } | undefined;
    edge_ref_name?: string | undefined;
    name?: string | undefined;
} | {
    type: "drawing_wiring_harness_view";
    drawing_wiring_harness_view_id: string;
    drawing_page_id: string;
    cad_cable_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    name?: string | undefined;
    display_name?: string | undefined;
    scale?: number | undefined;
} | {
    type: "drawing_table";
    drawing_table_id: string;
    drawing_page_id: string;
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    column_widths: number[];
    row_heights: number[];
    name?: string | undefined;
} | {
    type: "drawing_table_cell";
    drawing_table_cell_id: string;
    drawing_table_id: string;
    start_row_index: number;
    end_row_index: number;
    start_column_index: number;
    end_column_index: number;
    text: string;
    horizontal_align?: "center" | "left" | "right" | undefined;
    font_size?: number | undefined;
} | {
    type: "drawing_balloon";
    drawing_balloon_id: string;
    drawing_wiring_harness_view_id: string;
    texts: string[];
    harness_target: "from_connector" | "to_connector" | "wires";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
} | {
    message: string;
    type: "source_runtime_error";
    source_runtime_error_id: string;
    error_type: "source_runtime_error";
    phase_name?: string | undefined;
} | {
    type: "source_datasheet";
    source_datasheet_id: string;
    manufacturer_part_number: string;
    datasheet_pdf_urls: string[];
    description?: string | undefined;
} | {
    type: "source_trace";
    source_trace_id: string;
    connected_source_port_ids: string[];
    connected_source_net_ids: string[];
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    max_length?: number | undefined;
    max_via_count?: number | undefined;
    name?: string | undefined;
    min_trace_thickness?: number | undefined;
    display_name?: string | undefined;
} | {
    type: "source_bus";
    source_bus_id: string;
    source_trace_ids: string[];
    name?: string | undefined;
    max_length_skew?: number | undefined;
    target_impedance?: number | undefined;
    target_differential_impedance?: number | undefined;
    differential_pair?: {
        positive_source_trace_id: string;
        negative_source_trace_id: string;
        trace_gap?: number | undefined;
        max_uncoupled_length?: number | undefined;
    } | undefined;
    length_match_source_trace_ids?: string[] | undefined;
    min_length?: number | {
        reference: "longest_manhattan";
        source_trace_ids?: string[] | undefined;
        offset?: number | undefined;
    } | undefined;
    max_length?: number | {
        reference: "longest_manhattan";
        source_trace_ids?: string[] | undefined;
        offset?: number | undefined;
    } | undefined;
    target_length?: number | {
        reference: "longest_manhattan";
        source_trace_ids?: string[] | undefined;
        offset?: number | undefined;
    } | undefined;
    length_tolerance?: number | undefined;
    pcb_trace_spacing?: number | {
        width_multiplier: number;
    } | undefined;
    pcb_spacing_to_other_signals?: number | {
        width_multiplier: number;
    } | undefined;
    target_impedance_min?: number | undefined;
    target_impedance_max?: number | undefined;
    target_differential_impedance_min?: number | undefined;
    target_differential_impedance_max?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_port";
    name: string;
    source_port_id: string;
    pin_number?: number | undefined;
    port_hints?: string[] | undefined;
    source_component_id?: string | undefined;
    source_group_id?: string | undefined;
    most_frequently_referenced_by_name?: string | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    is_input?: boolean | undefined;
    is_output?: boolean | undefined;
    is_bidirectional?: boolean | undefined;
    is_passive?: boolean | undefined;
    can_use_tri_state?: boolean | undefined;
    is_using_tri_state?: boolean | undefined;
    can_use_open_collector?: boolean | undefined;
    is_using_open_collector?: boolean | undefined;
    can_use_open_emitter?: boolean | undefined;
    is_using_open_emitter?: boolean | undefined;
    is_gpio?: boolean | undefined;
    highlight_color?: string | undefined;
    must_be_connected?: boolean | undefined;
    provides_power?: boolean | undefined;
    requires_power?: boolean | undefined;
    provides_ground?: boolean | undefined;
    requires_ground?: boolean | undefined;
    provides_voltage?: number | undefined;
    requires_voltage?: number | undefined;
    required_voltage_tolerance?: number | undefined;
    do_not_connect?: boolean | undefined;
    include_in_board_pinout?: boolean | undefined;
    can_use_internal_pullup?: boolean | undefined;
    is_using_internal_pullup?: boolean | undefined;
    needs_external_pullup?: boolean | undefined;
    can_use_internal_pulldown?: boolean | undefined;
    is_using_internal_pulldown?: boolean | undefined;
    needs_external_pulldown?: boolean | undefined;
    can_use_open_drain?: boolean | undefined;
    is_using_open_drain?: boolean | undefined;
    can_use_push_pull?: boolean | undefined;
    is_using_push_pull?: boolean | undefined;
    should_have_decoupling_capacitor?: boolean | undefined;
    recommended_decoupling_capacitor_capacitance?: string | number | undefined;
    is_configured_for_i2c_sda?: boolean | undefined;
    is_configured_for_i2c_scl?: boolean | undefined;
    is_configured_for_spi_mosi?: boolean | undefined;
    is_configured_for_spi_miso?: boolean | undefined;
    is_configured_for_spi_sck?: boolean | undefined;
    is_configured_for_spi_cs?: boolean | undefined;
    is_configured_for_uart_tx?: boolean | undefined;
    is_configured_for_uart_rx?: boolean | undefined;
    supports_i2c_sda?: boolean | undefined;
    supports_i2c_scl?: boolean | undefined;
    supports_spi_mosi?: boolean | undefined;
    supports_spi_miso?: boolean | undefined;
    supports_spi_sck?: boolean | undefined;
    supports_spi_cs?: boolean | undefined;
    supports_uart_tx?: boolean | undefined;
    supports_uart_rx?: boolean | undefined;
} | {
    type: "source_component_internal_connection";
    source_component_internal_connection_id: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    type: "source_datasheet";
    source_datasheet_id: string;
    manufacturer_part_number: string;
    datasheet_pdf_urls: string[];
    description?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resistor";
    resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_capacitor";
    capacitance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    max_voltage_rating?: number | undefined;
    display_capacitance?: string | undefined;
    max_decoupling_trace_length?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_diode";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_fiducial";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_led";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    wavelength?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_ground";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_chip";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "printedpart";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    material?: "pla" | "petg" | "nylon" | undefined;
    color?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "subassembly";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "motor";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "sticker";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_power_source";
    voltage: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_current_source";
    current: number;
    wave_shape: "square" | "triangle" | "sawtooth" | "sine" | "dc";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    frequency?: number | undefined;
    peak_to_peak_current?: number | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_ammeter";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_battery";
    capacity: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_inductor";
    inductance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_inductance?: string | undefined;
    max_current_rating?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_push_button";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_potentiometer";
    max_resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_max_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_crystal";
    frequency: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_frequency?: string | undefined;
    load_capacitance?: number | undefined;
    display_load_capacitance?: string | undefined;
    pin_variant?: "two_pin" | "four_pin" | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pin_header";
    pin_count: number;
    gender: "male" | "female";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_connector";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    standard?: "usb_c" | "m2" | "jst_sh" | "jst_gh" | "jst_zh" | "jst_ph" | "jst_xh" | "jst_vh" | undefined;
    pin_count?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pinout";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resonator";
    load_capacitance: number;
    frequency: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    equivalent_series_resistance?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_switch";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_transistor";
    transistor_type: "npn" | "pnp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_test_point";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    footprint_variant?: "through_hole" | "pad" | undefined;
    pad_shape?: "circle" | "rect" | undefined;
    pad_diameter?: string | number | undefined;
    hole_diameter?: string | number | undefined;
    width?: string | number | undefined;
    height?: string | number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_mosfet";
    channel_type: "n" | "p";
    mosfet_mode: "enhancement" | "depletion";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_op_amp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_fuse";
    current_rating_amps: number;
    voltage_rating_volts: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_voltage_probe";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "interconnect";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_voltage_source";
    voltage: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    frequency?: number | undefined;
    peak_to_peak_voltage?: number | undefined;
    wave_shape?: "square" | "triangle" | "sawtooth" | "sinewave" | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
    pulse_delay?: number | undefined;
    rise_time?: number | undefined;
    fall_time?: number | undefined;
    pulse_width?: number | undefined;
    period?: number | undefined;
} | {
    type: "source_project_metadata";
    name?: string | undefined;
    software_used_string?: string | undefined;
    project_url?: string | undefined;
    source_filesystem_md5_hash?: string | undefined;
    created_at?: string | undefined;
} | {
    message: string;
    type: "source_missing_property_error";
    source_missing_property_error_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_missing_property_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_invalid_component_property_error";
    source_invalid_component_property_error_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_invalid_component_property_error";
    is_fatal?: boolean | undefined;
    property_value?: unknown;
    expected_format?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_failed_to_create_component_error";
    source_failed_to_create_component_error_id: string;
    error_type: "source_failed_to_create_component_error";
    is_fatal?: boolean | undefined;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    component_name?: string | undefined;
    subcircuit_id?: string | undefined;
    parent_source_component_id?: string | undefined;
    pcb_center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    schematic_center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
} | {
    message: string;
    type: "source_trace_not_connected_error";
    source_trace_not_connected_error_id: string;
    error_type: "source_trace_not_connected_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    source_group_id?: string | undefined;
    source_trace_id?: string | undefined;
    connected_source_port_ids?: string[] | undefined;
    selectors_not_found?: string[] | undefined;
} | {
    type: "source_property_ignored_warning";
    source_property_ignored_warning_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_property_ignored_warning";
    message: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_pin_missing_trace_warning";
    source_pin_missing_trace_warning_id: string;
    warning_type: "source_pin_missing_trace_warning";
    message: string;
    source_component_id: string;
    source_port_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_missing_manufacturer_part_number_warning";
    source_missing_manufacturer_part_number_warning_id: string;
    warning_type: "source_missing_manufacturer_part_number_warning";
    message: string;
    source_component_id: string;
    standard?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_refdes_convention_warning";
    source_refdes_convention_warning_id: string;
    warning_type: "source_refdes_convention_warning";
    message: string;
    source_component_id: string;
    refdes: string;
    source_component_ftype: string;
    expected_prefixes: string[];
    actual_prefix?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component_availability_warning";
    source_component_availability_warning_id: string;
    warning_type: "source_component_availability_warning";
    message: string;
    source_component_id: string;
    supplier_name: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc";
    supplier_part_numbers: [string, ...string[]];
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_i2c_misconfigured_error";
    source_i2c_misconfigured_error_id: string;
    error_type: "source_i2c_misconfigured_error";
    source_port_ids: string[];
    is_fatal?: boolean | undefined;
} | {
    message: string;
    type: "source_component_misconfigured_error";
    source_component_misconfigured_error_id: string;
    error_type: "source_component_misconfigured_error";
    source_component_ids: string[];
    is_fatal?: boolean | undefined;
    source_port_ids?: string[] | undefined;
} | {
    type: "source_net";
    source_net_id: string;
    name: string;
    member_source_group_ids: string[];
    is_power?: boolean | undefined;
    is_ground?: boolean | undefined;
    is_digital_signal?: boolean | undefined;
    is_analog_signal?: boolean | undefined;
    is_positive_voltage_source?: boolean | undefined;
    trace_width?: number | undefined;
    min_trace_clearance?: number | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
} | {
    type: "source_group";
    source_group_id: string;
    subcircuit_id?: string | undefined;
    parent_subcircuit_id?: string | undefined;
    parent_source_group_id?: string | undefined;
    is_subcircuit?: boolean | undefined;
    default_schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    show_as_schematic_box?: boolean | undefined;
    name?: string | undefined;
    was_automatically_named?: boolean | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_chip";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_capacitor";
    capacitance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    max_voltage_rating?: number | undefined;
    display_capacitance?: string | undefined;
    max_decoupling_trace_length?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_diode";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_led";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    wavelength?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resistor";
    resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_power_source";
    voltage: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_battery";
    capacity: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_inductor";
    inductance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_inductance?: string | undefined;
    max_current_rating?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pin_header";
    pin_count: number;
    gender: "male" | "female";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pinout";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resonator";
    load_capacitance: number;
    frequency: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    equivalent_series_resistance?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_switch";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_transistor";
    transistor_type: "npn" | "pnp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_test_point";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    footprint_variant?: "through_hole" | "pad" | undefined;
    pad_shape?: "circle" | "rect" | undefined;
    pad_diameter?: string | number | undefined;
    hole_diameter?: string | number | undefined;
    width?: string | number | undefined;
    height?: string | number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_mosfet";
    channel_type: "n" | "p";
    mosfet_mode: "enhancement" | "depletion";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_op_amp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_potentiometer";
    max_resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_max_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_push_button";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_pcb_ground_plane";
    source_pcb_ground_plane_id: string;
    source_group_id: string;
    source_net_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_manually_placed_via";
    source_manually_placed_via_id: string;
    source_group_id: string;
    source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_trace_id?: string | undefined;
} | {
    type: "source_laser_engraving_text";
    source_laser_engraving_text_id: string;
    source_component_id: string;
    text: string;
    name?: string | undefined;
    engraving_depth?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_board";
    source_board_id: string;
    source_group_id: string;
    title?: string | undefined;
} | {
    type: "source_project_metadata";
    name?: string | undefined;
    software_used_string?: string | undefined;
    project_url?: string | undefined;
    source_filesystem_md5_hash?: string | undefined;
    created_at?: string | undefined;
} | {
    message: string;
    type: "source_invalid_component_property_error";
    source_invalid_component_property_error_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_invalid_component_property_error";
    is_fatal?: boolean | undefined;
    property_value?: unknown;
    expected_format?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_trace_not_connected_error";
    source_trace_not_connected_error_id: string;
    error_type: "source_trace_not_connected_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    source_group_id?: string | undefined;
    source_trace_id?: string | undefined;
    connected_source_port_ids?: string[] | undefined;
    selectors_not_found?: string[] | undefined;
} | {
    type: "source_pin_missing_trace_warning";
    source_pin_missing_trace_warning_id: string;
    warning_type: "source_pin_missing_trace_warning";
    message: string;
    source_component_id: string;
    source_port_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_unnamed_trace_warning";
    source_unnamed_trace_warning_id: string;
    warning_type: "source_unnamed_trace_warning";
    message: string;
    source_trace_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_confusing_net_name_warning";
    source_confusing_net_name_warning_id: string;
    warning_type: "source_confusing_net_name_warning";
    message: string;
    source_net_ids: string[];
    net_name: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_missing_manufacturer_part_number_warning";
    source_missing_manufacturer_part_number_warning_id: string;
    warning_type: "source_missing_manufacturer_part_number_warning";
    message: string;
    source_component_id: string;
    standard?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component_availability_warning";
    source_component_availability_warning_id: string;
    warning_type: "source_component_availability_warning";
    message: string;
    source_component_id: string;
    supplier_name: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc";
    supplier_part_numbers: [string, ...string[]];
    subcircuit_id?: string | undefined;
} | {
    type: "source_refdes_convention_warning";
    source_refdes_convention_warning_id: string;
    warning_type: "source_refdes_convention_warning";
    message: string;
    source_component_id: string;
    refdes: string;
    source_component_ftype: string;
    expected_prefixes: string[];
    actual_prefix?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_no_power_pin_defined_warning";
    source_no_power_pin_defined_warning_id: string;
    warning_type: "source_no_power_pin_defined_warning";
    message: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    type: "source_no_ground_pin_defined_warning";
    source_no_ground_pin_defined_warning_id: string;
    warning_type: "source_no_ground_pin_defined_warning";
    message: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    type: "source_component_pins_underspecified_warning";
    source_component_pins_underspecified_warning_id: string;
    warning_type: "source_component_pins_underspecified_warning";
    message: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_pin_must_be_connected_error";
    source_pin_must_be_connected_error_id: string;
    error_type: "source_pin_must_be_connected_error";
    source_component_id: string;
    source_port_id: string;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "unknown_error_finding_part";
    unknown_error_finding_part_id: string;
    error_type: "unknown_error_finding_part";
    is_fatal?: boolean | undefined;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_part_not_found_warning";
    source_part_not_found_warning_id: string;
    warning_type: "source_part_not_found_warning";
    message: string;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
    supplier_name?: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc" | undefined;
    manufacturer_part_number?: string | undefined;
    supplier_part_number?: string | undefined;
    part_name?: string | undefined;
} | {
    message: string;
    type: "source_i2c_misconfigured_error";
    source_i2c_misconfigured_error_id: string;
    error_type: "source_i2c_misconfigured_error";
    source_port_ids: string[];
    is_fatal?: boolean | undefined;
} | {
    message: string;
    type: "source_component_misconfigured_error";
    source_component_misconfigured_error_id: string;
    error_type: "source_component_misconfigured_error";
    source_component_ids: string[];
    is_fatal?: boolean | undefined;
    source_port_ids?: string[] | undefined;
} | {
    message: string;
    type: "source_ambiguous_port_reference";
    source_ambiguous_port_reference_id: string;
    error_type: "source_ambiguous_port_reference";
    is_fatal?: boolean | undefined;
    source_port_id?: string | undefined;
    source_component_id?: string | undefined;
} | {
    type: "pcb_component";
    pcb_component_id: string;
    source_component_id: string;
    center: {
        x: number;
        y: number;
    };
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    rotation: number;
    width: number;
    height: number;
    obstructs_within_bounds: boolean;
    footprint_origin?: {
        x: number;
        y: number;
    } | undefined;
    display_offset_x?: string | undefined;
    display_offset_y?: string | undefined;
    do_not_place?: boolean | undefined;
    is_allowed_to_be_off_board?: boolean | undefined;
    subcircuit_id?: string | undefined;
    pcb_group_id?: string | undefined;
    position_mode?: "none" | "packed" | "relative_to_group_anchor" | "relative_to_another_component" | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    anchor_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
    positioned_relative_to_pcb_group_id?: string | undefined;
    positioned_relative_to_pcb_board_id?: string | undefined;
    cable_insertion_center?: {
        x: number;
        y: number;
    } | undefined;
    insertion_direction?: "from_left" | "from_right" | "from_top" | "from_bottom" | "from_above" | "from_below" | undefined;
    pin1_location?: "topside_left" | "topside_right" | "rightside_top" | "rightside_bottom" | "bottomside_right" | "bottomside_left" | "leftside_bottom" | "leftside_top" | undefined;
    supplier_pin1_location_map?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", "topside_left" | "topside_right" | "rightside_top" | "rightside_bottom" | "bottomside_right" | "bottomside_left" | "leftside_bottom" | "leftside_top">> | undefined;
    metadata?: {
        kicad_footprint?: {
            footprintName?: string | undefined;
            version?: string | number | undefined;
            generator?: string | undefined;
            generatorVersion?: string | number | undefined;
            layer?: string | undefined;
            properties?: {
                [x: string]: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Reference?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Value?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Datasheet?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Description?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
            } | undefined;
            attributes?: {
                through_hole?: boolean | undefined;
                smd?: boolean | undefined;
                exclude_from_pos_files?: boolean | undefined;
                exclude_from_bom?: boolean | undefined;
            } | undefined;
            pads?: {
                name: string;
                type: string;
                shape?: string | undefined;
                at?: {
                    x: number;
                    y: number;
                    rotation?: number | undefined;
                } | undefined;
                size?: {
                    x: number;
                    y: number;
                } | undefined;
                drill?: number | undefined;
                layers?: string[] | undefined;
                removeUnusedLayers?: boolean | undefined;
                uuid?: string | undefined;
            }[] | undefined;
            embeddedFonts?: boolean | undefined;
            model?: {
                path: string;
                offset?: {
                    x: number;
                    y: number;
                    z: number;
                } | undefined;
                scale?: {
                    x: number;
                    y: number;
                    z: number;
                } | undefined;
                rotate?: {
                    x: number;
                    y: number;
                    z: number;
                } | undefined;
            } | undefined;
        } | undefined;
    } | undefined;
} | {
    type: "pcb_debug_object";
    pcb_debug_object_id: string;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    size: {
        width: number;
        height: number;
    };
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_debug_object";
    pcb_debug_object_id: string;
    shape: "line";
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_debug_object";
    pcb_debug_object_id: string;
    shape: "point";
    center: {
        x: number;
        y: number;
    };
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "circle" | "square";
    hole_diameter: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "oval";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "pill";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "rotated_pill";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    ccw_rotation: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "circle";
    hole_diameter: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "rect";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    message: string;
    type: "pcb_missing_footprint_error";
    pcb_missing_footprint_error_id: string;
    error_type: "pcb_missing_footprint_error";
    source_component_id: string;
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "external_footprint_load_error";
    external_footprint_load_error_id: string;
    pcb_component_id: string;
    source_component_id: string;
    error_type: "external_footprint_load_error";
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    footprinter_string?: string | undefined;
} | {
    message: string;
    type: "circuit_json_footprint_load_error";
    circuit_json_footprint_load_error_id: string;
    pcb_component_id: string;
    source_component_id: string;
    error_type: "circuit_json_footprint_load_error";
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    circuit_json?: any[] | undefined;
} | {
    type: "pcb_manual_edit_conflict_warning";
    pcb_manual_edit_conflict_warning_id: string;
    warning_type: "pcb_manual_edit_conflict_warning";
    message: string;
    pcb_component_id: string;
    source_component_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_connector_not_in_accessible_orientation_warning";
    pcb_connector_not_in_accessible_orientation_warning_id: string;
    warning_type: "pcb_connector_not_in_accessible_orientation_warning";
    message: string;
    pcb_component_id: string;
    facing_direction: "x-" | "x+" | "y+" | "y-";
    recommended_facing_direction: "x-" | "x+" | "y+" | "y-";
    source_component_id?: string | undefined;
    pcb_board_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_component_missing_courtyard_warning";
    pcb_component_missing_courtyard_warning_id: string;
    warning_type: "pcb_component_missing_courtyard_warning";
    message: string;
    pcb_component_id: string;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "supplier_footprint_mismatch_warning";
    supplier_footprint_mismatch_warning_id: string;
    warning_type: "supplier_footprint_mismatch_warning";
    message: string;
    source_component_id: string;
    footprint_copper_intersection_over_union: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    supplier_name?: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc" | undefined;
    supplier_part_number?: string | undefined;
    supplier_footprint_url?: string | undefined;
} | {
    type: "pcb_fabricator_extra_charge_warning";
    pcb_fabricator_extra_charge_warning_id: string;
    warning_type: "pcb_fabricator_extra_charge_warning";
    message: string;
    fabricator_preset: string;
    pcb_board_id?: string | undefined;
    pcb_via_ids?: string[] | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "circle";
    outer_diameter: number;
    hole_diameter: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "oval" | "pill";
    outer_width: number;
    outer_height: number;
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    ccw_rotation: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "circular_hole_with_rect_pad";
    hole_shape: "circle";
    pad_shape: "rect";
    hole_diameter: number;
    rect_pad_width: number;
    rect_pad_height: number;
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
    rect_ccw_rotation?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "pill_hole_with_rect_pad";
    hole_shape: "pill";
    pad_shape: "rect";
    hole_width: number;
    hole_height: number;
    rect_pad_width: number;
    rect_pad_height: number;
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "rotated_pill_hole_with_rect_pad";
    hole_shape: "rotated_pill";
    pad_shape: "rect";
    hole_width: number;
    hole_height: number;
    hole_ccw_rotation: number;
    rect_pad_width: number;
    rect_pad_height: number;
    rect_ccw_rotation: number;
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "hole_with_polygon_pad";
    hole_shape: "circle" | "oval" | "pill" | "rotated_pill";
    pad_outline: {
        x: number;
        y: number;
    }[];
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    hole_diameter?: number | undefined;
    hole_width?: number | undefined;
    hole_height?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_keepout";
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_keepout_id: string;
    layers: string[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    description?: string | undefined;
    excluded_pcb_component_ids?: string[] | undefined;
    warning_only?: boolean | undefined;
    allow_traces?: boolean | undefined;
    allow_placements?: boolean | undefined;
} | {
    type: "pcb_keepout";
    shape: "circle";
    center: {
        x: number;
        y: number;
    };
    radius: number;
    pcb_keepout_id: string;
    layers: string[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    description?: string | undefined;
    excluded_pcb_component_ids?: string[] | undefined;
    warning_only?: boolean | undefined;
    allow_traces?: boolean | undefined;
    allow_placements?: boolean | undefined;
} | {
    type: "pcb_keepout";
    shape: "outline";
    outline: {
        x: number;
        y: number;
    }[];
    stroke_width: number;
    pcb_keepout_id: string;
    layers: string[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    description?: string | undefined;
    excluded_pcb_component_ids?: string[] | undefined;
    warning_only?: boolean | undefined;
    allow_traces?: boolean | undefined;
    allow_placements?: boolean | undefined;
} | {
    type: "pcb_keepout_overlap_warning";
    pcb_keepout_overlap_warning_id: string;
    warning_type: "pcb_keepout_overlap_warning";
    message: string;
    pcb_keepout_id: string;
    pcb_component_ids?: string[] | undefined;
    pcb_trace_ids?: string[] | undefined;
    pcb_smtpad_ids?: string[] | undefined;
    pcb_plated_hole_ids?: string[] | undefined;
    pcb_via_ids?: string[] | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_port";
    pcb_port_id: string;
    source_port_id: string;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_board_pinout?: boolean | undefined;
} | {
    type: "pcb_net";
    pcb_net_id: string;
    source_net_id?: string | undefined;
    highlight_color?: string | undefined;
} | {
    type: "pcb_text";
    pcb_text_id: string;
    text: string;
    center: {
        x: number;
        y: number;
    };
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    width: number;
    height: number;
    lines: number;
    align: "bottom-left";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace";
    pcb_trace_id: string;
    route: ({
        route_type: "wire";
        x: number;
        y: number;
        width: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        start_width?: number | undefined;
        end_width?: number | undefined;
        width_interpolation_mode?: "linear" | "quadratic" | undefined;
        copper_pour_id?: string | undefined;
        is_inside_copper_pour?: boolean | undefined;
        start_pcb_port_id?: string | undefined;
        end_pcb_port_id?: string | undefined;
    } | {
        route_type: "via";
        x: number;
        y: number;
        from_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        to_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        copper_pour_id?: string | undefined;
        is_inside_copper_pour?: boolean | undefined;
        hole_diameter?: number | undefined;
        outer_diameter?: number | undefined;
        tented_on_top?: boolean | undefined;
        tented_on_bottom?: boolean | undefined;
    } | {
        route_type: "through_pad";
        start: {
            x: number;
            y: number;
        };
        end: {
            x: number;
            y: number;
        };
        width: number;
        start_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        end_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        pcb_smtpad_id?: string | undefined;
        pcb_plated_hole_id?: string | undefined;
    })[];
    source_trace_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    subcircuit_id?: string | undefined;
    route_thickness_mode?: "constant" | "interpolated" | undefined;
    route_order_index?: number | undefined;
    should_round_corners?: boolean | undefined;
    trace_length?: number | undefined;
    is_antenna_trace?: boolean | undefined;
    highlight_color?: string | undefined;
} | {
    type: "pcb_trace_warning";
    pcb_trace_warning_id: string;
    warning_type: "pcb_trace_warning";
    message: string;
    pcb_trace_id: string;
    source_trace_id: string;
    pcb_component_ids: string[];
    pcb_port_ids: string[];
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_style_warning";
    pcb_trace_style_warning_id: string;
    warning_type: "pcb_trace_style_warning";
    message: string;
    styling_issue_type: "long_segment_at_odd_angle";
    pcb_trace_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    start_route_index: number;
    end_route_index: number;
    segment_start: {
        x: number;
        y: number;
    };
    segment_end: {
        x: number;
        y: number;
    };
    center: {
        x: number;
        y: number;
    };
    segment_length: number;
    minimum_segment_length: number;
    angle_degrees: number;
    nearest_allowed_angle_degrees: number;
    angle_deviation_degrees: number;
    angle_tolerance_degrees: number;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_copper_pour_isolated_warning";
    pcb_copper_pour_isolated_warning_id: string;
    warning_type: "pcb_copper_pour_isolated_warning";
    message: string;
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    center: {
        x: number;
        y: number;
    };
    source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_too_long_warning";
    pcb_trace_too_long_warning_id: string;
    warning_type: "pcb_trace_too_long_warning";
    message: string;
    pcb_trace_id: string;
    actual_trace_length: number;
    maximum_trace_length: number;
    source_net_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_too_long_error";
    pcb_trace_too_long_error_id: string;
    error_type: "pcb_trace_too_long_error";
    message: string;
    pcb_trace_id: string;
    actual_trace_length: number;
    maximum_trace_length: number;
    source_net_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_length_skew_error";
    pcb_bus_length_skew_error_id: string;
    error_type: "pcb_bus_length_skew_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    actual_length_skew: number;
    maximum_length_skew: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_differential_pair_phase_skew";
    pcb_differential_pair_phase_skew_id: string;
    source_bus_id: string;
    positive_trace: {
        pcb_trace_id: string;
        segments: {
            start: {
                x: number;
                y: number;
            };
            end: {
                x: number;
                y: number;
            };
            layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
            width: number;
            start_length_difference_mm: number;
            end_length_difference_mm: number;
        }[];
    };
    negative_trace: {
        pcb_trace_id: string;
        segments: {
            start: {
                x: number;
                y: number;
            };
            end: {
                x: number;
                y: number;
            };
            layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
            width: number;
            start_length_difference_mm: number;
            end_length_difference_mm: number;
        }[];
    };
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_too_many_vias_warning";
    pcb_trace_too_many_vias_warning_id: string;
    warning_type: "pcb_trace_too_many_vias_warning";
    message: string;
    pcb_trace_id: string;
    actual_via_count: number;
    maximum_via_count: number;
    source_net_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_smtpad";
    shape: "circle";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "rect";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    corner_radius?: number | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    soldermask_margin_left?: number | undefined;
    soldermask_margin_top?: number | undefined;
    soldermask_margin_right?: number | undefined;
    soldermask_margin_bottom?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "rotated_rect";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    corner_radius?: number | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    soldermask_margin_left?: number | undefined;
    soldermask_margin_top?: number | undefined;
    soldermask_margin_right?: number | undefined;
    soldermask_margin_bottom?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "rotated_pill";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "pill";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "polygon";
    pcb_smtpad_id: string;
    points: {
        x: number;
        y: number;
    }[];
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "circle";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "rect";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "pill";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "rotated_rect";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "rotated_pill";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "oval";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    type: "pcb_solder_paste";
    pcb_solder_paste_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    holes?: {
        x: number;
        y: number;
    }[][] | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    shape: "circle";
    x: number;
    y: number;
    radius: number;
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    shape: "rect";
    x: number;
    y: number;
    width: number;
    height: number;
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    x: number;
    y: number;
    width: number;
    height: number;
    shape: "rotated_rect";
    ccw_rotation: number;
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_board";
    pcb_board_id: string;
    center: {
        x: number;
        y: number;
    };
    thickness: number;
    num_layers: number;
    material: "fr4" | "fr1" | "flex";
    pcb_panel_id?: string | undefined;
    carrier_pcb_board_id?: string | undefined;
    is_subcircuit?: boolean | undefined;
    subcircuit_id?: string | undefined;
    is_mounted_to_carrier_board?: boolean | undefined;
    is_via_in_pad_allowed?: boolean | undefined;
    default_via_tented_on_top?: boolean | undefined;
    default_via_tented_on_bottom?: boolean | undefined;
    default_via_plugged?: boolean | undefined;
    default_nominal_trace_width?: number | undefined;
    width?: number | undefined;
    height?: number | undefined;
    display_offset_x?: string | undefined;
    display_offset_y?: string | undefined;
    allow_blind_and_buried_vias?: boolean | undefined;
    outline?: {
        x: number;
        y: number;
    }[] | undefined;
    shape?: "rect" | "polygon" | undefined;
    solder_mask_color?: string | undefined;
    silkscreen_color?: string | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    anchor_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
    position_mode?: "none" | "relative_to_panel_anchor" | undefined;
    min_trace_width?: number | undefined;
    min_board_edge_clearance?: number | undefined;
    min_via_hole_edge_to_via_hole_edge_clearance?: number | undefined;
    min_plated_hole_drill_edge_to_drill_edge_clearance?: number | undefined;
    min_trace_to_pad_edge_clearance?: number | undefined;
    min_trace_to_hole_edge_clearance?: number | undefined;
    min_pad_edge_to_pad_edge_clearance?: number | undefined;
    min_same_net_trace_edge_to_trace_edge_clearance?: number | undefined;
    min_different_net_trace_edge_to_trace_edge_clearance?: number | undefined;
    min_via_edge_to_pad_edge_clearance?: number | undefined;
    min_via_hole_diameter?: number | undefined;
    min_via_pad_diameter?: number | undefined;
} | {
    type: "pcb_stackup";
    pcb_stackup_id: string;
    pcb_board_id: string;
    layers: ({
        layer_type: "soldermask";
        thickness?: number | undefined;
        relative_permittivity?: number | undefined;
    } | {
        layer_type: "copper";
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        thickness: number;
        electrical_conductivity_s_per_m?: number | undefined;
        rms_surface_roughness?: number | undefined;
    } | {
        layer_type: "dielectric";
        thickness: number;
        dielectric_type?: "core" | "prepreg" | undefined;
        material_name?: string | undefined;
        relative_permittivity?: number | undefined;
        loss_tangent?: number | undefined;
        dielectric_properties_frequency_hz?: number | undefined;
    })[];
    subcircuit_id?: string | undefined;
    plated_hole_copper_thickness?: number | undefined;
} | {
    type: "pcb_bend";
    pcb_bend_id: string;
    pcb_board_id: string;
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    bend_angle: number;
    bend_radius: number;
    bend_side: "left" | "right";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
} | {
    type: "pcb_stiffener";
    pcb_stiffener_id: string;
    pcb_board_id: string;
    layer: "top" | "bottom";
    material: "fr4" | "polyimide" | "stainless_steel" | "aluminum";
    thickness: number;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    adhesive_thickness?: number | undefined;
    rotation?: number | undefined;
    outline?: undefined;
} | {
    type: "pcb_stiffener";
    pcb_stiffener_id: string;
    pcb_board_id: string;
    layer: "top" | "bottom";
    material: "fr4" | "polyimide" | "stainless_steel" | "aluminum";
    thickness: number;
    shape: "polygon";
    outline: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    adhesive_thickness?: number | undefined;
    center?: undefined;
    rotation?: undefined;
    width?: undefined;
    height?: undefined;
} | {
    type: "pcb_panel";
    pcb_panel_id: string;
    width: number;
    height: number;
    center: {
        x: number;
        y: number;
    };
    thickness: number;
    covered_with_solder_mask: boolean;
} | {
    type: "pcb_group";
    pcb_group_id: string;
    source_group_id: string;
    center: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    pcb_component_ids: string[];
    is_subcircuit?: boolean | undefined;
    subcircuit_id?: string | undefined;
    width?: number | undefined;
    height?: number | undefined;
    display_offset_x?: string | undefined;
    display_offset_y?: string | undefined;
    outline?: {
        x: number;
        y: number;
    }[] | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    position_mode?: "none" | "packed" | "relative_to_group_anchor" | undefined;
    positioned_relative_to_pcb_group_id?: string | undefined;
    positioned_relative_to_pcb_board_id?: string | undefined;
    child_layout_mode?: "none" | "packed" | undefined;
    name?: string | undefined;
    description?: string | undefined;
    layout_mode?: string | undefined;
    autorouter_configuration?: {
        trace_clearance: number;
    } | undefined;
    autorouter_used_string?: string | undefined;
} | {
    type: "pcb_trace_hint";
    pcb_trace_hint_id: string;
    pcb_port_id: string;
    pcb_component_id: string;
    route: {
        x: number;
        y: number;
        via?: boolean | undefined;
        to_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
        trace_width?: number | undefined;
    }[];
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_silkscreen_line";
    pcb_silkscreen_line_id: string;
    pcb_component_id: string;
    stroke_width: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_silkscreen_path";
    pcb_silkscreen_path_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    route: {
        x: number;
        y: number;
    }[];
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_silkscreen_text";
    pcb_silkscreen_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    text: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_knockout?: boolean | undefined;
    knockout_padding?: {
        left: number;
        top: number;
        bottom: number;
        right: number;
    } | undefined;
    ccw_rotation?: number | undefined;
    is_mirrored?: boolean | undefined;
} | {
    type: "pcb_silkscreen_pill";
    pcb_silkscreen_pill_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_copper_text";
    pcb_copper_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    pcb_component_id: string;
    text: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_knockout?: boolean | undefined;
    knockout_padding?: {
        left: number;
        top: number;
        bottom: number;
        right: number;
    } | undefined;
    ccw_rotation?: number | undefined;
    is_mirrored?: boolean | undefined;
} | {
    type: "pcb_silkscreen_rect";
    pcb_silkscreen_rect_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
    is_stroke_dashed?: boolean | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_silkscreen_circle";
    pcb_silkscreen_circle_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_filled?: boolean | undefined;
} | {
    type: "pcb_silkscreen_oval";
    pcb_silkscreen_oval_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    radius_x: number;
    radius_y: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_silkscreen_graphic";
    pcb_silkscreen_graphic_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    shape: "brep";
    brep_shape: {
        outer_ring: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        };
        inner_rings: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        }[];
    };
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    image_asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "length_skew";
    actual_length_skew: number;
    maximum_length_skew: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "min_length";
    actual_trace_length: number;
    minimum_trace_length: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "max_length";
    actual_trace_length: number;
    maximum_trace_length: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "target_length";
    actual_trace_length: number;
    target_trace_length: number;
    length_tolerance: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "pcb_trace_spacing";
    other_pcb_trace_id: string;
    actual_centerline_spacing: number;
    minimum_centerline_spacing: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    other_source_trace_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "pcb_spacing_to_other_signals";
    other_pcb_trace_id: string;
    actual_centerline_spacing: number;
    minimum_centerline_spacing: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    other_source_trace_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "impedance_target";
    target_impedance: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    minimum_impedance?: number | undefined;
    maximum_impedance?: number | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "route_geometry";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "reference_geometry";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "spacing_geometry";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "target_length";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "physical_impedance";
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_trace_error";
    pcb_trace_error_id: string;
    error_type: "pcb_trace_error";
    pcb_trace_id: string;
    source_trace_id: string;
    pcb_component_ids: string[];
    pcb_port_ids: string[];
    is_fatal?: boolean | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_trace_missing_error";
    pcb_trace_missing_error_id: string;
    error_type: "pcb_trace_missing_error";
    source_trace_id: string;
    pcb_component_ids: string[];
    pcb_port_ids: string[];
    is_fatal?: boolean | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_placement_error";
    pcb_placement_error_id: string;
    error_type: "pcb_placement_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_packing_error";
    pcb_packing_error_id: string;
    error_type: "pcb_packing_error";
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_panelization_placement_error";
    pcb_panelization_placement_error_id: string;
    error_type: "pcb_panelization_placement_error";
    is_fatal?: boolean | undefined;
    pcb_panel_id?: string | undefined;
    pcb_board_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_port_not_matched_error";
    pcb_error_id: string;
    error_type: "pcb_port_not_matched_error";
    pcb_component_ids: string[];
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_port_not_connected_error";
    pcb_port_not_connected_error_id: string;
    error_type: "pcb_port_not_connected_error";
    pcb_port_ids: string[];
    pcb_component_ids: string[];
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_via_clearance_error";
    pcb_error_id: string;
    error_type: "pcb_via_clearance_error";
    pcb_via_ids: string[];
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    pcb_center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_via_trace_clearance_error";
    pcb_via_trace_clearance_error_id: string;
    error_type: "pcb_via_trace_clearance_error";
    pcb_via_id: string;
    pcb_trace_id: string;
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_pad_pad_clearance_error";
    pcb_pad_pad_clearance_error_id: string;
    error_type: "pcb_pad_pad_clearance_error";
    pcb_pad_ids: string[];
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_pad_trace_clearance_error";
    pcb_pad_trace_clearance_error_id: string;
    error_type: "pcb_pad_trace_clearance_error";
    pcb_pad_id: string;
    pcb_trace_id: string;
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_fabrication_note_path";
    pcb_fabrication_note_path_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    route: {
        x: number;
        y: number;
    }[];
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
} | {
    type: "pcb_fabrication_note_text";
    pcb_fabrication_note_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    text: string;
    layer: "top" | "bottom";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left";
    subcircuit_id?: string | undefined;
    pcb_group_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    ccw_rotation?: number | undefined;
    color?: string | undefined;
} | {
    type: "pcb_fabrication_note_rect";
    pcb_fabrication_note_rect_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
    is_stroke_dashed?: boolean | undefined;
    color?: string | undefined;
} | {
    type: "pcb_fabrication_note_dimension";
    pcb_fabrication_note_dimension_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    from: {
        x: number;
        y: number;
    };
    to: {
        x: number;
        y: number;
    };
    font: "tscircuit2024";
    font_size: number;
    arrow_size: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    text?: string | undefined;
    text_ccw_rotation?: number | undefined;
    offset?: number | undefined;
    offset_distance?: number | undefined;
    offset_direction?: {
        x: number;
        y: number;
    } | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_text";
    pcb_note_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left";
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    is_mirrored_from_top_view?: boolean | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_rect";
    pcb_note_rect_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    corner_radius?: number | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
    is_stroke_dashed?: boolean | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_path";
    pcb_note_path_id: string;
    route: {
        x: number;
        y: number;
    }[];
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_line";
    pcb_note_line_id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    color?: string | undefined;
    is_dashed?: boolean | undefined;
} | {
    type: "pcb_note_dimension";
    pcb_note_dimension_id: string;
    from: {
        x: number;
        y: number;
    };
    to: {
        x: number;
        y: number;
    };
    font: "tscircuit2024";
    font_size: number;
    layer: "top" | "bottom";
    arrow_size: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    text_ccw_rotation?: number | undefined;
    offset_distance?: number | undefined;
    offset_direction?: {
        x: number;
        y: number;
    } | undefined;
    color?: string | undefined;
} | {
    message: string;
    type: "pcb_autorouting_error";
    pcb_error_id: string;
    error_type: "pcb_autorouting_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_preflight_routing_error";
    pcb_preflight_routing_error_id: string;
    error_type: "pcb_preflight_routing_error";
    error_code: string;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    pcb_group_id?: string | undefined;
    routing_phase_index?: number | undefined;
    phase_name?: string | undefined;
    source_trace_ids?: string[] | undefined;
    pcb_component_ids?: string[] | undefined;
    pcb_port_ids?: string[] | undefined;
    related_error_ids?: string[] | undefined;
    measurements?: Record<string, number> | undefined;
} | {
    message: string;
    type: "pcb_footprint_overlap_error";
    pcb_error_id: string;
    error_type: "pcb_footprint_overlap_error";
    is_fatal?: boolean | undefined;
    pcb_smtpad_ids?: string[] | undefined;
    pcb_plated_hole_ids?: string[] | undefined;
    pcb_hole_ids?: string[] | undefined;
    pcb_keepout_ids?: string[] | undefined;
} | {
    message: string;
    type: "pcb_courtyard_overlap_error";
    pcb_error_id: string;
    error_type: "pcb_courtyard_overlap_error";
    pcb_component_ids: [string, string];
    is_fatal?: boolean | undefined;
} | {
    type: "pcb_breakout_point";
    pcb_breakout_point_id: string;
    pcb_group_id: string;
    x: number;
    y: number;
    subcircuit_id?: string | undefined;
    source_trace_id?: string | undefined;
    source_port_id?: string | undefined;
    source_net_id?: string | undefined;
    layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    rotation?: number | undefined;
    corner_radius?: number | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "circle";
    center: {
        x: number;
        y: number;
    };
    radius: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "path";
    route: {
        x: number;
        y: number;
    }[];
    slot_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    slot_length?: number | undefined;
    space_between_slots?: number | undefined;
    slot_corner_radius?: number | undefined;
} | {
    type: "pcb_ground_plane";
    pcb_ground_plane_id: string;
    source_pcb_ground_plane_id: string;
    source_net_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_ground_plane_region";
    pcb_ground_plane_region_id: string;
    pcb_ground_plane_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    points: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_thermal_spoke";
    pcb_thermal_spoke_id: string;
    pcb_ground_plane_id: string;
    shape: string;
    spoke_count: number;
    spoke_thickness: number;
    spoke_inner_diameter: number;
    spoke_outer_diameter: number;
    pcb_plated_hole_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_copper_pour";
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    covered_with_solder_mask: boolean;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_net_id?: string | undefined;
    rotation?: number | undefined;
} | {
    type: "pcb_copper_pour";
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    covered_with_solder_mask: boolean;
    shape: "brep";
    brep_shape: {
        outer_ring: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        };
        inner_rings: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        }[];
    };
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_net_id?: string | undefined;
} | {
    type: "pcb_copper_pour";
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    covered_with_solder_mask: boolean;
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_net_id?: string | undefined;
} | {
    message: string;
    type: "pcb_component_outside_board_error";
    pcb_component_outside_board_error_id: string;
    error_type: "pcb_component_outside_board_error";
    pcb_component_id: string;
    pcb_board_id: string;
    component_center: {
        x: number;
        y: number;
    };
    component_bounds: {
        min_x: number;
        max_x: number;
        min_y: number;
        max_y: number;
    };
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    source_component_id?: string | undefined;
} | {
    message: string;
    type: "pcb_component_not_on_board_edge_error";
    pcb_component_not_on_board_edge_error_id: string;
    error_type: "pcb_component_not_on_board_edge_error";
    pcb_component_id: string;
    pcb_board_id: string;
    component_center: {
        x: number;
        y: number;
    };
    pad_to_nearest_board_edge_distance: number;
    is_fatal?: boolean | undefined;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_component_invalid_layer_error";
    pcb_component_invalid_layer_error_id: string;
    error_type: "pcb_component_invalid_layer_error";
    source_component_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    is_fatal?: boolean | undefined;
    pcb_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_courtyard_rect";
    pcb_courtyard_rect_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    ccw_rotation?: number | undefined;
    color?: string | undefined;
} | {
    type: "pcb_courtyard_outline";
    pcb_courtyard_outline_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    outline: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_courtyard_polygon";
    pcb_courtyard_polygon_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    points: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "pcb_courtyard_circle";
    pcb_courtyard_circle_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "pcb_courtyard_pill";
    pcb_courtyard_pill_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    radius: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "schematic_box";
    width: number;
    height: number;
    is_dashed: boolean;
    x: number;
    y: number;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_text";
    schematic_text_id: string;
    text: string;
    font_size: number;
    position: {
        x: number;
        y: number;
    };
    rotation: number;
    anchor: "top" | "bottom" | "center" | "left" | "right" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    color: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    source_trace_id?: string | undefined;
    text_parts?: {
        text: string;
        is_overlined?: boolean | undefined;
    }[] | undefined;
    display_superscript?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_line";
    schematic_line_id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    dash_length?: number | undefined;
    dash_gap?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_rect";
    schematic_rect_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    rotation: number;
    color: string;
    is_filled: boolean;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    layer?: "background" | "foreground" | undefined;
    fill_color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_circle";
    schematic_circle_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    color: string;
    is_filled: boolean;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    fill_color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_arc";
    schematic_arc_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    start_angle_degrees: number;
    end_angle_degrees: number;
    direction: "clockwise" | "counterclockwise";
    color: string;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_component";
    size: {
        width: number;
        height: number;
    };
    center: {
        x: number;
        y: number;
    };
    schematic_component_id: string;
    is_box_with_pins: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    source_component_id?: string | undefined;
    do_not_place?: boolean | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    metadata?: {
        [x: string]: unknown;
        kicad_symbol?: {
            symbolName?: string | undefined;
            extends?: string | undefined;
            pinNumbers?: {
                hide?: boolean | undefined;
            } | undefined;
            pinNames?: {
                offset?: number | undefined;
                hide?: boolean | undefined;
            } | undefined;
            excludeFromSim?: boolean | undefined;
            inBom?: boolean | undefined;
            onBoard?: boolean | undefined;
            properties?: {
                [x: string]: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Reference?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Value?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Footprint?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Datasheet?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Description?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_keywords?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_fp_filters?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
            } | undefined;
            embeddedFonts?: boolean | undefined;
        } | undefined;
    } | undefined;
    pin_spacing?: number | undefined;
    pin_styles?: Record<string, {
        left_margin?: number | undefined;
        right_margin?: number | undefined;
        top_margin?: number | undefined;
        bottom_margin?: number | undefined;
    }> | undefined;
    box_width?: number | undefined;
    symbol_name?: string | undefined;
    port_arrangement?: {
        left_size: number;
        right_size: number;
        top_size?: number | undefined;
        bottom_size?: number | undefined;
    } | {
        left_side?: {
            pins: number[];
            direction?: "top-to-bottom" | "bottom-to-top" | undefined;
        } | undefined;
        right_side?: {
            pins: number[];
            direction?: "top-to-bottom" | "bottom-to-top" | undefined;
        } | undefined;
        top_side?: {
            pins: number[];
            direction?: "left-to-right" | "right-to-left" | undefined;
        } | undefined;
        bottom_side?: {
            pins: number[];
            direction?: "left-to-right" | "right-to-left" | undefined;
        } | undefined;
    } | undefined;
    port_labels?: Record<string, string> | undefined;
    symbol_display_value?: string | undefined;
    subcircuit_id?: string | undefined;
    schematic_group_id?: string | undefined;
    is_schematic_group?: boolean | undefined;
    source_group_id?: string | undefined;
} | {
    type: "schematic_symbol";
    schematic_symbol_id: string;
    name?: string | undefined;
    metadata?: {
        [x: string]: unknown;
        kicad_symbol?: {
            symbolName?: string | undefined;
            extends?: string | undefined;
            pinNumbers?: {
                hide?: boolean | undefined;
            } | undefined;
            pinNames?: {
                offset?: number | undefined;
                hide?: boolean | undefined;
            } | undefined;
            excludeFromSim?: boolean | undefined;
            inBom?: boolean | undefined;
            onBoard?: boolean | undefined;
            properties?: {
                [x: string]: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Reference?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Value?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Footprint?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Datasheet?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Description?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_keywords?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_fp_filters?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
            } | undefined;
            embeddedFonts?: boolean | undefined;
        } | undefined;
    } | undefined;
} | {
    type: "schematic_port";
    schematic_port_id: string;
    source_port_id: string;
    center: {
        x: number;
        y: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_group_id?: string | undefined;
    boundary_position?: {
        x: number;
        y: number;
    } | undefined;
    facing_direction?: "left" | "right" | "up" | "down" | undefined;
    distance_from_component_edge?: number | undefined;
    side_of_component?: "top" | "bottom" | "left" | "right" | undefined;
    true_ccw_index?: number | undefined;
    pin_number?: number | undefined;
    display_pin_number?: string | undefined;
    display_pin_label?: string | undefined;
    display_pin_label_text_parts?: {
        text: string;
        is_overlined?: boolean | undefined;
    }[] | undefined;
    display_pin_label_font_size?: number | undefined;
    subcircuit_id?: string | undefined;
    is_connected?: boolean | undefined;
    is_internal_circuit_port?: boolean | undefined;
    is_overlapping_internal_circuit_port?: boolean | undefined;
    has_input_arrow?: boolean | undefined;
    has_output_arrow?: boolean | undefined;
    is_drawn_with_inversion_circle?: boolean | undefined;
} | {
    type: "schematic_trace";
    schematic_trace_id: string;
    junctions: {
        x: number;
        y: number;
    }[];
    edges: {
        from: {
            x: number;
            y: number;
        };
        to: {
            x: number;
            y: number;
        };
        is_crossing?: boolean | undefined;
        from_schematic_port_id?: string | undefined;
        to_schematic_port_id?: string | undefined;
    }[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
} | {
    type: "schematic_path";
    schematic_path_id: string;
    is_dashed: boolean;
    points: {
        x: number;
        y: number;
    }[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    fill_color?: string | undefined;
    is_filled?: boolean | undefined;
    stroke_width?: number | null | undefined;
    stroke_color?: string | undefined;
    dash_length?: number | undefined;
    dash_gap?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "schematic_error";
    schematic_error_id: string;
    error_type: "schematic_port_not_found";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "schematic_layout_error";
    schematic_layout_error_id: string;
    error_type: "schematic_layout_error";
    source_group_id: string;
    schematic_group_id: string;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_net_label";
    schematic_net_label_id: string;
    source_net_id: string;
    center: {
        x: number;
        y: number;
    };
    anchor_side: "top" | "bottom" | "left" | "right";
    text: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_trace_id?: string | undefined;
    source_trace_id?: string | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    font_size?: number | undefined;
    display_superscript?: string | undefined;
    symbol_name?: string | undefined;
    is_movable?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_debug_object";
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    size: {
        width: number;
        height: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_debug_object";
    shape: "line";
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_debug_object";
    shape: "point";
    center: {
        x: number;
        y: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_voltage_probe";
    schematic_voltage_probe_id: string;
    position: {
        x: number;
        y: number;
    };
    schematic_trace_id: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    source_component_id?: string | undefined;
    name?: string | undefined;
    voltage?: number | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    label_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
} | {
    type: "schematic_manual_edit_conflict_warning";
    schematic_manual_edit_conflict_warning_id: string;
    warning_type: "schematic_manual_edit_conflict_warning";
    message: string;
    schematic_component_id: string;
    source_component_id: string;
    schematic_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_component_overlap_warning";
    schematic_component_overlap_warning_id: string;
    warning_type: "schematic_component_overlap_warning";
    message: string;
    schematic_component_ids: [string, string];
    schematic_sheet_id?: string | undefined;
} | {
    type: "schematic_component_styling_warning";
    schematic_component_styling_warning_id: string;
    warning_type: "schematic_component_styling_warning";
    message: string;
    schematic_component_id: string;
    styling_issue_type: string;
    schematic_port_ids?: string[] | undefined;
    source_component_id?: string | undefined;
    schematic_sheet_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_sheet_styling_warning";
    schematic_sheet_styling_warning_id: string;
    warning_type: "schematic_sheet_styling_warning";
    message: string;
    schematic_sheet_id: string;
    styling_issue_type: "non_default_sheet_size";
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_missing_sheet_warning";
    schematic_missing_sheet_warning_id: string;
    warning_type: "schematic_missing_sheet_warning";
    message: string;
} | {
    type: "schematic_element_outside_sheet_warning";
    schematic_element_outside_sheet_warning_id: string;
    warning_type: "schematic_element_outside_sheet_warning";
    message: string;
    schematic_sheet_id: string;
    schematic_element_type: "schematic_component" | "schematic_trace" | "schematic_net_label";
    schematic_element_id: string;
} | {
    type: "schematic_graphic";
    schematic_graphic_id: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
    svg_content?: string | undefined;
    width?: number | undefined;
    height?: number | undefined;
} | {
    type: "schematic_group";
    schematic_group_id: string;
    source_group_id: string;
    width: number;
    height: number;
    center: {
        x: number;
        y: number;
    };
    schematic_component_ids: string[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    is_subcircuit?: boolean | undefined;
    subcircuit_id?: string | undefined;
    show_as_schematic_box?: boolean | undefined;
    show_boundary?: boolean | undefined;
    name?: string | undefined;
    description?: string | undefined;
} | {
    type: "schematic_sheet";
    schematic_sheet_id: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    name?: string | undefined;
    sheet_index?: number | undefined;
    sheet_size?: "ansi_b" | "a4" | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    sheet_width?: number | undefined;
    sheet_height?: number | undefined;
    subcircuit_id?: string | undefined;
    outline_color?: string | undefined;
} | {
    type: "schematic_table";
    schematic_table_id: string;
    anchor_position: {
        x: number;
        y: number;
    };
    column_widths: number[];
    row_heights: number[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    cell_padding?: number | undefined;
    border_width?: number | undefined;
    subcircuit_id?: string | undefined;
    schematic_component_id?: string | undefined;
    anchor?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
} | {
    type: "schematic_table_cell";
    schematic_table_cell_id: string;
    schematic_table_id: string;
    start_row_index: number;
    end_row_index: number;
    start_column_index: number;
    end_column_index: number;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    text?: string | undefined;
    horizontal_align?: "center" | "left" | "right" | undefined;
    vertical_align?: "top" | "bottom" | "middle" | undefined;
    font_size?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "cad_component";
    cad_component_id: string;
    source_component_id: string;
    position: {
        x: number;
        y: number;
        z: number;
    };
    model_object_fit: "contain_within_bounds" | "fill_bounds";
    anchor_alignment: "center" | "center_of_component_on_board_surface";
    pcb_component_id?: string | undefined;
    rotation?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    is_on_folded_board?: boolean | undefined;
    size?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    subcircuit_id?: string | undefined;
    footprinter_string?: string | undefined;
    model_obj_url?: string | undefined;
    model_stl_url?: string | undefined;
    model_3mf_url?: string | undefined;
    model_gltf_url?: string | undefined;
    model_glb_url?: string | undefined;
    model_step_url?: string | undefined;
    model_wrl_url?: string | undefined;
    model_asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
    model_unit_to_mm_scale_factor?: number | undefined;
    model_board_normal_direction?: "x-" | "x+" | "y+" | "y-" | "z+" | "z-" | undefined;
    model_origin_position?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    model_origin_alignment?: "center" | "unknown" | "center_of_component_on_board_surface" | "bottom_center_of_component" | undefined;
    model_jscad?: any;
    color?: string | undefined;
    show_as_translucent_model?: boolean | undefined;
    show_as_bounding_box?: boolean | undefined;
    show_hidden_edges?: boolean | undefined;
} | {
    type: "cad_assembly_bom_item";
    cad_assembly_bom_item_id: string;
    name: string;
    quantity: number;
    parent_cad_assembly_bom_item_id?: string | undefined;
    source_component_id?: string | undefined;
    cad_component_ids?: string[] | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    purchase_urls?: string[] | undefined;
} | {
    type: "cad_explosion_stage";
    cad_explosion_stage_id: string;
    name: string;
    order: number;
    cad_component_ids: string[];
    cad_reference_surface_ids?: string[] | undefined;
} | {
    type: "cad_explosion_move";
    cad_explosion_move_id: string;
    cad_explosion_stage_id: string;
    order: number;
    targets: ({
        type: "cad_reference_surface";
        cad_reference_surface_id: string;
    } | {
        type: "cad_component";
        cad_component_id: string;
    } | {
        type: "cad_explosion_stage";
        cad_explosion_stage_id: string;
    })[];
    translation: {
        x: number;
        y: number;
        z: number;
    };
} | {
    type: "cad_cable";
    cad_cable_id: string;
    name: string;
    from_source_component_id: string;
    to_source_component_id: string;
    cableprinter_string: string;
    path: {
        x: number;
        y: number;
        z: number;
    }[];
    from_connector_pin1_position?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    to_connector_pin1_position?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    nominal_length?: number | undefined;
    length_tolerance?: number | undefined;
    from_connector_name?: string | undefined;
    to_connector_name?: string | undefined;
} | {
    type: "cad_cable_wire";
    cad_cable_wire_id: string;
    cad_cable_id: string;
    from_pin_number: number;
    to_pin_number: number;
    color?: string | undefined;
    wire_awg?: number | undefined;
    name?: string | undefined;
} | {
    type: "cad_reference_surface";
    cad_reference_surface_id: string;
    source_component_id: string;
    name: string;
    shape: "rect";
    center: {
        x: number;
        y: number;
        z: number;
    };
    normal: {
        x: number;
        y: number;
        z: number;
    };
    x_axis: {
        x: number;
        y: number;
        z: number;
    };
    width?: number | undefined;
    height?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "cad_sticker";
    cad_sticker_id: string;
    source_component_id: string;
    center: {
        x: number;
        y: number;
        z: number;
    };
    normal_direction: {
        x: number;
        y: number;
        z: number;
    };
    x_axis_direction: {
        x: number;
        y: number;
        z: number;
    };
    width: number;
    height: number;
    applied_to_source_component_id?: string | undefined;
    corner_radius?: number | undefined;
    thickness?: number | undefined;
    image_asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
    background_color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "cad_collision_error";
    cad_collision_error_id: string;
    error_type: "cad_collision_error";
    cad_component_ids: string[];
    source_component_ids: string[];
    intersection_area_mm2: number;
    threshold_area_mm2: number;
    is_fatal?: boolean | undefined;
    pcb_component_ids?: string[] | undefined;
} | {
    message: string;
    type: "cad_explosion_collision_error";
    cad_explosion_collision_error_id: string;
    error_type: "cad_explosion_collision_error";
    cad_explosion_stage_id: string;
    cad_explosion_move_id: string;
    moving_cad_component_id: string;
    obstacle: {
        type: "cad_component";
        cad_component_id: string;
    } | {
        type: "pcb_board";
        pcb_board_id: string;
    };
    source_component_ids: string[];
    swept_intersection_volume_mm3: number;
    is_fatal?: boolean | undefined;
} | {
    message: string;
    type: "cad_explosion_collision_check_warning";
    cad_explosion_collision_check_warning_id: string;
    error_type: "cad_explosion_collision_check_warning";
    cad_explosion_stage_ids: string[];
    cad_component_ids: string[];
    pcb_board_ids: string[];
    reason: "unsupported_geometry" | "invalid_geometry" | "collision_check_failed";
    is_fatal?: boolean | undefined;
} | {
    type: "cad_laser_engraving_text";
    cad_laser_engraving_text_id: string;
    source_laser_engraving_text_id: string;
    source_component_id: string;
    text: string;
    font: "tscircuit2024";
    font_size: number;
    anchor_position: {
        x: number;
        y: number;
        z: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    normal_direction: {
        x: number;
        y: number;
        z: number;
    };
    x_axis_direction: {
        x: number;
        y: number;
        z: number;
    };
    cad_component_id?: string | undefined;
    cad_reference_surface_id?: string | undefined;
    color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "simulation_voltage_source";
    simulation_voltage_source_id: string;
    is_dc_source: true;
    voltage: number;
    positive_source_port_id?: string | undefined;
    negative_source_port_id?: string | undefined;
    positive_source_net_id?: string | undefined;
    negative_source_net_id?: string | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_voltage_source";
    simulation_voltage_source_id: string;
    is_dc_source: false;
    terminal1_source_port_id?: string | undefined;
    terminal2_source_port_id?: string | undefined;
    terminal1_source_net_id?: string | undefined;
    terminal2_source_net_id?: string | undefined;
    voltage?: number | undefined;
    frequency?: number | undefined;
    peak_to_peak_voltage?: number | undefined;
    wave_shape?: "square" | "triangle" | "sawtooth" | "sinewave" | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
    pulse_delay?: number | undefined;
    rise_time?: number | undefined;
    fall_time?: number | undefined;
    pulse_width?: number | undefined;
    period?: number | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_current_source";
    simulation_current_source_id: string;
    is_dc_source: true;
    current: number;
    positive_source_port_id?: string | undefined;
    negative_source_port_id?: string | undefined;
    positive_source_net_id?: string | undefined;
    negative_source_net_id?: string | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_current_source";
    simulation_current_source_id: string;
    is_dc_source: false;
    terminal1_source_port_id?: string | undefined;
    terminal2_source_port_id?: string | undefined;
    terminal1_source_net_id?: string | undefined;
    terminal2_source_net_id?: string | undefined;
    current?: number | undefined;
    frequency?: number | undefined;
    peak_to_peak_current?: number | undefined;
    wave_shape?: "square" | "triangle" | "sawtooth" | "sinewave" | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_experiment";
    simulation_experiment_id: string;
    name: string;
    experiment_type: "spice_dc_sweep" | "spice_dc_operating_point" | "spice_transient_analysis" | "spice_ac_analysis" | "pcb_return_current";
    subcircuit_id?: string | undefined;
    spice_engine?: string | undefined;
    time_per_step?: number | undefined;
    start_time_ms?: number | undefined;
    end_time_ms?: number | undefined;
    spice_options?: {
        method?: "trap" | "gear" | undefined;
        reltol?: string | number | undefined;
        abstol?: string | number | undefined;
        vntol?: string | number | undefined;
    } | undefined;
    dc_sweep_voltage_source_id?: string | undefined;
    dc_sweep_current_source_id?: string | undefined;
    dc_sweep_start?: number | undefined;
    dc_sweep_stop?: number | undefined;
    dc_sweep_step?: number | undefined;
    dc_sweep_unit?: circuit_json.SimulationDcSweepUnit | undefined;
    ac_sweep_type?: "linear" | "decade" | "octave" | undefined;
    ac_samples_per_interval?: number | undefined;
    ac_sample_count?: number | undefined;
    ac_start_frequency_hz?: number | undefined;
    ac_stop_frequency_hz?: number | undefined;
} | {
    type: "simulation_ibis_model";
    simulation_ibis_model_id: string;
    source_component_id: string;
    ibis_model_asset: {
        mimetype: string;
        project_relative_path: string;
        url: string;
    };
    ibis_component_name: string;
    ibis_pin_name_to_source_port_id: Record<string, string>;
    ibis_pin_name_to_model_name?: Record<string, string> | undefined;
    ibis_pin_name_to_reference_source_port_ids?: Record<string, {
        pullup_reference_source_port_id?: string | undefined;
        pulldown_reference_source_port_id?: string | undefined;
        power_clamp_reference_source_port_id?: string | undefined;
        ground_clamp_reference_source_port_id?: string | undefined;
        external_reference_source_port_id?: string | undefined;
    }> | undefined;
} | {
    type: "simulation_eye_diagram";
    simulation_eye_diagram_id: string;
    name: string;
    simulation_pcb_transient_channel_simulation_id: string;
    simulation_pcb_driver_receiver_channel_ids?: string[] | undefined;
    start_time_ms?: number | undefined;
    end_time_ms?: number | undefined;
} | {
    type: "simulation_pcb_transient_channel_simulation";
    simulation_pcb_transient_channel_simulation_id: string;
    bit_rate_bps: number;
    allow_unrouted_traces: boolean;
    name?: string | undefined;
    duration_ms?: number | undefined;
    aggressor_pattern?: string | undefined;
    aggressor_disabled?: boolean | undefined;
} | {
    type: "simulation_pcb_driver_receiver_channel";
    simulation_pcb_driver_receiver_channel_id: string;
    simulation_pcb_transient_channel_simulation_id: string;
    name: string;
    driver: {
        source_port_id: string;
        ibis_model_name?: string | undefined;
    } | {
        p_source_port_id: string;
        n_source_port_id: string;
        p_ibis_model_name?: string | undefined;
        n_ibis_model_name?: string | undefined;
    };
    receivers: ({
        source_port_id: string;
        ibis_model_name?: string | undefined;
    } | {
        p_source_port_id: string;
        n_source_port_id: string;
        p_ibis_model_name?: string | undefined;
        n_ibis_model_name?: string | undefined;
    })[];
    bit_rate_bps: number;
    pattern: string;
    offset_ms: number;
    seed?: number | undefined;
    driver_disabled?: boolean | undefined;
} | {
    timestamps_ms: number[];
    voltage_levels: number[];
    type: "simulation_signal_waveform_result";
    simulation_signal_waveform_result_id: string;
    simulation_pcb_driver_receiver_channel_id: string;
    source_port_id: string;
    idle_voltage_v?: number | undefined;
} | {
    type: "simulation_pcb_transient_channel_result";
    simulation_pcb_transient_channel_result_id: string;
    simulation_pcb_transient_channel_simulation_id: string;
    conductors: {
        simulation_pcb_driver_receiver_channel_id: string;
        source_port_id: string;
    }[];
    matrices: {
        frequency_hz: number;
        resistance_ohms: number[][];
        inductance_henries: number[][];
        capacitance_farads: number[][];
        conductance_siemens: number[][];
    }[];
} | {
    type: "simulation_return_current_excitation";
    simulation_return_current_excitation_id: string;
    simulation_experiment_id: string;
    pcb_trace_id: string;
    ground_source_net_id: string;
    current: number;
    return_source: {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_port";
        pcb_port_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_via";
        pcb_via_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_copper_pour";
        pcb_copper_pour_id: string;
    };
    return_sink: {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_port";
        pcb_port_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_via";
        pcb_via_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_copper_pour";
        pcb_copper_pour_id: string;
    };
    source_port?: {
        signal_pcb_port_id: string;
        reference_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        resistance: number;
        reference_pcb_port_id?: string | undefined;
    } | undefined;
    load_port?: {
        signal_pcb_port_id: string;
        reference_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        resistance: number;
        reference_pcb_port_id?: string | undefined;
    } | undefined;
} | {
    type: "simulation_pcb_return_current_result";
    simulation_pcb_return_current_result_id: string;
    simulation_experiment_id: string;
    pcb_board_id: string;
    simulation_return_current_excitation_ids: string[];
    frequency_hz?: number | undefined;
} | {
    type: "simulation_pcb_return_current_field";
    simulation_pcb_return_current_field_id: string;
    simulation_pcb_return_current_result_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    source_net_id: string;
    field_type: "real" | "complex_phasor";
    min_x: number;
    min_y: number;
    columns: number;
    rows: number;
    cell_width: number;
    cell_height: number;
    copper_thickness: number;
    data_format: "simulation_return_current_grid_json_v1";
    field_asset: {
        mimetype: string;
        project_relative_path: string;
        url: string;
    };
} | {
    type: "simulation_pcb_return_current_heatmap";
    simulation_pcb_return_current_heatmap_id: string;
    simulation_pcb_return_current_result_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    source_net_id: string;
    min_x: number;
    min_y: number;
    max_x: number;
    max_y: number;
    image_asset: {
        mimetype: string;
        project_relative_path: string;
        url: string;
    };
} | {
    type: "simulation_pcb_return_current_marker";
    simulation_pcb_return_current_marker_id: string;
    simulation_pcb_return_current_result_id: string;
    role: "return_source" | "return_sink" | "signal_source" | "signal_load" | "signal_transition" | "return_transition";
    target_type: "pcb_port";
    pcb_port_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    label?: string | undefined;
    label_x?: number | undefined;
    label_y?: number | undefined;
} | {
    type: "simulation_pcb_return_current_marker";
    simulation_pcb_return_current_marker_id: string;
    simulation_pcb_return_current_result_id: string;
    role: "return_source" | "return_sink" | "signal_source" | "signal_load" | "signal_transition" | "return_transition";
    target_type: "pcb_via";
    pcb_via_id: string;
    from_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    to_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    label?: string | undefined;
    label_x?: number | undefined;
    label_y?: number | undefined;
} | {
    type: "simulation_transient_voltage_graph";
    simulation_transient_voltage_graph_id: string;
    simulation_experiment_id: string;
    voltage_levels: number[];
    time_per_step: number;
    start_time_ms: number;
    end_time_ms: number;
    simulation_voltage_probe_id?: string | undefined;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    timestamps_ms?: number[] | undefined;
    source_component_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_transient_current_graph";
    simulation_transient_current_graph_id: string;
    simulation_experiment_id: string;
    current_levels: number[];
    time_per_step: number;
    start_time_ms: number;
    end_time_ms: number;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    timestamps_ms?: number[] | undefined;
    source_component_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_operating_point_voltage";
    simulation_dc_operating_point_voltage_id: string;
    simulation_experiment_id: string;
    simulation_voltage_probe_id: string;
    voltage: number;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_operating_point_current";
    simulation_dc_operating_point_current_id: string;
    simulation_experiment_id: string;
    simulation_current_probe_id: string;
    current: number;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_sweep_voltage_graph";
    simulation_dc_sweep_voltage_graph_id: string;
    simulation_experiment_id: string;
    simulation_voltage_probe_id: string;
    sweep_values: number[];
    sweep_unit: circuit_json.SimulationDcSweepUnit;
    voltage_levels: number[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_sweep_current_graph";
    simulation_dc_sweep_current_graph_id: string;
    simulation_experiment_id: string;
    simulation_current_probe_id: string;
    sweep_values: number[];
    sweep_unit: circuit_json.SimulationDcSweepUnit;
    current_levels: number[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_ac_sweep_voltage_graph";
    simulation_ac_sweep_voltage_graph_id: string;
    simulation_experiment_id: string;
    simulation_voltage_probe_id: string;
    frequencies_hz: number[];
    complex_voltages: {
        re: number;
        im: number;
    }[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_ac_sweep_current_graph";
    simulation_ac_sweep_current_graph_id: string;
    simulation_experiment_id: string;
    simulation_current_probe_id: string;
    frequencies_hz: number[];
    complex_currents: {
        re: number;
        im: number;
    }[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "resistance";
    resistor_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "capacitance";
    capacitor_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "inductance";
    inductor_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "voltage";
    source_net_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "current";
    current_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_switch";
    simulation_switch_id: string;
    source_component_id?: string | undefined;
    closes_at?: number | undefined;
    opens_at?: number | undefined;
    starts_closed?: boolean | undefined;
    switching_frequency?: number | undefined;
} | {
    type: "simulation_voltage_probe";
    simulation_voltage_probe_id: string;
    source_component_id?: string | undefined;
    name?: string | undefined;
    signal_input_source_port_id?: string | undefined;
    signal_input_source_net_id?: string | undefined;
    reference_input_source_port_id?: string | undefined;
    reference_input_source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_current_probe";
    simulation_current_probe_id: string;
    source_component_id?: string | undefined;
    name?: string | undefined;
    positive_source_port_id?: string | undefined;
    negative_source_port_id?: string | undefined;
    positive_source_net_id?: string | undefined;
    negative_source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_oscilloscope_trace";
    simulation_oscilloscope_trace_id: string;
    simulation_transient_voltage_graph_id?: string | undefined;
    simulation_transient_current_graph_id?: string | undefined;
    simulation_voltage_probe_id?: string | undefined;
    simulation_current_probe_id?: string | undefined;
    display_name?: string | undefined;
    color?: string | undefined;
    display_center_value?: number | undefined;
    display_center_offset_divs?: number | undefined;
    volts_per_div?: number | undefined;
    amps_per_div?: number | undefined;
} | {
    message: string;
    type: "simulation_unknown_experiment_error";
    simulation_unknown_experiment_error_id: string;
    error_type: "simulation_unknown_experiment_error";
    is_fatal?: boolean | undefined;
    simulation_experiment_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "simulation_op_amp";
    simulation_op_amp_id: string;
    inverting_input_source_port_id: string;
    non_inverting_input_source_port_id: string;
    output_source_port_id: string;
    positive_supply_source_port_id: string;
    negative_supply_source_port_id: string;
    source_component_id?: string | undefined;
} | {
    type: "simulation_spice_subcircuit";
    simulation_spice_subcircuit_id: string;
    source_component_id: string;
    spice_pin_to_source_port_map: Record<string, string>;
    subcircuit_source: string;
})[]>;

declare const runTscircuitModule: (module: string, opts?: {
    props?: Record<string, any>;
    exportName?: string;
    /** Session token for authenticating with the tscircuit npm registry */
    tscircuitSessionToken?: string;
}) => Promise<({
    type: "pcb_via";
    pcb_via_id: string;
    x: number;
    y: number;
    outer_diameter: number;
    hole_diameter: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_group_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    topmost_drill_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    bottommost_drill_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    through_hole?: boolean | undefined;
    from_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    to_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    pcb_port_ids?: string[] | undefined;
    pcb_trace_id?: string | undefined;
    source_trace_id?: string | undefined;
    source_net_id?: string | undefined;
    net_is_assignable?: boolean | undefined;
    net_assigned?: boolean | undefined;
    tented_on_top?: boolean | undefined;
    tented_on_bottom?: boolean | undefined;
} | {
    type: "system_block_page";
    system_block_page_id: string;
    width: number;
    height: number;
    name?: string | undefined;
    display_name?: string | undefined;
    description?: string | undefined;
} | {
    type: "system_block_group";
    system_block_group_id: string;
    system_block_page_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    parent_system_block_group_id?: string | undefined;
    name?: string | undefined;
    display_name?: string | undefined;
    description?: string | undefined;
    pcb_component_ids?: string[] | undefined;
    pcb_group_id?: string | undefined;
} | {
    type: "system_block_component";
    system_block_component_id: string;
    system_block_page_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    system_block_group_id?: string | undefined;
    name?: string | undefined;
    display_name?: string | undefined;
    description?: string | undefined;
    pcb_component_ids?: string[] | undefined;
    pcb_group_id?: string | undefined;
} | {
    type: "system_block_connection";
    system_block_connection_id: string;
    system_block_page_id: string;
    from_system_block_component_id: string;
    to_system_block_component_id: string;
    is_signal: boolean;
    is_power: boolean;
    direction: "none" | "forward" | "both";
    route: {
        x: number;
        y: number;
        cubic_bezier_control_points?: [{
            x: number;
            y: number;
        }, {
            x: number;
            y: number;
        }] | undefined;
    }[];
    name?: string | undefined;
    color?: string | undefined;
    line_style?: "solid" | "dashed" | "dotted" | undefined;
    label?: string | undefined;
    label_anchor_center?: {
        x: number;
        y: number;
    } | undefined;
} | {
    type: "pcb_quote_estimate";
    pcb_quote_estimate_id: string;
    pcb_board_id: string;
    supplier_name: string;
    currency: string;
    quantity: number;
    estimated_at: string;
    is_manufacturing_cost_complete: boolean;
    is_landed_cost_complete: boolean;
    assembled_quantity?: number | undefined;
    expires_at?: string | undefined;
    pricing_model_version?: string | undefined;
    quote_request_hash?: string | undefined;
    destination_country_code?: string | undefined;
    shipping_service?: string | undefined;
    pcb_fabrication_cost?: number | undefined;
    pcb_setup_cost?: number | undefined;
    assembly_setup_cost?: number | undefined;
    assembly_placement_cost?: number | undefined;
    assembly_labor_cost?: number | undefined;
    stencil_cost?: number | undefined;
    packaging_cost?: number | undefined;
    parts_placement_confirmation_cost?: number | undefined;
    special_components_cost?: number | undefined;
    expedited_build_cost?: number | undefined;
    components_cost?: number | undefined;
    extended_component_loading_cost?: number | undefined;
    component_attrition_cost?: number | undefined;
    component_baking_cost?: number | undefined;
    hand_soldering_cost?: number | undefined;
    x_ray_inspection_cost?: number | undefined;
    small_hole_cost?: number | undefined;
    via_in_pad_cost?: number | undefined;
    via_filling_cost?: number | undefined;
    kelvin_test_cost?: number | undefined;
    impedance_control_cost?: number | undefined;
    surface_finish_cost?: number | undefined;
    panelization_cost?: number | undefined;
    engineering_cost?: number | undefined;
    other_manufacturing_cost?: number | undefined;
    shipping_cost?: number | undefined;
    duties_cost?: number | undefined;
    import_tax_cost?: number | undefined;
    customs_duties_and_taxes_cost?: number | undefined;
    tax_cost?: number | undefined;
    brokerage_cost?: number | undefined;
    discount_cost?: number | undefined;
    manufacturing_cost?: number | undefined;
    total_cost?: number | undefined;
    unit_cost?: number | undefined;
    assumptions?: string[] | undefined;
    warnings?: string[] | undefined;
} | {
    type: "drawing_assembly_stage";
    drawing_assembly_stage_id: string;
    name: string;
    source_component_ids?: string[] | undefined;
    pcb_board_ids?: string[] | undefined;
    includes_stage_ids?: string[] | undefined;
    display_name?: string | undefined;
} | {
    type: "drawing_part_label";
    drawing_part_label_id: string;
    text: string;
    anchor: {
        x: number;
        y: number;
        z: number;
    };
    source_component_ids?: string[] | undefined;
    pcb_board_ids?: string[] | undefined;
    includes_stage_ids?: string[] | undefined;
    drawing_part_view_id?: string | undefined;
    drawing_explosion_view_id?: string | undefined;
    label_position?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    x_offset_from_view_center?: number | undefined;
    y_offset_from_view_center?: number | undefined;
} | {
    type: "drawing_page_note";
    drawing_page_note_id: string;
    drawing_page_id: string;
    text: string;
    position?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    x_offset_from_view_center?: number | undefined;
    y_offset_from_view_center?: number | undefined;
    drawing_part_view_id?: string | undefined;
    drawing_explosion_view_id?: string | undefined;
    font_size?: number | undefined;
} | {
    type: "drawing_page";
    drawing_page_id: string;
    width: number;
    height: number;
    name?: string | undefined;
    display_name?: string | undefined;
    page_size?: "ansi_b" | "iso_a0" | "iso_a1" | "iso_a2" | "iso_a3" | "iso_a4" | "ansi_a" | "ansi_c" | "ansi_d" | "ansi_e" | undefined;
    orientation?: "landscape" | "portrait" | undefined;
    anchor_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
} | {
    type: "drawing_page_title_block";
    drawing_page_title_block_id: string;
    drawing_page_id: string;
    title: string;
    legal_owner?: string | undefined;
    identification_number?: string | undefined;
    revision_index?: string | undefined;
    date_of_issue?: string | undefined;
    creator?: string | undefined;
    approval_person?: string | undefined;
    sheet_number?: number | undefined;
    number_of_sheets?: number | undefined;
} | {
    type: "drawing_part_view";
    drawing_part_view_id: string;
    drawing_page_id: string;
    direction: "x_positive" | "x_negative" | "y_positive" | "y_negative" | "z_positive" | "z_negative" | "isometric";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    source_group_id?: string | undefined;
    source_component_ids?: string[] | undefined;
    drawing_assembly_stage_id?: string | undefined;
    drawing_explosion_id?: undefined;
    moves?: undefined;
    factor?: undefined;
    show_trails?: undefined;
    name?: string | undefined;
    display_name?: string | undefined;
    scale?: number | undefined;
    show_hidden_edges?: boolean | undefined;
    section?: {
        axis: "x" | "y" | "z";
        offset: number;
        keep_side: "less" | "greater";
        hatch_spacing?: number | undefined;
    } | undefined;
} | {
    width: number;
    height: number;
    center: {
        x: number;
        y: number;
    };
    direction: "x_positive" | "x_negative" | "y_positive" | "y_negative" | "z_positive" | "z_negative" | "isometric";
    drawing_page_id: string;
    type: "drawing_explosion_view";
    drawing_explosion_view_id: string;
    drawing_assembly_stage_id: string;
    moves: {
        translation: {
            x: number;
            y: number;
            z: number;
        };
        source_component_ids?: string[] | undefined;
        pcb_board_ids?: string[] | undefined;
        includes_stage_ids?: string[] | undefined;
    }[];
    name?: string | undefined;
    scale?: number | undefined;
    display_name?: string | undefined;
    show_hidden_edges?: boolean | undefined;
    drawing_explosion_id?: undefined;
    section?: {
        axis: "x" | "y" | "z";
        offset: number;
        keep_side: "less" | "greater";
        hatch_spacing?: number | undefined;
    } | undefined;
    factor?: number | undefined;
    show_trails?: boolean | undefined;
    source_group_id?: undefined;
    source_component_ids?: undefined;
} | {
    type: "drawing_dimension_line";
    drawing_dimension_line_id: string;
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    text: string;
    drawing_part_view_id?: string | undefined;
    drawing_explosion_view_id?: string | undefined;
    edge_ref_start?: {
        x: number;
        y: number;
    } | undefined;
    edge_ref_end?: {
        x: number;
        y: number;
    } | undefined;
    edge_ref_name?: string | undefined;
    name?: string | undefined;
} | {
    type: "drawing_wiring_harness_view";
    drawing_wiring_harness_view_id: string;
    drawing_page_id: string;
    cad_cable_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    name?: string | undefined;
    display_name?: string | undefined;
    scale?: number | undefined;
} | {
    type: "drawing_table";
    drawing_table_id: string;
    drawing_page_id: string;
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    column_widths: number[];
    row_heights: number[];
    name?: string | undefined;
} | {
    type: "drawing_table_cell";
    drawing_table_cell_id: string;
    drawing_table_id: string;
    start_row_index: number;
    end_row_index: number;
    start_column_index: number;
    end_column_index: number;
    text: string;
    horizontal_align?: "center" | "left" | "right" | undefined;
    font_size?: number | undefined;
} | {
    type: "drawing_balloon";
    drawing_balloon_id: string;
    drawing_wiring_harness_view_id: string;
    texts: string[];
    harness_target: "from_connector" | "to_connector" | "wires";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
} | {
    message: string;
    type: "source_runtime_error";
    source_runtime_error_id: string;
    error_type: "source_runtime_error";
    phase_name?: string | undefined;
} | {
    type: "source_datasheet";
    source_datasheet_id: string;
    manufacturer_part_number: string;
    datasheet_pdf_urls: string[];
    description?: string | undefined;
} | {
    type: "source_trace";
    source_trace_id: string;
    connected_source_port_ids: string[];
    connected_source_net_ids: string[];
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    max_length?: number | undefined;
    max_via_count?: number | undefined;
    name?: string | undefined;
    min_trace_thickness?: number | undefined;
    display_name?: string | undefined;
} | {
    type: "source_bus";
    source_bus_id: string;
    source_trace_ids: string[];
    name?: string | undefined;
    max_length_skew?: number | undefined;
    target_impedance?: number | undefined;
    target_differential_impedance?: number | undefined;
    differential_pair?: {
        positive_source_trace_id: string;
        negative_source_trace_id: string;
        trace_gap?: number | undefined;
        max_uncoupled_length?: number | undefined;
    } | undefined;
    length_match_source_trace_ids?: string[] | undefined;
    min_length?: number | {
        reference: "longest_manhattan";
        source_trace_ids?: string[] | undefined;
        offset?: number | undefined;
    } | undefined;
    max_length?: number | {
        reference: "longest_manhattan";
        source_trace_ids?: string[] | undefined;
        offset?: number | undefined;
    } | undefined;
    target_length?: number | {
        reference: "longest_manhattan";
        source_trace_ids?: string[] | undefined;
        offset?: number | undefined;
    } | undefined;
    length_tolerance?: number | undefined;
    pcb_trace_spacing?: number | {
        width_multiplier: number;
    } | undefined;
    pcb_spacing_to_other_signals?: number | {
        width_multiplier: number;
    } | undefined;
    target_impedance_min?: number | undefined;
    target_impedance_max?: number | undefined;
    target_differential_impedance_min?: number | undefined;
    target_differential_impedance_max?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_port";
    name: string;
    source_port_id: string;
    pin_number?: number | undefined;
    port_hints?: string[] | undefined;
    source_component_id?: string | undefined;
    source_group_id?: string | undefined;
    most_frequently_referenced_by_name?: string | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    is_input?: boolean | undefined;
    is_output?: boolean | undefined;
    is_bidirectional?: boolean | undefined;
    is_passive?: boolean | undefined;
    can_use_tri_state?: boolean | undefined;
    is_using_tri_state?: boolean | undefined;
    can_use_open_collector?: boolean | undefined;
    is_using_open_collector?: boolean | undefined;
    can_use_open_emitter?: boolean | undefined;
    is_using_open_emitter?: boolean | undefined;
    is_gpio?: boolean | undefined;
    highlight_color?: string | undefined;
    must_be_connected?: boolean | undefined;
    provides_power?: boolean | undefined;
    requires_power?: boolean | undefined;
    provides_ground?: boolean | undefined;
    requires_ground?: boolean | undefined;
    provides_voltage?: number | undefined;
    requires_voltage?: number | undefined;
    required_voltage_tolerance?: number | undefined;
    do_not_connect?: boolean | undefined;
    include_in_board_pinout?: boolean | undefined;
    can_use_internal_pullup?: boolean | undefined;
    is_using_internal_pullup?: boolean | undefined;
    needs_external_pullup?: boolean | undefined;
    can_use_internal_pulldown?: boolean | undefined;
    is_using_internal_pulldown?: boolean | undefined;
    needs_external_pulldown?: boolean | undefined;
    can_use_open_drain?: boolean | undefined;
    is_using_open_drain?: boolean | undefined;
    can_use_push_pull?: boolean | undefined;
    is_using_push_pull?: boolean | undefined;
    should_have_decoupling_capacitor?: boolean | undefined;
    recommended_decoupling_capacitor_capacitance?: string | number | undefined;
    is_configured_for_i2c_sda?: boolean | undefined;
    is_configured_for_i2c_scl?: boolean | undefined;
    is_configured_for_spi_mosi?: boolean | undefined;
    is_configured_for_spi_miso?: boolean | undefined;
    is_configured_for_spi_sck?: boolean | undefined;
    is_configured_for_spi_cs?: boolean | undefined;
    is_configured_for_uart_tx?: boolean | undefined;
    is_configured_for_uart_rx?: boolean | undefined;
    supports_i2c_sda?: boolean | undefined;
    supports_i2c_scl?: boolean | undefined;
    supports_spi_mosi?: boolean | undefined;
    supports_spi_miso?: boolean | undefined;
    supports_spi_sck?: boolean | undefined;
    supports_spi_cs?: boolean | undefined;
    supports_uart_tx?: boolean | undefined;
    supports_uart_rx?: boolean | undefined;
} | {
    type: "source_component_internal_connection";
    source_component_internal_connection_id: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    type: "source_datasheet";
    source_datasheet_id: string;
    manufacturer_part_number: string;
    datasheet_pdf_urls: string[];
    description?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resistor";
    resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_capacitor";
    capacitance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    max_voltage_rating?: number | undefined;
    display_capacitance?: string | undefined;
    max_decoupling_trace_length?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_diode";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_fiducial";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_led";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    wavelength?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_ground";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_chip";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "printedpart";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    material?: "pla" | "petg" | "nylon" | undefined;
    color?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "subassembly";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "motor";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "sticker";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_power_source";
    voltage: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_current_source";
    current: number;
    wave_shape: "square" | "triangle" | "sawtooth" | "sine" | "dc";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    frequency?: number | undefined;
    peak_to_peak_current?: number | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_ammeter";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_battery";
    capacity: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_inductor";
    inductance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_inductance?: string | undefined;
    max_current_rating?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_push_button";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_potentiometer";
    max_resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_max_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_crystal";
    frequency: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_frequency?: string | undefined;
    load_capacitance?: number | undefined;
    display_load_capacitance?: string | undefined;
    pin_variant?: "two_pin" | "four_pin" | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pin_header";
    pin_count: number;
    gender: "male" | "female";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_connector";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    standard?: "usb_c" | "m2" | "jst_sh" | "jst_gh" | "jst_zh" | "jst_ph" | "jst_xh" | "jst_vh" | undefined;
    pin_count?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pinout";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resonator";
    load_capacitance: number;
    frequency: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    equivalent_series_resistance?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_switch";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_transistor";
    transistor_type: "npn" | "pnp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_test_point";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    footprint_variant?: "through_hole" | "pad" | undefined;
    pad_shape?: "circle" | "rect" | undefined;
    pad_diameter?: string | number | undefined;
    hole_diameter?: string | number | undefined;
    width?: string | number | undefined;
    height?: string | number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_mosfet";
    channel_type: "n" | "p";
    mosfet_mode: "enhancement" | "depletion";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_op_amp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_fuse";
    current_rating_amps: number;
    voltage_rating_volts: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_voltage_probe";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "interconnect";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_voltage_source";
    voltage: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    frequency?: number | undefined;
    peak_to_peak_voltage?: number | undefined;
    wave_shape?: "square" | "triangle" | "sawtooth" | "sinewave" | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
    pulse_delay?: number | undefined;
    rise_time?: number | undefined;
    fall_time?: number | undefined;
    pulse_width?: number | undefined;
    period?: number | undefined;
} | {
    type: "source_project_metadata";
    name?: string | undefined;
    software_used_string?: string | undefined;
    project_url?: string | undefined;
    source_filesystem_md5_hash?: string | undefined;
    created_at?: string | undefined;
} | {
    message: string;
    type: "source_missing_property_error";
    source_missing_property_error_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_missing_property_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_invalid_component_property_error";
    source_invalid_component_property_error_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_invalid_component_property_error";
    is_fatal?: boolean | undefined;
    property_value?: unknown;
    expected_format?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_failed_to_create_component_error";
    source_failed_to_create_component_error_id: string;
    error_type: "source_failed_to_create_component_error";
    is_fatal?: boolean | undefined;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    component_name?: string | undefined;
    subcircuit_id?: string | undefined;
    parent_source_component_id?: string | undefined;
    pcb_center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    schematic_center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
} | {
    message: string;
    type: "source_trace_not_connected_error";
    source_trace_not_connected_error_id: string;
    error_type: "source_trace_not_connected_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    source_group_id?: string | undefined;
    source_trace_id?: string | undefined;
    connected_source_port_ids?: string[] | undefined;
    selectors_not_found?: string[] | undefined;
} | {
    type: "source_property_ignored_warning";
    source_property_ignored_warning_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_property_ignored_warning";
    message: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_pin_missing_trace_warning";
    source_pin_missing_trace_warning_id: string;
    warning_type: "source_pin_missing_trace_warning";
    message: string;
    source_component_id: string;
    source_port_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_missing_manufacturer_part_number_warning";
    source_missing_manufacturer_part_number_warning_id: string;
    warning_type: "source_missing_manufacturer_part_number_warning";
    message: string;
    source_component_id: string;
    standard?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_refdes_convention_warning";
    source_refdes_convention_warning_id: string;
    warning_type: "source_refdes_convention_warning";
    message: string;
    source_component_id: string;
    refdes: string;
    source_component_ftype: string;
    expected_prefixes: string[];
    actual_prefix?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component_availability_warning";
    source_component_availability_warning_id: string;
    warning_type: "source_component_availability_warning";
    message: string;
    source_component_id: string;
    supplier_name: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc";
    supplier_part_numbers: [string, ...string[]];
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_i2c_misconfigured_error";
    source_i2c_misconfigured_error_id: string;
    error_type: "source_i2c_misconfigured_error";
    source_port_ids: string[];
    is_fatal?: boolean | undefined;
} | {
    message: string;
    type: "source_component_misconfigured_error";
    source_component_misconfigured_error_id: string;
    error_type: "source_component_misconfigured_error";
    source_component_ids: string[];
    is_fatal?: boolean | undefined;
    source_port_ids?: string[] | undefined;
} | {
    type: "source_net";
    source_net_id: string;
    name: string;
    member_source_group_ids: string[];
    is_power?: boolean | undefined;
    is_ground?: boolean | undefined;
    is_digital_signal?: boolean | undefined;
    is_analog_signal?: boolean | undefined;
    is_positive_voltage_source?: boolean | undefined;
    trace_width?: number | undefined;
    min_trace_clearance?: number | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
} | {
    type: "source_group";
    source_group_id: string;
    subcircuit_id?: string | undefined;
    parent_subcircuit_id?: string | undefined;
    parent_source_group_id?: string | undefined;
    is_subcircuit?: boolean | undefined;
    default_schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    show_as_schematic_box?: boolean | undefined;
    name?: string | undefined;
    was_automatically_named?: boolean | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_chip";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_capacitor";
    capacitance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    max_voltage_rating?: number | undefined;
    display_capacitance?: string | undefined;
    max_decoupling_trace_length?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_diode";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_led";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    wavelength?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resistor";
    resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_power_source";
    voltage: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_battery";
    capacity: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_inductor";
    inductance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_inductance?: string | undefined;
    max_current_rating?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pin_header";
    pin_count: number;
    gender: "male" | "female";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_pinout";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_resonator";
    load_capacitance: number;
    frequency: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    equivalent_series_resistance?: number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_switch";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_transistor";
    transistor_type: "npn" | "pnp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_test_point";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    footprint_variant?: "through_hole" | "pad" | undefined;
    pad_shape?: "circle" | "rect" | undefined;
    pad_diameter?: string | number | undefined;
    hole_diameter?: string | number | undefined;
    width?: string | number | undefined;
    height?: string | number | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_mosfet";
    channel_type: "n" | "p";
    mosfet_mode: "enhancement" | "depletion";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_op_amp";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_potentiometer";
    max_resistance: number;
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    display_max_resistance?: string | undefined;
} | {
    type: "source_component";
    source_component_id: string;
    name: string;
    ftype: "simple_push_button";
    manufacturer_part_number?: string | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    display_value?: string | undefined;
    display_name?: string | undefined;
    are_pins_interchangeable?: boolean | undefined;
    internally_connected_source_port_ids?: string[][] | undefined;
    source_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_pcb_ground_plane";
    source_pcb_ground_plane_id: string;
    source_group_id: string;
    source_net_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_manually_placed_via";
    source_manually_placed_via_id: string;
    source_group_id: string;
    source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_trace_id?: string | undefined;
} | {
    type: "source_laser_engraving_text";
    source_laser_engraving_text_id: string;
    source_component_id: string;
    text: string;
    name?: string | undefined;
    engraving_depth?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_board";
    source_board_id: string;
    source_group_id: string;
    title?: string | undefined;
} | {
    type: "source_project_metadata";
    name?: string | undefined;
    software_used_string?: string | undefined;
    project_url?: string | undefined;
    source_filesystem_md5_hash?: string | undefined;
    created_at?: string | undefined;
} | {
    message: string;
    type: "source_invalid_component_property_error";
    source_invalid_component_property_error_id: string;
    source_component_id: string;
    property_name: string;
    error_type: "source_invalid_component_property_error";
    is_fatal?: boolean | undefined;
    property_value?: unknown;
    expected_format?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_trace_not_connected_error";
    source_trace_not_connected_error_id: string;
    error_type: "source_trace_not_connected_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    source_group_id?: string | undefined;
    source_trace_id?: string | undefined;
    connected_source_port_ids?: string[] | undefined;
    selectors_not_found?: string[] | undefined;
} | {
    type: "source_pin_missing_trace_warning";
    source_pin_missing_trace_warning_id: string;
    warning_type: "source_pin_missing_trace_warning";
    message: string;
    source_component_id: string;
    source_port_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_unnamed_trace_warning";
    source_unnamed_trace_warning_id: string;
    warning_type: "source_unnamed_trace_warning";
    message: string;
    source_trace_id: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_confusing_net_name_warning";
    source_confusing_net_name_warning_id: string;
    warning_type: "source_confusing_net_name_warning";
    message: string;
    source_net_ids: string[];
    net_name: string;
    subcircuit_id?: string | undefined;
} | {
    type: "source_missing_manufacturer_part_number_warning";
    source_missing_manufacturer_part_number_warning_id: string;
    warning_type: "source_missing_manufacturer_part_number_warning";
    message: string;
    source_component_id: string;
    standard?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_component_availability_warning";
    source_component_availability_warning_id: string;
    warning_type: "source_component_availability_warning";
    message: string;
    source_component_id: string;
    supplier_name: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc";
    supplier_part_numbers: [string, ...string[]];
    subcircuit_id?: string | undefined;
} | {
    type: "source_refdes_convention_warning";
    source_refdes_convention_warning_id: string;
    warning_type: "source_refdes_convention_warning";
    message: string;
    source_component_id: string;
    refdes: string;
    source_component_ftype: string;
    expected_prefixes: string[];
    actual_prefix?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_no_power_pin_defined_warning";
    source_no_power_pin_defined_warning_id: string;
    warning_type: "source_no_power_pin_defined_warning";
    message: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    type: "source_no_ground_pin_defined_warning";
    source_no_ground_pin_defined_warning_id: string;
    warning_type: "source_no_ground_pin_defined_warning";
    message: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    type: "source_component_pins_underspecified_warning";
    source_component_pins_underspecified_warning_id: string;
    warning_type: "source_component_pins_underspecified_warning";
    message: string;
    source_component_id: string;
    source_port_ids: string[];
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "source_pin_must_be_connected_error";
    source_pin_must_be_connected_error_id: string;
    error_type: "source_pin_must_be_connected_error";
    source_component_id: string;
    source_port_id: string;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "unknown_error_finding_part";
    unknown_error_finding_part_id: string;
    error_type: "unknown_error_finding_part";
    is_fatal?: boolean | undefined;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "source_part_not_found_warning";
    source_part_not_found_warning_id: string;
    warning_type: "source_part_not_found_warning";
    message: string;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
    supplier_name?: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc" | undefined;
    manufacturer_part_number?: string | undefined;
    supplier_part_number?: string | undefined;
    part_name?: string | undefined;
} | {
    message: string;
    type: "source_i2c_misconfigured_error";
    source_i2c_misconfigured_error_id: string;
    error_type: "source_i2c_misconfigured_error";
    source_port_ids: string[];
    is_fatal?: boolean | undefined;
} | {
    message: string;
    type: "source_component_misconfigured_error";
    source_component_misconfigured_error_id: string;
    error_type: "source_component_misconfigured_error";
    source_component_ids: string[];
    is_fatal?: boolean | undefined;
    source_port_ids?: string[] | undefined;
} | {
    message: string;
    type: "source_ambiguous_port_reference";
    source_ambiguous_port_reference_id: string;
    error_type: "source_ambiguous_port_reference";
    is_fatal?: boolean | undefined;
    source_port_id?: string | undefined;
    source_component_id?: string | undefined;
} | {
    type: "pcb_component";
    pcb_component_id: string;
    source_component_id: string;
    center: {
        x: number;
        y: number;
    };
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    rotation: number;
    width: number;
    height: number;
    obstructs_within_bounds: boolean;
    footprint_origin?: {
        x: number;
        y: number;
    } | undefined;
    display_offset_x?: string | undefined;
    display_offset_y?: string | undefined;
    do_not_place?: boolean | undefined;
    is_allowed_to_be_off_board?: boolean | undefined;
    subcircuit_id?: string | undefined;
    pcb_group_id?: string | undefined;
    position_mode?: "none" | "packed" | "relative_to_group_anchor" | "relative_to_another_component" | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    anchor_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
    positioned_relative_to_pcb_group_id?: string | undefined;
    positioned_relative_to_pcb_board_id?: string | undefined;
    cable_insertion_center?: {
        x: number;
        y: number;
    } | undefined;
    insertion_direction?: "from_left" | "from_right" | "from_top" | "from_bottom" | "from_above" | "from_below" | undefined;
    pin1_location?: "topside_left" | "topside_right" | "rightside_top" | "rightside_bottom" | "bottomside_right" | "bottomside_left" | "leftside_bottom" | "leftside_top" | undefined;
    supplier_pin1_location_map?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", "topside_left" | "topside_right" | "rightside_top" | "rightside_bottom" | "bottomside_right" | "bottomside_left" | "leftside_bottom" | "leftside_top">> | undefined;
    metadata?: {
        kicad_footprint?: {
            footprintName?: string | undefined;
            version?: string | number | undefined;
            generator?: string | undefined;
            generatorVersion?: string | number | undefined;
            layer?: string | undefined;
            properties?: {
                [x: string]: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Reference?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Value?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Datasheet?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
                Description?: {
                    value: string;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    layer?: string | undefined;
                    uuid?: string | undefined;
                    hide?: boolean | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                    } | undefined;
                } | undefined;
            } | undefined;
            attributes?: {
                through_hole?: boolean | undefined;
                smd?: boolean | undefined;
                exclude_from_pos_files?: boolean | undefined;
                exclude_from_bom?: boolean | undefined;
            } | undefined;
            pads?: {
                name: string;
                type: string;
                shape?: string | undefined;
                at?: {
                    x: number;
                    y: number;
                    rotation?: number | undefined;
                } | undefined;
                size?: {
                    x: number;
                    y: number;
                } | undefined;
                drill?: number | undefined;
                layers?: string[] | undefined;
                removeUnusedLayers?: boolean | undefined;
                uuid?: string | undefined;
            }[] | undefined;
            embeddedFonts?: boolean | undefined;
            model?: {
                path: string;
                offset?: {
                    x: number;
                    y: number;
                    z: number;
                } | undefined;
                scale?: {
                    x: number;
                    y: number;
                    z: number;
                } | undefined;
                rotate?: {
                    x: number;
                    y: number;
                    z: number;
                } | undefined;
            } | undefined;
        } | undefined;
    } | undefined;
} | {
    type: "pcb_debug_object";
    pcb_debug_object_id: string;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    size: {
        width: number;
        height: number;
    };
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_debug_object";
    pcb_debug_object_id: string;
    shape: "line";
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_debug_object";
    pcb_debug_object_id: string;
    shape: "point";
    center: {
        x: number;
        y: number;
    };
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "circle" | "square";
    hole_diameter: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "oval";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "pill";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "rotated_pill";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    ccw_rotation: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "circle";
    hole_diameter: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_hole";
    pcb_hole_id: string;
    hole_shape: "rect";
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
} | {
    message: string;
    type: "pcb_missing_footprint_error";
    pcb_missing_footprint_error_id: string;
    error_type: "pcb_missing_footprint_error";
    source_component_id: string;
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "external_footprint_load_error";
    external_footprint_load_error_id: string;
    pcb_component_id: string;
    source_component_id: string;
    error_type: "external_footprint_load_error";
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    footprinter_string?: string | undefined;
} | {
    message: string;
    type: "circuit_json_footprint_load_error";
    circuit_json_footprint_load_error_id: string;
    pcb_component_id: string;
    source_component_id: string;
    error_type: "circuit_json_footprint_load_error";
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    circuit_json?: any[] | undefined;
} | {
    type: "pcb_manual_edit_conflict_warning";
    pcb_manual_edit_conflict_warning_id: string;
    warning_type: "pcb_manual_edit_conflict_warning";
    message: string;
    pcb_component_id: string;
    source_component_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_connector_not_in_accessible_orientation_warning";
    pcb_connector_not_in_accessible_orientation_warning_id: string;
    warning_type: "pcb_connector_not_in_accessible_orientation_warning";
    message: string;
    pcb_component_id: string;
    facing_direction: "x-" | "x+" | "y+" | "y-";
    recommended_facing_direction: "x-" | "x+" | "y+" | "y-";
    source_component_id?: string | undefined;
    pcb_board_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_component_missing_courtyard_warning";
    pcb_component_missing_courtyard_warning_id: string;
    warning_type: "pcb_component_missing_courtyard_warning";
    message: string;
    pcb_component_id: string;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "supplier_footprint_mismatch_warning";
    supplier_footprint_mismatch_warning_id: string;
    warning_type: "supplier_footprint_mismatch_warning";
    message: string;
    source_component_id: string;
    footprint_copper_intersection_over_union: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    supplier_name?: "jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc" | undefined;
    supplier_part_number?: string | undefined;
    supplier_footprint_url?: string | undefined;
} | {
    type: "pcb_fabricator_extra_charge_warning";
    pcb_fabricator_extra_charge_warning_id: string;
    warning_type: "pcb_fabricator_extra_charge_warning";
    message: string;
    fabricator_preset: string;
    pcb_board_id?: string | undefined;
    pcb_via_ids?: string[] | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "circle";
    outer_diameter: number;
    hole_diameter: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "oval" | "pill";
    outer_width: number;
    outer_height: number;
    hole_width: number;
    hole_height: number;
    x: number;
    y: number;
    ccw_rotation: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "circular_hole_with_rect_pad";
    hole_shape: "circle";
    pad_shape: "rect";
    hole_diameter: number;
    rect_pad_width: number;
    rect_pad_height: number;
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
    rect_ccw_rotation?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "pill_hole_with_rect_pad";
    hole_shape: "pill";
    pad_shape: "rect";
    hole_width: number;
    hole_height: number;
    rect_pad_width: number;
    rect_pad_height: number;
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "rotated_pill_hole_with_rect_pad";
    hole_shape: "rotated_pill";
    pad_shape: "rect";
    hole_width: number;
    hole_height: number;
    hole_ccw_rotation: number;
    rect_pad_width: number;
    rect_pad_height: number;
    rect_ccw_rotation: number;
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
} | {
    type: "pcb_plated_hole";
    shape: "hole_with_polygon_pad";
    hole_shape: "circle" | "oval" | "pill" | "rotated_pill";
    pad_outline: {
        x: number;
        y: number;
    }[];
    hole_offset_x: number;
    hole_offset_y: number;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_plated_hole_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    hole_diameter?: number | undefined;
    hole_width?: number | undefined;
    hole_height?: number | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    soldermask_margin?: number | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_keepout";
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_keepout_id: string;
    layers: string[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    description?: string | undefined;
    excluded_pcb_component_ids?: string[] | undefined;
    warning_only?: boolean | undefined;
    allow_traces?: boolean | undefined;
    allow_placements?: boolean | undefined;
} | {
    type: "pcb_keepout";
    shape: "circle";
    center: {
        x: number;
        y: number;
    };
    radius: number;
    pcb_keepout_id: string;
    layers: string[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    description?: string | undefined;
    excluded_pcb_component_ids?: string[] | undefined;
    warning_only?: boolean | undefined;
    allow_traces?: boolean | undefined;
    allow_placements?: boolean | undefined;
} | {
    type: "pcb_keepout";
    shape: "outline";
    outline: {
        x: number;
        y: number;
    }[];
    stroke_width: number;
    pcb_keepout_id: string;
    layers: string[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    description?: string | undefined;
    excluded_pcb_component_ids?: string[] | undefined;
    warning_only?: boolean | undefined;
    allow_traces?: boolean | undefined;
    allow_placements?: boolean | undefined;
} | {
    type: "pcb_keepout_overlap_warning";
    pcb_keepout_overlap_warning_id: string;
    warning_type: "pcb_keepout_overlap_warning";
    message: string;
    pcb_keepout_id: string;
    pcb_component_ids?: string[] | undefined;
    pcb_trace_ids?: string[] | undefined;
    pcb_smtpad_ids?: string[] | undefined;
    pcb_plated_hole_ids?: string[] | undefined;
    pcb_via_ids?: string[] | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_port";
    pcb_port_id: string;
    source_port_id: string;
    x: number;
    y: number;
    layers: ("top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8")[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_board_pinout?: boolean | undefined;
} | {
    type: "pcb_net";
    pcb_net_id: string;
    source_net_id?: string | undefined;
    highlight_color?: string | undefined;
} | {
    type: "pcb_text";
    pcb_text_id: string;
    text: string;
    center: {
        x: number;
        y: number;
    };
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    width: number;
    height: number;
    lines: number;
    align: "bottom-left";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace";
    pcb_trace_id: string;
    route: ({
        route_type: "wire";
        x: number;
        y: number;
        width: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        start_width?: number | undefined;
        end_width?: number | undefined;
        width_interpolation_mode?: "linear" | "quadratic" | undefined;
        copper_pour_id?: string | undefined;
        is_inside_copper_pour?: boolean | undefined;
        start_pcb_port_id?: string | undefined;
        end_pcb_port_id?: string | undefined;
    } | {
        route_type: "via";
        x: number;
        y: number;
        from_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        to_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        copper_pour_id?: string | undefined;
        is_inside_copper_pour?: boolean | undefined;
        hole_diameter?: number | undefined;
        outer_diameter?: number | undefined;
        tented_on_top?: boolean | undefined;
        tented_on_bottom?: boolean | undefined;
    } | {
        route_type: "through_pad";
        start: {
            x: number;
            y: number;
        };
        end: {
            x: number;
            y: number;
        };
        width: number;
        start_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        end_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        pcb_smtpad_id?: string | undefined;
        pcb_plated_hole_id?: string | undefined;
    })[];
    source_trace_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    subcircuit_id?: string | undefined;
    route_thickness_mode?: "constant" | "interpolated" | undefined;
    route_order_index?: number | undefined;
    should_round_corners?: boolean | undefined;
    trace_length?: number | undefined;
    is_antenna_trace?: boolean | undefined;
    highlight_color?: string | undefined;
} | {
    type: "pcb_trace_warning";
    pcb_trace_warning_id: string;
    warning_type: "pcb_trace_warning";
    message: string;
    pcb_trace_id: string;
    source_trace_id: string;
    pcb_component_ids: string[];
    pcb_port_ids: string[];
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_style_warning";
    pcb_trace_style_warning_id: string;
    warning_type: "pcb_trace_style_warning";
    message: string;
    styling_issue_type: "long_segment_at_odd_angle";
    pcb_trace_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    start_route_index: number;
    end_route_index: number;
    segment_start: {
        x: number;
        y: number;
    };
    segment_end: {
        x: number;
        y: number;
    };
    center: {
        x: number;
        y: number;
    };
    segment_length: number;
    minimum_segment_length: number;
    angle_degrees: number;
    nearest_allowed_angle_degrees: number;
    angle_deviation_degrees: number;
    angle_tolerance_degrees: number;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_copper_pour_isolated_warning";
    pcb_copper_pour_isolated_warning_id: string;
    warning_type: "pcb_copper_pour_isolated_warning";
    message: string;
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    center: {
        x: number;
        y: number;
    };
    source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_too_long_warning";
    pcb_trace_too_long_warning_id: string;
    warning_type: "pcb_trace_too_long_warning";
    message: string;
    pcb_trace_id: string;
    actual_trace_length: number;
    maximum_trace_length: number;
    source_net_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_too_long_error";
    pcb_trace_too_long_error_id: string;
    error_type: "pcb_trace_too_long_error";
    message: string;
    pcb_trace_id: string;
    actual_trace_length: number;
    maximum_trace_length: number;
    source_net_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_length_skew_error";
    pcb_bus_length_skew_error_id: string;
    error_type: "pcb_bus_length_skew_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    actual_length_skew: number;
    maximum_length_skew: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_differential_pair_phase_skew";
    pcb_differential_pair_phase_skew_id: string;
    source_bus_id: string;
    positive_trace: {
        pcb_trace_id: string;
        segments: {
            start: {
                x: number;
                y: number;
            };
            end: {
                x: number;
                y: number;
            };
            layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
            width: number;
            start_length_difference_mm: number;
            end_length_difference_mm: number;
        }[];
    };
    negative_trace: {
        pcb_trace_id: string;
        segments: {
            start: {
                x: number;
                y: number;
            };
            end: {
                x: number;
                y: number;
            };
            layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
            width: number;
            start_length_difference_mm: number;
            end_length_difference_mm: number;
        }[];
    };
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_trace_too_many_vias_warning";
    pcb_trace_too_many_vias_warning_id: string;
    warning_type: "pcb_trace_too_many_vias_warning";
    message: string;
    pcb_trace_id: string;
    actual_via_count: number;
    maximum_via_count: number;
    source_net_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_smtpad";
    shape: "circle";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "rect";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    corner_radius?: number | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    soldermask_margin_left?: number | undefined;
    soldermask_margin_top?: number | undefined;
    soldermask_margin_right?: number | undefined;
    soldermask_margin_bottom?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "rotated_rect";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    rect_border_radius?: number | undefined;
    corner_radius?: number | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    soldermask_margin_left?: number | undefined;
    soldermask_margin_top?: number | undefined;
    soldermask_margin_right?: number | undefined;
    soldermask_margin_bottom?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "rotated_pill";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "pill";
    pcb_smtpad_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_smtpad";
    shape: "polygon";
    pcb_smtpad_id: string;
    points: {
        x: number;
        y: number;
    }[];
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    port_hints?: string[] | undefined;
    pcb_component_id?: string | undefined;
    pcb_port_id?: string | undefined;
    is_covered_with_solder_mask?: boolean | undefined;
    soldermask_margin?: number | undefined;
    solderpaste_margin?: number | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "circle";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "rect";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "pill";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "rotated_rect";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "rotated_pill";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    ccw_rotation: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    type: "pcb_solder_paste";
    shape: "oval";
    pcb_solder_paste_id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    type: "pcb_solder_paste";
    pcb_solder_paste_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    holes?: {
        x: number;
        y: number;
    }[][] | undefined;
    pcb_component_id?: string | undefined;
    pcb_smtpad_id?: string | undefined;
} | {
    shape: "circle";
    x: number;
    y: number;
    radius: number;
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    shape: "rect";
    x: number;
    y: number;
    width: number;
    height: number;
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    x: number;
    y: number;
    width: number;
    height: number;
    shape: "rotated_rect";
    ccw_rotation: number;
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    type: "pcb_soldermask_opening";
    pcb_soldermask_opening_id: string;
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_board";
    pcb_board_id: string;
    center: {
        x: number;
        y: number;
    };
    thickness: number;
    num_layers: number;
    material: "fr4" | "fr1" | "flex";
    pcb_panel_id?: string | undefined;
    carrier_pcb_board_id?: string | undefined;
    is_subcircuit?: boolean | undefined;
    subcircuit_id?: string | undefined;
    is_mounted_to_carrier_board?: boolean | undefined;
    is_via_in_pad_allowed?: boolean | undefined;
    default_via_tented_on_top?: boolean | undefined;
    default_via_tented_on_bottom?: boolean | undefined;
    default_via_plugged?: boolean | undefined;
    default_nominal_trace_width?: number | undefined;
    width?: number | undefined;
    height?: number | undefined;
    display_offset_x?: string | undefined;
    display_offset_y?: string | undefined;
    allow_blind_and_buried_vias?: boolean | undefined;
    outline?: {
        x: number;
        y: number;
    }[] | undefined;
    shape?: "rect" | "polygon" | undefined;
    solder_mask_color?: string | undefined;
    silkscreen_color?: string | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    anchor_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
    position_mode?: "none" | "relative_to_panel_anchor" | undefined;
    min_trace_width?: number | undefined;
    min_board_edge_clearance?: number | undefined;
    min_via_hole_edge_to_via_hole_edge_clearance?: number | undefined;
    min_plated_hole_drill_edge_to_drill_edge_clearance?: number | undefined;
    min_trace_to_pad_edge_clearance?: number | undefined;
    min_trace_to_hole_edge_clearance?: number | undefined;
    min_pad_edge_to_pad_edge_clearance?: number | undefined;
    min_same_net_trace_edge_to_trace_edge_clearance?: number | undefined;
    min_different_net_trace_edge_to_trace_edge_clearance?: number | undefined;
    min_via_edge_to_pad_edge_clearance?: number | undefined;
    min_via_hole_diameter?: number | undefined;
    min_via_pad_diameter?: number | undefined;
} | {
    type: "pcb_stackup";
    pcb_stackup_id: string;
    pcb_board_id: string;
    layers: ({
        layer_type: "soldermask";
        thickness?: number | undefined;
        relative_permittivity?: number | undefined;
    } | {
        layer_type: "copper";
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        thickness: number;
        electrical_conductivity_s_per_m?: number | undefined;
        rms_surface_roughness?: number | undefined;
    } | {
        layer_type: "dielectric";
        thickness: number;
        dielectric_type?: "core" | "prepreg" | undefined;
        material_name?: string | undefined;
        relative_permittivity?: number | undefined;
        loss_tangent?: number | undefined;
        dielectric_properties_frequency_hz?: number | undefined;
    })[];
    subcircuit_id?: string | undefined;
    plated_hole_copper_thickness?: number | undefined;
} | {
    type: "pcb_bend";
    pcb_bend_id: string;
    pcb_board_id: string;
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    bend_angle: number;
    bend_radius: number;
    bend_side: "left" | "right";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
} | {
    type: "pcb_stiffener";
    pcb_stiffener_id: string;
    pcb_board_id: string;
    layer: "top" | "bottom";
    material: "fr4" | "polyimide" | "stainless_steel" | "aluminum";
    thickness: number;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    adhesive_thickness?: number | undefined;
    rotation?: number | undefined;
    outline?: undefined;
} | {
    type: "pcb_stiffener";
    pcb_stiffener_id: string;
    pcb_board_id: string;
    layer: "top" | "bottom";
    material: "fr4" | "polyimide" | "stainless_steel" | "aluminum";
    thickness: number;
    shape: "polygon";
    outline: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    adhesive_thickness?: number | undefined;
    center?: undefined;
    rotation?: undefined;
    width?: undefined;
    height?: undefined;
} | {
    type: "pcb_panel";
    pcb_panel_id: string;
    width: number;
    height: number;
    center: {
        x: number;
        y: number;
    };
    thickness: number;
    covered_with_solder_mask: boolean;
} | {
    type: "pcb_group";
    pcb_group_id: string;
    source_group_id: string;
    center: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    pcb_component_ids: string[];
    is_subcircuit?: boolean | undefined;
    subcircuit_id?: string | undefined;
    width?: number | undefined;
    height?: number | undefined;
    display_offset_x?: string | undefined;
    display_offset_y?: string | undefined;
    outline?: {
        x: number;
        y: number;
    }[] | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    position_mode?: "none" | "packed" | "relative_to_group_anchor" | undefined;
    positioned_relative_to_pcb_group_id?: string | undefined;
    positioned_relative_to_pcb_board_id?: string | undefined;
    child_layout_mode?: "none" | "packed" | undefined;
    name?: string | undefined;
    description?: string | undefined;
    layout_mode?: string | undefined;
    autorouter_configuration?: {
        trace_clearance: number;
    } | undefined;
    autorouter_used_string?: string | undefined;
} | {
    type: "pcb_trace_hint";
    pcb_trace_hint_id: string;
    pcb_port_id: string;
    pcb_component_id: string;
    route: {
        x: number;
        y: number;
        via?: boolean | undefined;
        to_layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
        trace_width?: number | undefined;
    }[];
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_silkscreen_line";
    pcb_silkscreen_line_id: string;
    pcb_component_id: string;
    stroke_width: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_silkscreen_path";
    pcb_silkscreen_path_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    route: {
        x: number;
        y: number;
    }[];
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_silkscreen_text";
    pcb_silkscreen_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    text: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_component_id?: string | undefined;
    is_knockout?: boolean | undefined;
    knockout_padding?: {
        left: number;
        top: number;
        bottom: number;
        right: number;
    } | undefined;
    ccw_rotation?: number | undefined;
    is_mirrored?: boolean | undefined;
} | {
    type: "pcb_silkscreen_pill";
    pcb_silkscreen_pill_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_copper_text";
    pcb_copper_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    pcb_component_id: string;
    text: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_knockout?: boolean | undefined;
    knockout_padding?: {
        left: number;
        top: number;
        bottom: number;
        right: number;
    } | undefined;
    ccw_rotation?: number | undefined;
    is_mirrored?: boolean | undefined;
} | {
    type: "pcb_silkscreen_rect";
    pcb_silkscreen_rect_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
    is_stroke_dashed?: boolean | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_silkscreen_circle";
    pcb_silkscreen_circle_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    is_filled?: boolean | undefined;
} | {
    type: "pcb_silkscreen_oval";
    pcb_silkscreen_oval_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    radius_x: number;
    radius_y: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    ccw_rotation?: number | undefined;
} | {
    type: "pcb_silkscreen_graphic";
    pcb_silkscreen_graphic_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    shape: "brep";
    brep_shape: {
        outer_ring: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        };
        inner_rings: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        }[];
    };
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    image_asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "length_skew";
    actual_length_skew: number;
    maximum_length_skew: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "min_length";
    actual_trace_length: number;
    minimum_trace_length: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "max_length";
    actual_trace_length: number;
    maximum_trace_length: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "target_length";
    actual_trace_length: number;
    target_trace_length: number;
    length_tolerance: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "pcb_trace_spacing";
    other_pcb_trace_id: string;
    actual_centerline_spacing: number;
    minimum_centerline_spacing: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    other_source_trace_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "pcb_spacing_to_other_signals";
    other_pcb_trace_id: string;
    actual_centerline_spacing: number;
    minimum_centerline_spacing: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    other_source_trace_id?: string | undefined;
} | {
    message: string;
    type: "pcb_bus_routing_constraint_error";
    pcb_bus_routing_constraint_error_id: string;
    error_type: "pcb_bus_routing_constraint_error";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    routing_rule: "impedance_target";
    target_impedance: number;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    minimum_impedance?: number | undefined;
    maximum_impedance?: number | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "route_geometry";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "reference_geometry";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "spacing_geometry";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "target_length";
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_bus_routing_constraint_warning";
    pcb_bus_routing_constraint_warning_id: string;
    warning_type: "pcb_bus_routing_constraint_warning";
    source_bus_id: string;
    source_trace_ids: string[];
    pcb_trace_ids: string[];
    message: string;
    routing_rule: "physical_impedance";
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_trace_error";
    pcb_trace_error_id: string;
    error_type: "pcb_trace_error";
    pcb_trace_id: string;
    source_trace_id: string;
    pcb_component_ids: string[];
    pcb_port_ids: string[];
    is_fatal?: boolean | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_trace_missing_error";
    pcb_trace_missing_error_id: string;
    error_type: "pcb_trace_missing_error";
    source_trace_id: string;
    pcb_component_ids: string[];
    pcb_port_ids: string[];
    is_fatal?: boolean | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_placement_error";
    pcb_placement_error_id: string;
    error_type: "pcb_placement_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_packing_error";
    pcb_packing_error_id: string;
    error_type: "pcb_packing_error";
    is_fatal?: boolean | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_panelization_placement_error";
    pcb_panelization_placement_error_id: string;
    error_type: "pcb_panelization_placement_error";
    is_fatal?: boolean | undefined;
    pcb_panel_id?: string | undefined;
    pcb_board_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_port_not_matched_error";
    pcb_error_id: string;
    error_type: "pcb_port_not_matched_error";
    pcb_component_ids: string[];
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_port_not_connected_error";
    pcb_port_not_connected_error_id: string;
    error_type: "pcb_port_not_connected_error";
    pcb_port_ids: string[];
    pcb_component_ids: string[];
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_via_clearance_error";
    pcb_error_id: string;
    error_type: "pcb_via_clearance_error";
    pcb_via_ids: string[];
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    pcb_center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_via_trace_clearance_error";
    pcb_via_trace_clearance_error_id: string;
    error_type: "pcb_via_trace_clearance_error";
    pcb_via_id: string;
    pcb_trace_id: string;
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_pad_pad_clearance_error";
    pcb_pad_pad_clearance_error_id: string;
    error_type: "pcb_pad_pad_clearance_error";
    pcb_pad_ids: string[];
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_pad_trace_clearance_error";
    pcb_pad_trace_clearance_error_id: string;
    error_type: "pcb_pad_trace_clearance_error";
    pcb_pad_id: string;
    pcb_trace_id: string;
    is_fatal?: boolean | undefined;
    minimum_clearance?: number | undefined;
    actual_clearance?: number | undefined;
    center?: {
        x?: number | undefined;
        y?: number | undefined;
    } | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_fabrication_note_path";
    pcb_fabrication_note_path_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    route: {
        x: number;
        y: number;
    }[];
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
} | {
    type: "pcb_fabrication_note_text";
    pcb_fabrication_note_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    text: string;
    layer: "top" | "bottom";
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left";
    subcircuit_id?: string | undefined;
    pcb_group_id?: string | undefined;
    pcb_component_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    ccw_rotation?: number | undefined;
    color?: string | undefined;
} | {
    type: "pcb_fabrication_note_rect";
    pcb_fabrication_note_rect_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    corner_radius?: number | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
    is_stroke_dashed?: boolean | undefined;
    color?: string | undefined;
} | {
    type: "pcb_fabrication_note_dimension";
    pcb_fabrication_note_dimension_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    from: {
        x: number;
        y: number;
    };
    to: {
        x: number;
        y: number;
    };
    font: "tscircuit2024";
    font_size: number;
    arrow_size: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    text?: string | undefined;
    text_ccw_rotation?: number | undefined;
    offset?: number | undefined;
    offset_distance?: number | undefined;
    offset_direction?: {
        x: number;
        y: number;
    } | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_text";
    pcb_note_text_id: string;
    font: "tscircuit2024";
    font_size: number;
    anchor_position: {
        x: number;
        y: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left";
    layer: "top" | "bottom";
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    is_mirrored_from_top_view?: boolean | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_rect";
    pcb_note_rect_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    corner_radius?: number | undefined;
    is_filled?: boolean | undefined;
    has_stroke?: boolean | undefined;
    is_stroke_dashed?: boolean | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_path";
    pcb_note_path_id: string;
    route: {
        x: number;
        y: number;
    }[];
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    color?: string | undefined;
} | {
    type: "pcb_note_line";
    pcb_note_line_id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    layer: "top" | "bottom";
    stroke_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    color?: string | undefined;
    is_dashed?: boolean | undefined;
} | {
    type: "pcb_note_dimension";
    pcb_note_dimension_id: string;
    from: {
        x: number;
        y: number;
    };
    to: {
        x: number;
        y: number;
    };
    font: "tscircuit2024";
    font_size: number;
    layer: "top" | "bottom";
    arrow_size: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    name?: string | undefined;
    text?: string | undefined;
    text_ccw_rotation?: number | undefined;
    offset_distance?: number | undefined;
    offset_direction?: {
        x: number;
        y: number;
    } | undefined;
    color?: string | undefined;
} | {
    message: string;
    type: "pcb_autorouting_error";
    pcb_error_id: string;
    error_type: "pcb_autorouting_error";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_preflight_routing_error";
    pcb_preflight_routing_error_id: string;
    error_type: "pcb_preflight_routing_error";
    error_code: string;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    pcb_group_id?: string | undefined;
    routing_phase_index?: number | undefined;
    phase_name?: string | undefined;
    source_trace_ids?: string[] | undefined;
    pcb_component_ids?: string[] | undefined;
    pcb_port_ids?: string[] | undefined;
    related_error_ids?: string[] | undefined;
    measurements?: Record<string, number> | undefined;
} | {
    message: string;
    type: "pcb_footprint_overlap_error";
    pcb_error_id: string;
    error_type: "pcb_footprint_overlap_error";
    is_fatal?: boolean | undefined;
    pcb_smtpad_ids?: string[] | undefined;
    pcb_plated_hole_ids?: string[] | undefined;
    pcb_hole_ids?: string[] | undefined;
    pcb_keepout_ids?: string[] | undefined;
} | {
    message: string;
    type: "pcb_courtyard_overlap_error";
    pcb_error_id: string;
    error_type: "pcb_courtyard_overlap_error";
    pcb_component_ids: [string, string];
    is_fatal?: boolean | undefined;
} | {
    type: "pcb_breakout_point";
    pcb_breakout_point_id: string;
    pcb_group_id: string;
    x: number;
    y: number;
    subcircuit_id?: string | undefined;
    source_trace_id?: string | undefined;
    source_port_id?: string | undefined;
    source_net_id?: string | undefined;
    layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    rotation?: number | undefined;
    corner_radius?: number | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "circle";
    center: {
        x: number;
        y: number;
    };
    radius: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
} | {
    type: "pcb_cutout";
    pcb_cutout_id: string;
    shape: "path";
    route: {
        x: number;
        y: number;
    }[];
    slot_width: number;
    pcb_component_id?: string | undefined;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    pcb_board_id?: string | undefined;
    pcb_panel_id?: string | undefined;
    slot_length?: number | undefined;
    space_between_slots?: number | undefined;
    slot_corner_radius?: number | undefined;
} | {
    type: "pcb_ground_plane";
    pcb_ground_plane_id: string;
    source_pcb_ground_plane_id: string;
    source_net_id: string;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_ground_plane_region";
    pcb_ground_plane_region_id: string;
    pcb_ground_plane_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    points: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_thermal_spoke";
    pcb_thermal_spoke_id: string;
    pcb_ground_plane_id: string;
    shape: string;
    spoke_count: number;
    spoke_thickness: number;
    spoke_inner_diameter: number;
    spoke_outer_diameter: number;
    pcb_plated_hole_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_copper_pour";
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    covered_with_solder_mask: boolean;
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_net_id?: string | undefined;
    rotation?: number | undefined;
} | {
    type: "pcb_copper_pour";
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    covered_with_solder_mask: boolean;
    shape: "brep";
    brep_shape: {
        outer_ring: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        };
        inner_rings: {
            vertices: {
                x: number;
                y: number;
                bulge?: number | undefined;
            }[];
        }[];
    };
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_net_id?: string | undefined;
} | {
    type: "pcb_copper_pour";
    pcb_copper_pour_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    covered_with_solder_mask: boolean;
    shape: "polygon";
    points: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    source_net_id?: string | undefined;
} | {
    message: string;
    type: "pcb_component_outside_board_error";
    pcb_component_outside_board_error_id: string;
    error_type: "pcb_component_outside_board_error";
    pcb_component_id: string;
    pcb_board_id: string;
    component_center: {
        x: number;
        y: number;
    };
    component_bounds: {
        min_x: number;
        max_x: number;
        min_y: number;
        max_y: number;
    };
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
    source_component_id?: string | undefined;
} | {
    message: string;
    type: "pcb_component_not_on_board_edge_error";
    pcb_component_not_on_board_edge_error_id: string;
    error_type: "pcb_component_not_on_board_edge_error";
    pcb_component_id: string;
    pcb_board_id: string;
    component_center: {
        x: number;
        y: number;
    };
    pad_to_nearest_board_edge_distance: number;
    is_fatal?: boolean | undefined;
    source_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "pcb_component_invalid_layer_error";
    pcb_component_invalid_layer_error_id: string;
    error_type: "pcb_component_invalid_layer_error";
    source_component_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    is_fatal?: boolean | undefined;
    pcb_component_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_courtyard_rect";
    pcb_courtyard_rect_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    ccw_rotation?: number | undefined;
    color?: string | undefined;
} | {
    type: "pcb_courtyard_outline";
    pcb_courtyard_outline_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    outline: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "pcb_courtyard_polygon";
    pcb_courtyard_polygon_id: string;
    pcb_component_id: string;
    layer: "top" | "bottom";
    points: {
        x: number;
        y: number;
    }[];
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "pcb_courtyard_circle";
    pcb_courtyard_circle_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "pcb_courtyard_pill";
    pcb_courtyard_pill_id: string;
    pcb_component_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    radius: number;
    layer: "top" | "bottom";
    pcb_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "schematic_box";
    width: number;
    height: number;
    is_dashed: boolean;
    x: number;
    y: number;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_text";
    schematic_text_id: string;
    text: string;
    font_size: number;
    position: {
        x: number;
        y: number;
    };
    rotation: number;
    anchor: "top" | "bottom" | "center" | "left" | "right" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    color: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    source_trace_id?: string | undefined;
    text_parts?: {
        text: string;
        is_overlined?: boolean | undefined;
    }[] | undefined;
    display_superscript?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_line";
    schematic_line_id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    dash_length?: number | undefined;
    dash_gap?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_rect";
    schematic_rect_id: string;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    rotation: number;
    color: string;
    is_filled: boolean;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    layer?: "background" | "foreground" | undefined;
    fill_color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_circle";
    schematic_circle_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    color: string;
    is_filled: boolean;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    fill_color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_arc";
    schematic_arc_id: string;
    center: {
        x: number;
        y: number;
    };
    radius: number;
    start_angle_degrees: number;
    end_angle_degrees: number;
    direction: "clockwise" | "counterclockwise";
    color: string;
    is_dashed: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    stroke_width?: number | null | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_component";
    size: {
        width: number;
        height: number;
    };
    center: {
        x: number;
        y: number;
    };
    schematic_component_id: string;
    is_box_with_pins: boolean;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    source_component_id?: string | undefined;
    do_not_place?: boolean | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    metadata?: {
        [x: string]: unknown;
        kicad_symbol?: {
            symbolName?: string | undefined;
            extends?: string | undefined;
            pinNumbers?: {
                hide?: boolean | undefined;
            } | undefined;
            pinNames?: {
                offset?: number | undefined;
                hide?: boolean | undefined;
            } | undefined;
            excludeFromSim?: boolean | undefined;
            inBom?: boolean | undefined;
            onBoard?: boolean | undefined;
            properties?: {
                [x: string]: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Reference?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Value?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Footprint?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Datasheet?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Description?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_keywords?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_fp_filters?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
            } | undefined;
            embeddedFonts?: boolean | undefined;
        } | undefined;
    } | undefined;
    pin_spacing?: number | undefined;
    pin_styles?: Record<string, {
        left_margin?: number | undefined;
        right_margin?: number | undefined;
        top_margin?: number | undefined;
        bottom_margin?: number | undefined;
    }> | undefined;
    box_width?: number | undefined;
    symbol_name?: string | undefined;
    port_arrangement?: {
        left_size: number;
        right_size: number;
        top_size?: number | undefined;
        bottom_size?: number | undefined;
    } | {
        left_side?: {
            pins: number[];
            direction?: "top-to-bottom" | "bottom-to-top" | undefined;
        } | undefined;
        right_side?: {
            pins: number[];
            direction?: "top-to-bottom" | "bottom-to-top" | undefined;
        } | undefined;
        top_side?: {
            pins: number[];
            direction?: "left-to-right" | "right-to-left" | undefined;
        } | undefined;
        bottom_side?: {
            pins: number[];
            direction?: "left-to-right" | "right-to-left" | undefined;
        } | undefined;
    } | undefined;
    port_labels?: Record<string, string> | undefined;
    symbol_display_value?: string | undefined;
    subcircuit_id?: string | undefined;
    schematic_group_id?: string | undefined;
    is_schematic_group?: boolean | undefined;
    source_group_id?: string | undefined;
} | {
    type: "schematic_symbol";
    schematic_symbol_id: string;
    name?: string | undefined;
    metadata?: {
        [x: string]: unknown;
        kicad_symbol?: {
            symbolName?: string | undefined;
            extends?: string | undefined;
            pinNumbers?: {
                hide?: boolean | undefined;
            } | undefined;
            pinNames?: {
                offset?: number | undefined;
                hide?: boolean | undefined;
            } | undefined;
            excludeFromSim?: boolean | undefined;
            inBom?: boolean | undefined;
            onBoard?: boolean | undefined;
            properties?: {
                [x: string]: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Reference?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Value?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Footprint?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Datasheet?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                Description?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_keywords?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
                ki_fp_filters?: {
                    value: string;
                    id?: string | number | undefined;
                    at?: {
                        x: number;
                        y: number;
                        rotation?: number | undefined;
                    } | undefined;
                    effects?: {
                        font?: {
                            size?: {
                                x: number;
                                y: number;
                            } | undefined;
                            thickness?: number | undefined;
                        } | undefined;
                        justify?: string | string[] | undefined;
                        hide?: boolean | undefined;
                    } | undefined;
                } | undefined;
            } | undefined;
            embeddedFonts?: boolean | undefined;
        } | undefined;
    } | undefined;
} | {
    type: "schematic_port";
    schematic_port_id: string;
    source_port_id: string;
    center: {
        x: number;
        y: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_group_id?: string | undefined;
    boundary_position?: {
        x: number;
        y: number;
    } | undefined;
    facing_direction?: "left" | "right" | "up" | "down" | undefined;
    distance_from_component_edge?: number | undefined;
    side_of_component?: "top" | "bottom" | "left" | "right" | undefined;
    true_ccw_index?: number | undefined;
    pin_number?: number | undefined;
    display_pin_number?: string | undefined;
    display_pin_label?: string | undefined;
    display_pin_label_text_parts?: {
        text: string;
        is_overlined?: boolean | undefined;
    }[] | undefined;
    display_pin_label_font_size?: number | undefined;
    subcircuit_id?: string | undefined;
    is_connected?: boolean | undefined;
    is_internal_circuit_port?: boolean | undefined;
    is_overlapping_internal_circuit_port?: boolean | undefined;
    has_input_arrow?: boolean | undefined;
    has_output_arrow?: boolean | undefined;
    is_drawn_with_inversion_circle?: boolean | undefined;
} | {
    type: "schematic_trace";
    schematic_trace_id: string;
    junctions: {
        x: number;
        y: number;
    }[];
    edges: {
        from: {
            x: number;
            y: number;
        };
        to: {
            x: number;
            y: number;
        };
        is_crossing?: boolean | undefined;
        from_schematic_port_id?: string | undefined;
        to_schematic_port_id?: string | undefined;
    }[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    source_trace_id?: string | undefined;
    subcircuit_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
} | {
    type: "schematic_path";
    schematic_path_id: string;
    is_dashed: boolean;
    points: {
        x: number;
        y: number;
    }[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_component_id?: string | undefined;
    schematic_symbol_id?: string | undefined;
    fill_color?: string | undefined;
    is_filled?: boolean | undefined;
    stroke_width?: number | null | undefined;
    stroke_color?: string | undefined;
    dash_length?: number | undefined;
    dash_gap?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "schematic_error";
    schematic_error_id: string;
    error_type: "schematic_port_not_found";
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "schematic_layout_error";
    schematic_layout_error_id: string;
    error_type: "schematic_layout_error";
    source_group_id: string;
    schematic_group_id: string;
    is_fatal?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_net_label";
    schematic_net_label_id: string;
    source_net_id: string;
    center: {
        x: number;
        y: number;
    };
    anchor_side: "top" | "bottom" | "left" | "right";
    text: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    schematic_trace_id?: string | undefined;
    source_trace_id?: string | undefined;
    anchor_position?: {
        x: number;
        y: number;
    } | undefined;
    font_size?: number | undefined;
    display_superscript?: string | undefined;
    symbol_name?: string | undefined;
    is_movable?: boolean | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_debug_object";
    shape: "rect";
    center: {
        x: number;
        y: number;
    };
    size: {
        width: number;
        height: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_debug_object";
    shape: "line";
    start: {
        x: number;
        y: number;
    };
    end: {
        x: number;
        y: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_debug_object";
    shape: "point";
    center: {
        x: number;
        y: number;
    };
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    label?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_voltage_probe";
    schematic_voltage_probe_id: string;
    position: {
        x: number;
        y: number;
    };
    schematic_trace_id: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    source_component_id?: string | undefined;
    name?: string | undefined;
    voltage?: number | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
    label_alignment?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
} | {
    type: "schematic_manual_edit_conflict_warning";
    schematic_manual_edit_conflict_warning_id: string;
    warning_type: "schematic_manual_edit_conflict_warning";
    message: string;
    schematic_component_id: string;
    source_component_id: string;
    schematic_group_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_component_overlap_warning";
    schematic_component_overlap_warning_id: string;
    warning_type: "schematic_component_overlap_warning";
    message: string;
    schematic_component_ids: [string, string];
    schematic_sheet_id?: string | undefined;
} | {
    type: "schematic_component_styling_warning";
    schematic_component_styling_warning_id: string;
    warning_type: "schematic_component_styling_warning";
    message: string;
    schematic_component_id: string;
    styling_issue_type: string;
    schematic_port_ids?: string[] | undefined;
    source_component_id?: string | undefined;
    schematic_sheet_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_sheet_styling_warning";
    schematic_sheet_styling_warning_id: string;
    warning_type: "schematic_sheet_styling_warning";
    message: string;
    schematic_sheet_id: string;
    styling_issue_type: "non_default_sheet_size";
    subcircuit_id?: string | undefined;
} | {
    type: "schematic_missing_sheet_warning";
    schematic_missing_sheet_warning_id: string;
    warning_type: "schematic_missing_sheet_warning";
    message: string;
} | {
    type: "schematic_element_outside_sheet_warning";
    schematic_element_outside_sheet_warning_id: string;
    warning_type: "schematic_element_outside_sheet_warning";
    message: string;
    schematic_sheet_id: string;
    schematic_element_type: "schematic_component" | "schematic_trace" | "schematic_net_label";
    schematic_element_id: string;
} | {
    type: "schematic_graphic";
    schematic_graphic_id: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
    svg_content?: string | undefined;
    width?: number | undefined;
    height?: number | undefined;
} | {
    type: "schematic_group";
    schematic_group_id: string;
    source_group_id: string;
    width: number;
    height: number;
    center: {
        x: number;
        y: number;
    };
    schematic_component_ids: string[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    is_subcircuit?: boolean | undefined;
    subcircuit_id?: string | undefined;
    show_as_schematic_box?: boolean | undefined;
    show_boundary?: boolean | undefined;
    name?: string | undefined;
    description?: string | undefined;
} | {
    type: "schematic_sheet";
    schematic_sheet_id: string;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    name?: string | undefined;
    sheet_index?: number | undefined;
    sheet_size?: "ansi_b" | "a4" | undefined;
    center?: {
        x: number;
        y: number;
    } | undefined;
    sheet_width?: number | undefined;
    sheet_height?: number | undefined;
    subcircuit_id?: string | undefined;
    outline_color?: string | undefined;
} | {
    type: "schematic_table";
    schematic_table_id: string;
    anchor_position: {
        x: number;
        y: number;
    };
    column_widths: number[];
    row_heights: number[];
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    cell_padding?: number | undefined;
    border_width?: number | undefined;
    subcircuit_id?: string | undefined;
    schematic_component_id?: string | undefined;
    anchor?: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center" | undefined;
} | {
    type: "schematic_table_cell";
    schematic_table_cell_id: string;
    schematic_table_id: string;
    start_row_index: number;
    end_row_index: number;
    start_column_index: number;
    end_column_index: number;
    center: {
        x: number;
        y: number;
    };
    width: number;
    height: number;
    schematic_length_unit?: "in" | "9.236363636363636mm" | "mm" | undefined;
    schematic_sheet_id?: string | undefined;
    text?: string | undefined;
    horizontal_align?: "center" | "left" | "right" | undefined;
    vertical_align?: "top" | "bottom" | "middle" | undefined;
    font_size?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "cad_component";
    cad_component_id: string;
    source_component_id: string;
    position: {
        x: number;
        y: number;
        z: number;
    };
    model_object_fit: "contain_within_bounds" | "fill_bounds";
    anchor_alignment: "center" | "center_of_component_on_board_surface";
    pcb_component_id?: string | undefined;
    rotation?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    is_on_folded_board?: boolean | undefined;
    size?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    layer?: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8" | undefined;
    subcircuit_id?: string | undefined;
    footprinter_string?: string | undefined;
    model_obj_url?: string | undefined;
    model_stl_url?: string | undefined;
    model_3mf_url?: string | undefined;
    model_gltf_url?: string | undefined;
    model_glb_url?: string | undefined;
    model_step_url?: string | undefined;
    model_wrl_url?: string | undefined;
    model_asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
    model_unit_to_mm_scale_factor?: number | undefined;
    model_board_normal_direction?: "x-" | "x+" | "y+" | "y-" | "z+" | "z-" | undefined;
    model_origin_position?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    model_origin_alignment?: "center" | "unknown" | "center_of_component_on_board_surface" | "bottom_center_of_component" | undefined;
    model_jscad?: any;
    color?: string | undefined;
    show_as_translucent_model?: boolean | undefined;
    show_as_bounding_box?: boolean | undefined;
    show_hidden_edges?: boolean | undefined;
} | {
    type: "cad_assembly_bom_item";
    cad_assembly_bom_item_id: string;
    name: string;
    quantity: number;
    parent_cad_assembly_bom_item_id?: string | undefined;
    source_component_id?: string | undefined;
    cad_component_ids?: string[] | undefined;
    supplier_part_numbers?: Partial<Record<"jlcpcb" | "macrofab" | "pcbway" | "digikey" | "mouser" | "lcsc", string[]>> | undefined;
    purchase_urls?: string[] | undefined;
} | {
    type: "cad_explosion_stage";
    cad_explosion_stage_id: string;
    name: string;
    order: number;
    cad_component_ids: string[];
    cad_reference_surface_ids?: string[] | undefined;
} | {
    type: "cad_explosion_move";
    cad_explosion_move_id: string;
    cad_explosion_stage_id: string;
    order: number;
    targets: ({
        type: "cad_reference_surface";
        cad_reference_surface_id: string;
    } | {
        type: "cad_component";
        cad_component_id: string;
    } | {
        type: "cad_explosion_stage";
        cad_explosion_stage_id: string;
    })[];
    translation: {
        x: number;
        y: number;
        z: number;
    };
} | {
    type: "cad_cable";
    cad_cable_id: string;
    name: string;
    from_source_component_id: string;
    to_source_component_id: string;
    cableprinter_string: string;
    path: {
        x: number;
        y: number;
        z: number;
    }[];
    from_connector_pin1_position?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    to_connector_pin1_position?: {
        x: number;
        y: number;
        z: number;
    } | undefined;
    nominal_length?: number | undefined;
    length_tolerance?: number | undefined;
    from_connector_name?: string | undefined;
    to_connector_name?: string | undefined;
} | {
    type: "cad_cable_wire";
    cad_cable_wire_id: string;
    cad_cable_id: string;
    from_pin_number: number;
    to_pin_number: number;
    color?: string | undefined;
    wire_awg?: number | undefined;
    name?: string | undefined;
} | {
    type: "cad_reference_surface";
    cad_reference_surface_id: string;
    source_component_id: string;
    name: string;
    shape: "rect";
    center: {
        x: number;
        y: number;
        z: number;
    };
    normal: {
        x: number;
        y: number;
        z: number;
    };
    x_axis: {
        x: number;
        y: number;
        z: number;
    };
    width?: number | undefined;
    height?: number | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "cad_sticker";
    cad_sticker_id: string;
    source_component_id: string;
    center: {
        x: number;
        y: number;
        z: number;
    };
    normal_direction: {
        x: number;
        y: number;
        z: number;
    };
    x_axis_direction: {
        x: number;
        y: number;
        z: number;
    };
    width: number;
    height: number;
    applied_to_source_component_id?: string | undefined;
    corner_radius?: number | undefined;
    thickness?: number | undefined;
    image_asset?: {
        project_relative_path: string;
        url: string;
        mimetype: string;
    } | undefined;
    background_color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    message: string;
    type: "cad_collision_error";
    cad_collision_error_id: string;
    error_type: "cad_collision_error";
    cad_component_ids: string[];
    source_component_ids: string[];
    intersection_area_mm2: number;
    threshold_area_mm2: number;
    is_fatal?: boolean | undefined;
    pcb_component_ids?: string[] | undefined;
} | {
    message: string;
    type: "cad_explosion_collision_error";
    cad_explosion_collision_error_id: string;
    error_type: "cad_explosion_collision_error";
    cad_explosion_stage_id: string;
    cad_explosion_move_id: string;
    moving_cad_component_id: string;
    obstacle: {
        type: "cad_component";
        cad_component_id: string;
    } | {
        type: "pcb_board";
        pcb_board_id: string;
    };
    source_component_ids: string[];
    swept_intersection_volume_mm3: number;
    is_fatal?: boolean | undefined;
} | {
    message: string;
    type: "cad_explosion_collision_check_warning";
    cad_explosion_collision_check_warning_id: string;
    error_type: "cad_explosion_collision_check_warning";
    cad_explosion_stage_ids: string[];
    cad_component_ids: string[];
    pcb_board_ids: string[];
    reason: "unsupported_geometry" | "invalid_geometry" | "collision_check_failed";
    is_fatal?: boolean | undefined;
} | {
    type: "cad_laser_engraving_text";
    cad_laser_engraving_text_id: string;
    source_laser_engraving_text_id: string;
    source_component_id: string;
    text: string;
    font: "tscircuit2024";
    font_size: number;
    anchor_position: {
        x: number;
        y: number;
        z: number;
    };
    anchor_alignment: "center" | "top_left" | "top_right" | "bottom_right" | "bottom_left" | "top_center" | "center_left" | "center_right" | "bottom_center";
    normal_direction: {
        x: number;
        y: number;
        z: number;
    };
    x_axis_direction: {
        x: number;
        y: number;
        z: number;
    };
    cad_component_id?: string | undefined;
    cad_reference_surface_id?: string | undefined;
    color?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "simulation_voltage_source";
    simulation_voltage_source_id: string;
    is_dc_source: true;
    voltage: number;
    positive_source_port_id?: string | undefined;
    negative_source_port_id?: string | undefined;
    positive_source_net_id?: string | undefined;
    negative_source_net_id?: string | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_voltage_source";
    simulation_voltage_source_id: string;
    is_dc_source: false;
    terminal1_source_port_id?: string | undefined;
    terminal2_source_port_id?: string | undefined;
    terminal1_source_net_id?: string | undefined;
    terminal2_source_net_id?: string | undefined;
    voltage?: number | undefined;
    frequency?: number | undefined;
    peak_to_peak_voltage?: number | undefined;
    wave_shape?: "square" | "triangle" | "sawtooth" | "sinewave" | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
    pulse_delay?: number | undefined;
    rise_time?: number | undefined;
    fall_time?: number | undefined;
    pulse_width?: number | undefined;
    period?: number | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_current_source";
    simulation_current_source_id: string;
    is_dc_source: true;
    current: number;
    positive_source_port_id?: string | undefined;
    negative_source_port_id?: string | undefined;
    positive_source_net_id?: string | undefined;
    negative_source_net_id?: string | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_current_source";
    simulation_current_source_id: string;
    is_dc_source: false;
    terminal1_source_port_id?: string | undefined;
    terminal2_source_port_id?: string | undefined;
    terminal1_source_net_id?: string | undefined;
    terminal2_source_net_id?: string | undefined;
    current?: number | undefined;
    frequency?: number | undefined;
    peak_to_peak_current?: number | undefined;
    wave_shape?: "square" | "triangle" | "sawtooth" | "sinewave" | undefined;
    phase?: number | undefined;
    duty_cycle?: number | undefined;
    ac_magnitude?: number | undefined;
    ac_phase?: number | undefined;
} | {
    type: "simulation_experiment";
    simulation_experiment_id: string;
    name: string;
    experiment_type: "spice_dc_sweep" | "spice_dc_operating_point" | "spice_transient_analysis" | "spice_ac_analysis" | "pcb_return_current";
    subcircuit_id?: string | undefined;
    spice_engine?: string | undefined;
    time_per_step?: number | undefined;
    start_time_ms?: number | undefined;
    end_time_ms?: number | undefined;
    spice_options?: {
        method?: "trap" | "gear" | undefined;
        reltol?: string | number | undefined;
        abstol?: string | number | undefined;
        vntol?: string | number | undefined;
    } | undefined;
    dc_sweep_voltage_source_id?: string | undefined;
    dc_sweep_current_source_id?: string | undefined;
    dc_sweep_start?: number | undefined;
    dc_sweep_stop?: number | undefined;
    dc_sweep_step?: number | undefined;
    dc_sweep_unit?: circuit_json.SimulationDcSweepUnit | undefined;
    ac_sweep_type?: "linear" | "decade" | "octave" | undefined;
    ac_samples_per_interval?: number | undefined;
    ac_sample_count?: number | undefined;
    ac_start_frequency_hz?: number | undefined;
    ac_stop_frequency_hz?: number | undefined;
} | {
    type: "simulation_ibis_model";
    simulation_ibis_model_id: string;
    source_component_id: string;
    ibis_model_asset: {
        mimetype: string;
        project_relative_path: string;
        url: string;
    };
    ibis_component_name: string;
    ibis_pin_name_to_source_port_id: Record<string, string>;
    ibis_pin_name_to_model_name?: Record<string, string> | undefined;
    ibis_pin_name_to_reference_source_port_ids?: Record<string, {
        pullup_reference_source_port_id?: string | undefined;
        pulldown_reference_source_port_id?: string | undefined;
        power_clamp_reference_source_port_id?: string | undefined;
        ground_clamp_reference_source_port_id?: string | undefined;
        external_reference_source_port_id?: string | undefined;
    }> | undefined;
} | {
    type: "simulation_eye_diagram";
    simulation_eye_diagram_id: string;
    name: string;
    simulation_pcb_transient_channel_simulation_id: string;
    simulation_pcb_driver_receiver_channel_ids?: string[] | undefined;
    start_time_ms?: number | undefined;
    end_time_ms?: number | undefined;
} | {
    type: "simulation_pcb_transient_channel_simulation";
    simulation_pcb_transient_channel_simulation_id: string;
    bit_rate_bps: number;
    allow_unrouted_traces: boolean;
    name?: string | undefined;
    duration_ms?: number | undefined;
    aggressor_pattern?: string | undefined;
    aggressor_disabled?: boolean | undefined;
} | {
    type: "simulation_pcb_driver_receiver_channel";
    simulation_pcb_driver_receiver_channel_id: string;
    simulation_pcb_transient_channel_simulation_id: string;
    name: string;
    driver: {
        source_port_id: string;
        ibis_model_name?: string | undefined;
    } | {
        p_source_port_id: string;
        n_source_port_id: string;
        p_ibis_model_name?: string | undefined;
        n_ibis_model_name?: string | undefined;
    };
    receivers: ({
        source_port_id: string;
        ibis_model_name?: string | undefined;
    } | {
        p_source_port_id: string;
        n_source_port_id: string;
        p_ibis_model_name?: string | undefined;
        n_ibis_model_name?: string | undefined;
    })[];
    bit_rate_bps: number;
    pattern: string;
    offset_ms: number;
    seed?: number | undefined;
    driver_disabled?: boolean | undefined;
} | {
    timestamps_ms: number[];
    voltage_levels: number[];
    type: "simulation_signal_waveform_result";
    simulation_signal_waveform_result_id: string;
    simulation_pcb_driver_receiver_channel_id: string;
    source_port_id: string;
    idle_voltage_v?: number | undefined;
} | {
    type: "simulation_pcb_transient_channel_result";
    simulation_pcb_transient_channel_result_id: string;
    simulation_pcb_transient_channel_simulation_id: string;
    conductors: {
        simulation_pcb_driver_receiver_channel_id: string;
        source_port_id: string;
    }[];
    matrices: {
        frequency_hz: number;
        resistance_ohms: number[][];
        inductance_henries: number[][];
        capacitance_farads: number[][];
        conductance_siemens: number[][];
    }[];
} | {
    type: "simulation_return_current_excitation";
    simulation_return_current_excitation_id: string;
    simulation_experiment_id: string;
    pcb_trace_id: string;
    ground_source_net_id: string;
    current: number;
    return_source: {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_port";
        pcb_port_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_via";
        pcb_via_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_copper_pour";
        pcb_copper_pour_id: string;
    };
    return_sink: {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_port";
        pcb_port_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_via";
        pcb_via_id: string;
    } | {
        x: number;
        y: number;
        layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        contact_type: "pcb_copper_pour";
        pcb_copper_pour_id: string;
    };
    source_port?: {
        signal_pcb_port_id: string;
        reference_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        resistance: number;
        reference_pcb_port_id?: string | undefined;
    } | undefined;
    load_port?: {
        signal_pcb_port_id: string;
        reference_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
        resistance: number;
        reference_pcb_port_id?: string | undefined;
    } | undefined;
} | {
    type: "simulation_pcb_return_current_result";
    simulation_pcb_return_current_result_id: string;
    simulation_experiment_id: string;
    pcb_board_id: string;
    simulation_return_current_excitation_ids: string[];
    frequency_hz?: number | undefined;
} | {
    type: "simulation_pcb_return_current_field";
    simulation_pcb_return_current_field_id: string;
    simulation_pcb_return_current_result_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    source_net_id: string;
    field_type: "real" | "complex_phasor";
    min_x: number;
    min_y: number;
    columns: number;
    rows: number;
    cell_width: number;
    cell_height: number;
    copper_thickness: number;
    data_format: "simulation_return_current_grid_json_v1";
    field_asset: {
        mimetype: string;
        project_relative_path: string;
        url: string;
    };
} | {
    type: "simulation_pcb_return_current_heatmap";
    simulation_pcb_return_current_heatmap_id: string;
    simulation_pcb_return_current_result_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    source_net_id: string;
    min_x: number;
    min_y: number;
    max_x: number;
    max_y: number;
    image_asset: {
        mimetype: string;
        project_relative_path: string;
        url: string;
    };
} | {
    type: "simulation_pcb_return_current_marker";
    simulation_pcb_return_current_marker_id: string;
    simulation_pcb_return_current_result_id: string;
    role: "return_source" | "return_sink" | "signal_source" | "signal_load" | "signal_transition" | "return_transition";
    target_type: "pcb_port";
    pcb_port_id: string;
    layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    label?: string | undefined;
    label_x?: number | undefined;
    label_y?: number | undefined;
} | {
    type: "simulation_pcb_return_current_marker";
    simulation_pcb_return_current_marker_id: string;
    simulation_pcb_return_current_result_id: string;
    role: "return_source" | "return_sink" | "signal_source" | "signal_load" | "signal_transition" | "return_transition";
    target_type: "pcb_via";
    pcb_via_id: string;
    from_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    to_layer: "top" | "bottom" | "inner1" | "inner2" | "inner3" | "inner4" | "inner5" | "inner6" | "inner7" | "inner8";
    label?: string | undefined;
    label_x?: number | undefined;
    label_y?: number | undefined;
} | {
    type: "simulation_transient_voltage_graph";
    simulation_transient_voltage_graph_id: string;
    simulation_experiment_id: string;
    voltage_levels: number[];
    time_per_step: number;
    start_time_ms: number;
    end_time_ms: number;
    simulation_voltage_probe_id?: string | undefined;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    timestamps_ms?: number[] | undefined;
    source_component_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_transient_current_graph";
    simulation_transient_current_graph_id: string;
    simulation_experiment_id: string;
    current_levels: number[];
    time_per_step: number;
    start_time_ms: number;
    end_time_ms: number;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    timestamps_ms?: number[] | undefined;
    source_component_id?: string | undefined;
    subcircuit_connectivity_map_key?: string | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_operating_point_voltage";
    simulation_dc_operating_point_voltage_id: string;
    simulation_experiment_id: string;
    simulation_voltage_probe_id: string;
    voltage: number;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_operating_point_current";
    simulation_dc_operating_point_current_id: string;
    simulation_experiment_id: string;
    simulation_current_probe_id: string;
    current: number;
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_sweep_voltage_graph";
    simulation_dc_sweep_voltage_graph_id: string;
    simulation_experiment_id: string;
    simulation_voltage_probe_id: string;
    sweep_values: number[];
    sweep_unit: circuit_json.SimulationDcSweepUnit;
    voltage_levels: number[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_dc_sweep_current_graph";
    simulation_dc_sweep_current_graph_id: string;
    simulation_experiment_id: string;
    simulation_current_probe_id: string;
    sweep_values: number[];
    sweep_unit: circuit_json.SimulationDcSweepUnit;
    current_levels: number[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_ac_sweep_voltage_graph";
    simulation_ac_sweep_voltage_graph_id: string;
    simulation_experiment_id: string;
    simulation_voltage_probe_id: string;
    frequencies_hz: number[];
    complex_voltages: {
        re: number;
        im: number;
    }[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_ac_sweep_current_graph";
    simulation_ac_sweep_current_graph_id: string;
    simulation_experiment_id: string;
    simulation_current_probe_id: string;
    frequencies_hz: number[];
    complex_currents: {
        re: number;
        im: number;
    }[];
    simulation_parameter_sweep_coordinate?: {
        simulation_parameter_sweep_id: string;
        sweep_index: number;
        parameter_value: number;
        parameter_unit: circuit_json.SimulationParameterUnit;
    } | undefined;
    name?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "resistance";
    resistor_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "capacitance";
    capacitor_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "inductance";
    inductor_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "voltage";
    source_net_id: string;
    name?: string | undefined;
} | {
    type: "simulation_parameter_sweep";
    simulation_parameter_sweep_id: string;
    simulation_experiment_id: string;
    parameter_values: number[];
    parameter_unit: circuit_json.SimulationParameterUnit;
    parameter_type: "current";
    current_source_component_id: string;
    name?: string | undefined;
} | {
    type: "simulation_switch";
    simulation_switch_id: string;
    source_component_id?: string | undefined;
    closes_at?: number | undefined;
    opens_at?: number | undefined;
    starts_closed?: boolean | undefined;
    switching_frequency?: number | undefined;
} | {
    type: "simulation_voltage_probe";
    simulation_voltage_probe_id: string;
    source_component_id?: string | undefined;
    name?: string | undefined;
    signal_input_source_port_id?: string | undefined;
    signal_input_source_net_id?: string | undefined;
    reference_input_source_port_id?: string | undefined;
    reference_input_source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_current_probe";
    simulation_current_probe_id: string;
    source_component_id?: string | undefined;
    name?: string | undefined;
    positive_source_port_id?: string | undefined;
    negative_source_port_id?: string | undefined;
    positive_source_net_id?: string | undefined;
    negative_source_net_id?: string | undefined;
    subcircuit_id?: string | undefined;
    color?: string | undefined;
} | {
    type: "simulation_oscilloscope_trace";
    simulation_oscilloscope_trace_id: string;
    simulation_transient_voltage_graph_id?: string | undefined;
    simulation_transient_current_graph_id?: string | undefined;
    simulation_voltage_probe_id?: string | undefined;
    simulation_current_probe_id?: string | undefined;
    display_name?: string | undefined;
    color?: string | undefined;
    display_center_value?: number | undefined;
    display_center_offset_divs?: number | undefined;
    volts_per_div?: number | undefined;
    amps_per_div?: number | undefined;
} | {
    message: string;
    type: "simulation_unknown_experiment_error";
    simulation_unknown_experiment_error_id: string;
    error_type: "simulation_unknown_experiment_error";
    is_fatal?: boolean | undefined;
    simulation_experiment_id?: string | undefined;
    subcircuit_id?: string | undefined;
} | {
    type: "simulation_op_amp";
    simulation_op_amp_id: string;
    inverting_input_source_port_id: string;
    non_inverting_input_source_port_id: string;
    output_source_port_id: string;
    positive_supply_source_port_id: string;
    negative_supply_source_port_id: string;
    source_component_id?: string | undefined;
} | {
    type: "simulation_spice_subcircuit";
    simulation_spice_subcircuit_id: string;
    source_component_id: string;
    spice_pin_to_source_port_map: Record<string, string>;
    subcircuit_source: string;
})[]>;

declare const STATIC_ASSET_EXTENSIONS: string[];
declare const isStaticAssetPath: (path: string) => boolean;

declare const getImportsFromCode: (code: string) => string[];

declare global {
    interface Window {
        TSCIRCUIT_GLOBAL_CIRCUIT_WORKER: CircuitWebWorker | undefined;
    }
    var TSCIRCUIT_GLOBAL_CIRCUIT_WORKER: CircuitWebWorker | undefined;
}
declare const getWebWorkerEntrypointCdnUrls: (evalVersion?: string) => string[];
declare const fetchWebWorkerEntrypointBlobFromCdn: (evalVersion?: string, verbose?: boolean) => Promise<Blob>;
declare const createCircuitWebWorker: (configuration: Partial<WebWorkerConfiguration>) => Promise<CircuitWebWorker>;

declare const getPossibleEntrypointComponentPaths: (fsMap: Record<string, string>) => string[];

declare const getPlatformConfig: (overrides?: Partial<PlatformConfig>, options?: {
    easyEdaProxyConfig?: EasyEdaProxyConfig;
    partsEngineOptions?: PartsEngineOptions;
}) => PlatformConfig;

export { CircuitRunner, type CircuitWebWorker, type PartsEngineOptions, STATIC_ASSET_EXTENSIONS, type WebWorkerConfiguration, createCircuitWebWorker, fetchWebWorkerEntrypointBlobFromCdn, getImportsFromCode, getPlatformConfig, getPossibleEntrypointComponentPaths, getWebWorkerEntrypointCdnUrls, isStaticAssetPath, runTscircuitCode, runTscircuitModule };
