/** Animated pointing hand used in the first level's tutorial (decorative). */
export function TutorialHand() {
  return (
    <span
      aria-hidden="true"
      data-testid="tutorial-hand"
      className="pointer-events-none absolute -bottom-10 left-1/2 z-10 -translate-x-1/2 animate-bounce text-5xl drop-shadow"
    >
      👆
    </span>
  );
}
