import ProductCard from "./ProductCard";

export default function RelatedProducts({ products }) {
  if (products.length === 0) return null;

  return (
    <section className="mt-20">
      <h2 className="mb-8 font-display text-2xl font-black tracking-tight uppercase">
        Sản phẩm liên quan
      </h2>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
