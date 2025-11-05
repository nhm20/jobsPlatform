import { Button } from "./ui/button";

const ApplicantsModal = ({ open, onClose, job, applicants }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-lg bg-popover p-6 shadow-lg">
        <h3 className="text-lg font-semibold">Applicants for: {job?.title}</h3>

        <div className="space-y-4 mt-4">
          {!applicants || applicants.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No applicants yet.
            </div>
          ) : (
            applicants.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div>
                  <div className="font-medium">
                    {app.user?.name || app.userName || "Unknown"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {app.user?.email || app.userEmail || "-"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Applied on{" "}
                    {new Date(
                      app.appliedDate || Date.now()
                    ).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {app.status || "PENDING"}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ApplicantsModal;
