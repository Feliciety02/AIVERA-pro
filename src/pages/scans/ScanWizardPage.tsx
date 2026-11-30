import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";
import { ContentContainer, PageHeader } from "@/components/layout/AppShell";
import { ScanWizard } from "@/components/forms/ScanWizard";
import { Callout } from "@/components/shared/display";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser, useDocumentTitle } from "@/hooks";
import { can, deniedReason } from "@/lib/permissions";
import { IS_API, scanService } from "@/services";

export default function ScanWizardPage() {
  useDocumentTitle("New scan");
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const user = useCurrentUser();
  const { projects, targets, scans, findings, defaults } = useDataStore(useShallow((s) => ({ projects: s.projects, targets: s.targets, scans: s.scans, findings: s.findings, defaults: s.settings.assessmentDefaults })));
  const initialTarget = params.get("target") ?? undefined;
  const initialProject = params.get("project") ?? (initialTarget ? targets.find((t) => t.id === initialTarget)?.projectId : undefined);
  const [liveAvailable, setLiveAvailable] = React.useState(false);
  const [egressIsolated, setEgressIsolated] = React.useState(false);
  const checkLive = React.useCallback(() => {
    if (IS_API) void scanService.automatedCapabilities().then((c) => {
          setLiveAvailable(c.enabled);
          setEgressIsolated(!!c.egressIsolated);
        }).catch(() => setLiveAvailable(false));
  }, []);
  React.useEffect(checkLive, [checkLive]);

  return (
    <ContentContainer className="max-w-3xl">
      <PageHeader title="New scan" />
      {!can(user?.role, "run_demo_scans") ? (
        <Callout tone="warning" title="Not permitted for this demo role">
          {deniedReason(user?.role)}
        </Callout>
      ) : (
        <ScanWizard
          projects={projects}
          targets={targets}
          scans={scans}
          findings={findings}
          defaults={defaults}
          initialProjectId={initialProject}
          initialTargetId={initialTarget}
          liveAvailable={liveAvailable}
          egressIsolated={egressIsolated}
          onCheckLive={checkLive}
          onStart={async (r) => {
            const scan = await scanService.startRealAssessment(r);
            toast.success(`Assessment ${scan.code} queued`, { description: "Nmap and ZAP will run in the background. Findings still need human verification." });
            navigate(`/scans/${scan.id}`);
          }}
          onCancel={() => navigate("/scans")}
          onSimulate={async (r) => {
            const scan = await scanService.runDemoSimulation(r, (count) => {
              toast.success(`Simulation ${scan.code} finished`, { description: `${count} SIMULATED finding(s) await human verification.`, action: { label: "View findings", onClick: () => navigate(`/findings?scan=${scan.id}`) } });
            });
            toast.info(`Practice scan ${scan.code} started`, { description: "Runs in your browser. Nothing is sent to the website." });
            navigate(`/scans/${scan.id}`);
          }}
        />
      )}
    </ContentContainer>
  );
}
