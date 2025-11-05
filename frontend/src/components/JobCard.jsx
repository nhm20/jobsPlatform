import { Card } from "./ui/card";
import { MapPin, DollarSign, Users, Calendar } from "lucide-react";

const JobCard = ({ job, applicationCount, onClick }) => {
  return (
    <Card
      onClick={onClick}
      className="transition-all hover:shadow-md hover:border-primary/50 cursor-pointer p-5"
    >
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg mb-3">{job.title}</h3>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {job.location}
            </span>
            <span className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4" />
              {job.salary}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(job.postedDate || Date.now()).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary whitespace-nowrap">
          <Users className="h-4 w-4" />
          <span>
            {applicationCount}{" "}
            {applicationCount === 1 ? "applicant" : "applicants"}
          </span>
        </div>
      </div>
    </Card>
  );
};

export default JobCard;
