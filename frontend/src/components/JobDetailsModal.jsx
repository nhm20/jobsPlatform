import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { X, MapPin, DollarSign, Calendar, Users } from "lucide-react";

const JobDetailsModal = ({ open, onClose, job, applicants }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-12 pb-12 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-4xl rounded-lg bg-popover p-6 shadow-lg my-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold">{job?.title}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {job?.location}
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                {job?.salary}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Posted on{" "}
                {new Date(job?.postedDate || Date.now()).toLocaleDateString()}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-6">
          {/* Job Details Section */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {job?.description}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Requirements</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {job?.requirements}
              </p>
            </div>
          </div>

          {/* Applicants Section */}
          <div className="border-t pt-6">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5" />
              <h3 className="text-lg font-semibold">
                Applicants ({applicants?.length || 0})
              </h3>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {!applicants || applicants.length === 0 ? (
                <div className="text-center text-muted-foreground py-8 border rounded-lg">
                  No applicants yet.
                </div>
              ) : (
                applicants.map((app) => (
                  <Card key={app.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">
                          {app.user?.name || app.userName || "Unknown"}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {app.user?.email || app.userEmail || "-"}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Applied on{" "}
                          {new Date(
                            app.appliedDate || Date.now()
                          ).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-sm px-3 py-1 rounded-full bg-primary/10 text-primary">
                        {app.status || "PENDING"}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2 border-t pt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsModal;
