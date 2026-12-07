import { useMemo } from 'react';
import { createDefaultPhoneBeadKeys } from '../../data/defaultConfigs';
import { PHONE_BEADS_CONSTRAINTS } from '../../shared/beadConstraints';
import type { BeadCatalogRecord, PhoneBeadsConfig, StoreSettings } from '../../shared/types';
import { BeadStringStudio } from './BeadStringStudio';

interface PhoneBeadsCustomizerProps {
  config: PhoneBeadsConfig;
  beads: BeadCatalogRecord[];
  settings: StoreSettings;
  activeBeadSlot: number;
  onSelectBeadSlot: (slotIndex: number) => void;
  onChange: (patch: Partial<PhoneBeadsConfig>) => void;
}

export function PhoneBeadsCustomizer({
  config,
  beads,
  settings,
  activeBeadSlot,
  onSelectBeadSlot,
  onChange,
}: PhoneBeadsCustomizerProps) {
  const beadKeys = useMemo(
    () => (Array.isArray(config.beadKeys) ? config.beadKeys : []),
    [config.beadKeys]
  );

  return (
    <BeadStringStudio
      constraints={PHONE_BEADS_CONSTRAINTS}
      beadKeys={beadKeys}
      beads={beads}
      settings={settings}
      activeBeadSlot={activeBeadSlot}
      onSelectBeadSlot={onSelectBeadSlot}
      onChangeBeadKeys={(nextKeys) => onChange({ beadKeys: nextKeys })}
      onResetDefault={() => {
        onChange({ beadKeys: createDefaultPhoneBeadKeys(beads) });
        onSelectBeadSlot(0);
      }}
      stepStartNumber={1}
      capacityHeading="Fixed Cord Capacity"
      sequenceHeading="String Sequence — Select, Rearrange or Remove"
      libraryHeading="Bead Library — Organised by Material, Size & Colour"
    />
  );
}
