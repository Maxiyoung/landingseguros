/**
 * Enlace externo centralizado que garantiza target="_blank" con rel="noopener noreferrer"
 * y anuncia la apertura en una nueva pestaña a lectores de pantalla.
 */
export default function ExternalLink({ href, children, ...props }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <span className="sr-only"> (abre en una nueva pestaña)</span>
    </a>
  );
}
