import { useCallback, useMemo, useState } from 'react';
import { DataContext } from './contexts';
import { buildDataset } from '../data/dataset';
import { buildAssetSummaries, buildMetrics } from '../data/metrics';

/** Built once per session — the seed keeps every reload identical. */
const dataset = buildDataset();

export function DataProvider({ children }) {
  const [findings, setFindings] = useState(dataset.findings);
  const [scans, setScans] = useState(dataset.scans);

  const setFindingStatus = useCallback((id, status) => {
    setFindings((current) =>
      current.map((finding) =>
        finding.id === id
          ? { ...finding, status, fixedAt: status === 'Fixed' ? new Date().toISOString() : null }
          : finding,
      ),
    );
  }, []);

  const addScan = useCallback((scan) => {
    setScans((current) => [scan, ...current]);
  }, []);

  const assets = useMemo(() => buildAssetSummaries(dataset.assets, findings), [findings]);
  const metrics = useMemo(() => buildMetrics(findings, dataset.assets), [findings]);

  const value = useMemo(
    () => ({
      findings,
      assets,
      scans,
      metrics,
      trend: dataset.trend,
      engines: dataset.engines,
      scanProfiles: dataset.scanProfiles,
      generatedAt: dataset.generatedAt,
      lastSweepAt: dataset.lastSweepAt,
      setFindingStatus,
      addScan,
    }),
    [findings, assets, scans, metrics, setFindingStatus, addScan],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
