export function PageContainer({ children, maxWidth = null, style = {} }) {
  return (
    <div
      className="container"
      style={{
        paddingBlock: 'clamp(2.5rem, 5vw, 4rem)',
        ...(maxWidth ? { maxWidth } : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
}
