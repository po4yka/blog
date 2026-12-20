import { useInView } from "@/hooks/useInView";
import { OperatorPanel } from "@/components/Terminal";
import { MotionProvider } from "@/components/MotionProvider";

interface ShellProps {
  delay?: number;
  windowTitle: string;
  children: (props: { inView: boolean }) => React.ReactNode;
}

/**
 * Shared scaffolding for MobileTerminal components.
 * Wraps MotionProvider + OperatorPanel + useInView into a single shell
 * so each terminal block only defines its unique content.
 */
export function Shell({
  delay = 0,
  windowTitle,
  children,
}: ShellProps) {
  const { ref, inView } = useInView(0.1);

  return (
    <MotionProvider>
      <section className="space-y-4">
        <OperatorPanel label={windowTitle} delay={delay + 0.05}>
          <div ref={ref}>{children({ inView })}</div>
        </OperatorPanel>
      </section>
    </MotionProvider>
  );
}
