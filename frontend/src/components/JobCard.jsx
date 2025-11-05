import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { MapPin, DollarSign, Users, Calendar } from "lucide-react";

const JobCard = ({ job, applicationCount, onClick }) => {
  return (
    <Card
      onClick={onClick}
      className="transition-shadow hover:shadow-md cursor-pointer"
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <CardDescription className="mt-2 flex flex-wrap items-center gap-4 text-sm">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {job.location}
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                {job.salary}
              </span>
            </CardDescription>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
            <Users className="h-4 w-4" />
            {applicationCount}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Description
          </p>
          <p className="mt-1 line-clamp-2 text-sm">{job.description}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Requirements
          </p>
          <p className="mt-1 line-clamp-2 text-sm">{job.requirements}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          Posted on{" "}
          {new Date(job.postedDate || Date.now()).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default JobCard;
