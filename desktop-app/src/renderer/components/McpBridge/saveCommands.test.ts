import {beforeEach, describe, expect, it, vi} from 'vitest';
import {DESKTOP_UA, PHONE_UA} from 'common/custom-device';
import {invalidateDevicesMap} from 'common/deviceList';
import type {
  McpAppState,
  McpDeviceInfo,
  McpSaveDeviceResult,
  McpSaveSuiteResult,
  McpSuiteInfo,
} from 'common/mcp';
import {createAppStore} from 'renderer/store';
import {executeMcpCommand} from './commands';

vi.mock('renderer/lib/event-mirroring', () => ({applyEventMirroring: vi.fn()}));
vi.mock('renderer/lib/device-color-scheme', () => ({applyDeviceColorScheme: vi.fn()}));

describe('MCP save tools', () => {
  let store: ReturnType<typeof createAppStore>;
  let saved: Record<string, unknown>;

  const storedCustomDevices = () => (saved['deviceManager.customDevices'] ?? []) as unknown[];

  beforeEach(() => {
    saved = {};
    vi.mocked(window.electron.store.get).mockImplementation((key: string) => saved[key]);
    vi.mocked(window.electron.store.set).mockImplementation((key: string, value: unknown) => {
      saved[key] = value;
    });
    invalidateDevicesMap();
    store = createAppStore();
  });

  const saveDevice = (payload: object) =>
    executeMcpCommand(store, 'save-device', payload) as Promise<McpSaveDeviceResult>;
  const saveSuite = (payload: object) =>
    executeMcpCommand(store, 'save-suite', payload) as Promise<McpSaveSuiteResult>;

  describe('save_device', () => {
    it('creates a custom device whose form factor sets its user agent and capabilities', async () => {
      const result = await saveDevice({name: 'Desk', width: 1920, height: 989, type: 'notebook'});
      expect(result.created).toBe(true);
      expect(result.previous).toBeUndefined();
      expect(result.device).toMatchObject({name: 'Desk', width: 1920, height: 989, isCustom: true});
      expect(storedCustomDevices()).toEqual([
        expect.objectContaining({
          name: 'Desk',
          type: 'notebook',
          userAgent: DESKTOP_UA,
          isTouchCapable: false,
          isMobileCapable: false,
          capabilities: [],
          dpr: 1,
          isCustom: true,
        }),
      ]);
      const listed = (await executeMcpCommand(store, 'list-devices', {})) as McpDeviceInfo[];
      expect(listed.find((device) => device.name === 'Desk')).toMatchObject({
        revision: result.device.revision,
      });
      expect(listed.find((device) => device.id === '10008')?.revision).toBeUndefined();
    });

    it.each([
      {width: 1920, height: 989},
      {name: ' ', width: 1920, height: 989, type: 'phone'},
      {name: 'X', width: 49, height: 989, type: 'phone'},
      {name: 'X', width: 1920, height: 6001, type: 'phone'},
      {name: 'X', width: 1.5, height: 989, type: 'phone'},
      {name: 'X', width: 400, height: 800, type: 'watch'},
      {name: 'X', width: 400, height: 800, type: 'phone', dpr: 0},
      {name: 'X', width: 400, height: 800},
      {name: 'X', width: 400, height: 800, type: 'phone', revision: 'abc'},
      {name: 'iPhone 4', width: 400, height: 800, type: 'phone'},
    ])('rejects %j without saving anything', async (payload) => {
      await expect(saveDevice(payload)).rejects.toThrow();
      expect(storedCustomDevices()).toEqual([]);
    });

    it('refuses to replace a device without its revision and shows what is saved', async () => {
      const {device} = await saveDevice({name: 'Phone', width: 402, height: 874, type: 'phone'});
      const before = storedCustomDevices();
      await expect(saveDevice({name: 'Phone', width: 390, height: 844})).rejects.toThrow(
        new RegExp(`already exists\\. It is now .*"width":402.*revision ${device.revision}`)
      );
      await expect(
        saveDevice({name: 'Phone', width: 390, height: 844, revision: 'stale'})
      ).rejects.toThrow(/has changed since revision stale/);
      expect(storedCustomDevices()).toBe(before);
    });

    it('replaces a device given its revision and returns the version it replaced', async () => {
      const first = await saveDevice({name: 'Phone', width: 402, height: 874, type: 'phone'});
      const replaced = await saveDevice({
        name: 'Phone',
        width: 1440,
        height: 900,
        type: 'notebook',
        revision: first.device.revision,
      });
      expect(replaced.created).toBe(false);
      expect(replaced.previous).toMatchObject({width: 402, userAgent: PHONE_UA});
      expect(replaced.device.id).toBe(first.device.id);
      expect(replaced.device.revision).not.toBe(first.device.revision);
      expect(storedCustomDevices()).toEqual([
        expect.objectContaining({width: 1440, userAgent: DESKTOP_UA, isMobileCapable: false}),
      ]);
    });

    it('keeps the revision when a device saved in another key order is re-saved unchanged', async () => {
      saved['deviceManager.customDevices'] = [
        {
          isCustom: true,
          capabilities: ['touch', 'mobile'],
          isMobileCapable: true,
          isTouchCapable: true,
          dpr: 3,
          type: 'phone',
          userAgent: PHONE_UA,
          height: 714,
          width: 396,
          name: 'Phone',
          id: 'hand-written',
        },
      ];
      invalidateDevicesMap();
      const listed = (await executeMcpCommand(store, 'list-devices', {})) as McpDeviceInfo[];
      const {revision} = listed.find((device) => device.name === 'Phone')!;
      const result = await saveDevice({name: 'Phone', width: 396, height: 714, revision});
      expect(result.device.revision).toBe(revision);
    });

    it('re-renders a suite showing a replaced device at its new size', async () => {
      const {device} = await saveDevice({name: 'Phone', width: 402, height: 874, type: 'phone'});
      await saveSuite({name: 'Mine', devices: ['Phone']});
      await saveDevice({name: 'Phone', width: 360, height: 800, revision: device.revision});
      const state = (await executeMcpCommand(store, 'get-app-state', {})) as McpAppState;
      expect(state.activeDevices).toEqual([expect.objectContaining({width: 360, height: 800})]);
    });
  });

  describe('save_suite', () => {
    it('creates a suite and makes it active', async () => {
      const result = await saveSuite({name: 'Locus', devices: ['iPad Pro', '10015']});
      expect(result.created).toBe(true);
      expect(result.suite).toMatchObject({
        name: 'Locus',
        devices: ['10014', '10015'],
        isActive: true,
      });
      const suites = (await executeMcpCommand(store, 'list-suites', {})) as McpSuiteInfo[];
      expect(suites.map((suite) => [suite.name, suite.isActive])).toEqual([
        ['Default', false],
        ['Locus', true],
      ]);
      expect(saved['deviceManager.previewSuites']).toEqual(
        expect.arrayContaining([expect.objectContaining({name: 'Locus'})])
      );
    });

    it('keeps the current suite active when activate is false', async () => {
      await saveSuite({name: 'Later', devices: ['10008'], activate: false});
      const state = (await executeMcpCommand(store, 'get-app-state', {})) as McpAppState;
      expect(state.activeSuite).toBe('Default');
    });

    it('refuses to replace a suite without its revision, then replaces it with one', async () => {
      const suites = (await executeMcpCommand(store, 'list-suites', {})) as McpSuiteInfo[];
      const defaultSuite = suites[0];
      await expect(saveSuite({name: 'Default', devices: ['10008']})).rejects.toThrow(
        new RegExp(
          `already exists\\. It is now .*"devices":\\["10008","10013","10015"\\].*revision ${defaultSuite.revision}`
        )
      );
      const result = await saveSuite({
        name: 'Default',
        devices: ['10008'],
        revision: defaultSuite.revision,
      });
      expect(result.created).toBe(false);
      expect(result.previous).toEqual({
        id: 'default',
        name: 'Default',
        devices: ['10008', '10013', '10015'],
      });
      expect(result.suite.devices).toEqual(['10008']);
    });

    it.each([
      {devices: ['10008']},
      {name: 'X', devices: []},
      {name: 'X', devices: ['no such device']},
      {name: 'X', devices: ['10008'], activate: 'yes'},
      {name: 'X', devices: ['10008'], revision: 'abc'},
    ])('rejects %j without changing the suites', async (payload) => {
      const before = store.getState().deviceManager;
      await expect(saveSuite(payload)).rejects.toThrow();
      expect(store.getState().deviceManager).toBe(before);
    });
  });
});
