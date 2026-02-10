'use client';

import { useEffect, useState, useMemo, useCallback, use } from 'react';
import { toast } from 'sonner';
import { Header } from '@/components/layout/header';
import { YamlPreviewPanel } from '@/components/layout/yaml-preview-panel';
import { SwitchesEditor } from '@/components/editors/schema/switches-editor';
import { FuzzyPinyinEditor } from '@/components/editors/schema/fuzzy-pinyin-editor';
import { useConfig } from '@/hooks/use-config';
import { FUZZY_PINYIN_GROUPS } from '@/lib/constants';

interface SchemaSwitch {
  name: string;
  states?: string[];
  reset?: number;
}

export default function SchemaEditorPage({
  params,
}: {
  params: Promise<{ schemaId: string }>;
}) {
  const { schemaId } = use(params);
  const {
    baseConfig,
    customPatch,
    isLoading,
    isDirty,
    updatePatch,
    removePatchKey,
    replacePatch,
    save,
    saveAndDeploy,
    reset,
  } = useConfig(schemaId);

  const [baseAlgebra, setBaseAlgebra] = useState<string[]>([]);

  useEffect(() => {
    // Fetch the base schema to get algebra rules
    fetch(`/api/config/${schemaId}?type=base`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data?.base?.speller?.algebra) {
          setBaseAlgebra(d.data.base.speller.algebra);
        }
      });
  }, [schemaId]);

  const switches = (baseConfig.switches as SchemaSwitch[]) || [];

  // Get switch reset values from custom patch
  const switchValues = useMemo(() => {
    const values: Record<string, number> = {};
    const customSwitches = customPatch.switches as SchemaSwitch[] | undefined;
    if (customSwitches) {
      for (const sw of customSwitches) {
        if (sw.reset !== undefined) values[sw.name] = sw.reset;
      }
    }
    return values;
  }, [customPatch]);

  const handleSwitchChange = useCallback(
    (name: string, reset: number) => {
      // Build the switches array for the patch
      const currentSwitches = (customPatch.switches as SchemaSwitch[]) || [...switches];
      const updated = currentSwitches.map((sw) =>
        sw.name === name ? { ...sw, reset } : sw
      );
      // If the switch doesn't exist in the array, add it
      if (!updated.find((sw) => sw.name === name)) {
        updated.push({ name, reset });
      }
      updatePatch('switches', updated);
    },
    [customPatch, switches, updatePatch]
  );

  // Fuzzy pinyin: track which derive rules are enabled
  const enabledRules = useMemo(() => {
    const customAlgebra = (customPatch['speller/algebra'] as string[]) || baseAlgebra;
    return new Set(customAlgebra.filter((r) => r.startsWith('derive/')));
  }, [customPatch, baseAlgebra]);

  const handleFuzzyToggle = useCallback(
    (derive: string, reverse: string, enabled: boolean) => {
      // Start from custom algebra or base algebra
      let algebra = (customPatch['speller/algebra'] as string[]) || [...baseAlgebra];

      if (enabled) {
        // Add the rules if not already present
        // Insert fuzzy rules at the beginning (after any existing fuzzy rules or at index 0)
        const insertIndex = algebra.findIndex(
          (r) => !r.startsWith('derive/') && !r.startsWith('# - derive/')
        );
        const idx = insertIndex === -1 ? 0 : insertIndex;
        if (!algebra.includes(derive)) algebra.splice(idx, 0, derive);
        if (!algebra.includes(reverse)) algebra.splice(idx + 1, 0, reverse);
      } else {
        // Remove the rules
        algebra = algebra.filter((r) => r !== derive && r !== reverse);
      }

      updatePatch('speller/algebra', algebra);
    },
    [customPatch, baseAlgebra, updatePatch]
  );

  const handleSave = async () => {
    const ok = await save();
    if (ok) toast.success('配置已保存');
    else toast.error('保存失败');
  };

  const handleSaveAndDeploy = async () => {
    const result = await saveAndDeploy();
    if (result.success) toast.success(result.message || '已保存并部署');
    else toast.error(result.message || '部署失败');
  };

  const schemaName = (baseConfig.schema as Record<string, unknown>)?.name as string || schemaId;

  return (
    <div className="flex h-full">
      <div className="flex-1 overflow-auto">
        <Header
          title={schemaName}
          description={`编辑 ${schemaId}.custom.yaml`}
          isDirty={isDirty()}
          isLoading={isLoading}
          onSave={handleSave}
          onSaveAndDeploy={handleSaveAndDeploy}
          onReset={reset}
        />
        <div className="space-y-6 p-6">
          {switches.length > 0 && (
            <SwitchesEditor
              switches={switches}
              values={switchValues}
              onChange={handleSwitchChange}
            />
          )}
          {baseAlgebra.length > 0 && (
            <FuzzyPinyinEditor
              baseAlgebra={baseAlgebra}
              enabledRules={enabledRules}
              onToggle={handleFuzzyToggle}
            />
          )}
        </div>
      </div>
      <YamlPreviewPanel />
    </div>
  );
}
