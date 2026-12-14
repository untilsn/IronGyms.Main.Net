export default function PageHero({
  image,
  imageAlt = "",
  eyebrow,
  title,
  description,
  height = "h-[55vh] min-h-[420px] md:h-[65vh] md:min-h-[480px]",
}) {
  return (
    <section className={`relative flex items-center overflow-hidden ${height}`}>
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-40 md:bg-fixed"
        style={{ backgroundImage: `url(${image})` }}
        role="img"
        aria-label={imageAlt}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-base-100 via-base-100/60 to-transparent" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-base-100 via-transparent to-transparent" />

      <div className="wrapper relative z-10 text-center">
        <div className="mx-auto max-w-2xl">
          {eyebrow && (
            <span className="mb-4 block text-sm font-bold tracking-[0.2em] text-primary uppercase">
              {eyebrow}
            </span>
          )}
          <h1 className="heading-vn mb-4 font-display text-4xl leading-tight font-black tracking-tight uppercase md:text-6xl">
            {title}
          </h1>
          {description && (
            <p className="mx-auto max-w-xl text-base leading-relaxed text-base-content/70">
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
