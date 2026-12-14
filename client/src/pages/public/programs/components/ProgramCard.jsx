import { ArrowUpRight, Clock, BarChart3 } from "lucide-react";

export default function ProgramCard({ program }) {
  return (
    <div className="group relative overflow-hidden rounded-box bg-base-200">
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={program.image}
          alt={program.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-base-100/20 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-6">
        <span className="mb-1 block text-xs font-bold uppercase tracking-widest text-primary">
          {program.tagline}
        </span>
        <h3 className="font-display mb-2 text-2xl font-black uppercase">
          {program.name}
        </h3>
        <p className="mb-4 text-sm text-base-content/60">
          {program.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-base-content/50">
            <span className="flex items-center gap-1">
              <Clock size={12} /> {program.duration}
            </span>
            <span className="flex items-center gap-1">
              <BarChart3 size={12} /> {program.level}
            </span>
          </div>
          <ArrowUpRight
            size={18}
            className="text-primary opacity-0 transition-opacity group-hover:opacity-100"
          />
        </div>
      </div>
    </div>
  );
}
