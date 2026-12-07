import { Link } from "@tanstack/react-router";

const destinations = [
  { id: "galeria", to: "/galeria", label: "Galería", hint: "Nuestros recuerdos" },
  { id: "videos", to: "/videos", label: "Videos", hint: "Momentos en movimiento" },
  { id: "momentos", to: "/momentos", label: "Momentos", hint: "Los días que guardamos" },
  { id: "carta", to: "/carta", label: "Carta", hint: "Lo que te escribí" },
  { id: "mundo", to: "/mundo", label: "Mundo · pronto", hint: "Un lugar por construir" },
] as const;

export function SkyMap() {
  return (
    <main className="sky-map" aria-labelledby="sky-map-title">
      <header className="sky-map__heading sky-map-reveal">
        <p>Un pequeño lugar en el universo</p>
        <h1 id="sky-map-title" data-perch>This is <span>for u.</span></h1>
      </header>

      <nav className="sky-map__destinations" aria-label="Explorar el universo">
        {destinations.map((destination, index) => (
          <Link
            key={destination.id}
            to={destination.to}
            className={`sky-map-star sky-map-star--${destination.id} animate-rise`}
            style={{ animationDelay: `${0.3 + index * 0.12}s` }}
            aria-label={`${destination.label}: ${destination.hint}`}
            data-perch
          >
            <span className="sky-map-star__point" aria-hidden="true" />
            <span className="sky-map-star__thread" aria-hidden="true" />
            <span className="sky-map-star__label">
              <span className="sky-map-star__name">{destination.label}</span>
              <span className="sky-map-star__hint" aria-hidden="true">{destination.hint}</span>
            </span>
          </Link>
        ))}
      </nav>

      <p className="sky-map__invitation sky-map-reveal" style={{ animationDelay: "1s" }}>Toca una estrella</p>
    </main>
  );
}
