import { PlatformConfig } from '@tscircuit/props';
import { JlcPcbPartsEngineOptions, EasyEdaProxyConfig } from '@tscircuit/parts-engine';

type PartsEngineOptions = Pick<JlcPcbPartsEngineOptions, "jlcSearchBaseUrl" | "datasheetApiBaseUrl">;

declare const getPlatformConfig: (overrides?: Partial<PlatformConfig>, options?: {
    easyEdaProxyConfig?: EasyEdaProxyConfig;
    partsEngineOptions?: PartsEngineOptions;
}) => PlatformConfig;

export { getPlatformConfig };
