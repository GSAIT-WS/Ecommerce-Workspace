import { MessageSquare } from "lucide-react";
import Reveal from "@/components/motion/Reveal";

const FeedbackHighlights = ({ id }: { id?: string }) => {
  return (
    <section id={id} className="mb-10 scroll-mt-20" aria-labelledby="feedback-heading">
      <Reveal distance={12} amount={0.15}>
        <div className="mb-5 text-center">
          <h3
            id="feedback-heading"
            className="font-brand text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl"
          >
            Customer Reviews
          </h3>
          <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground sm:text-base">
            Customer feedback helps us keep improving every PURVITA product.
          </p>
        </div>
      </Reveal>

      <Reveal distance={12} amount={0.15} delay={0.05}>
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card/70 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <MessageSquare className="h-6 w-6 text-muted-foreground" aria-hidden />
          </div>
          <div>
            <p className="font-brand text-lg font-semibold text-foreground">No reviews yet</p>
            <p className="mt-1 font-body text-sm text-muted-foreground">
              Customer reviews will appear here once they are submitted.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default FeedbackHighlights;
