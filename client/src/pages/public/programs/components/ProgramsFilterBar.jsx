export default function ProgramsFilterBar({ categories, active, onChange }) {
  return (
    <div className="mb-10 flex flex-wrap gap-2">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
            active === cat
              ? "bg-primary text-primary-content"
              : "bg-base-300 text-base-content/60 hover:bg-base-content/10"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
