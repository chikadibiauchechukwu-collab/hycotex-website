import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/brand/Logo';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFound({ message = 'The page you are looking for does not exist or has moved.' }: { message?: string }) {
  useDocumentTitle('Page not found');
  return (
    <section className="relative overflow-hidden bg-graphite-950 bg-blueprint text-white">
      <Container className="flex min-h-[80vh] flex-col items-center justify-center py-24 pt-36 text-center sm:pt-40">
        <LogoMark tone="light" className="h-16 w-16" />
        <p className="mt-8 font-display text-8xl font-extrabold tracking-tight text-teal-400">404</p>
        <h1 className="mt-2 text-3xl font-bold !text-white">Page not found</h1>
        <p className="mt-4 max-w-md text-charcoal-200">{message}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/" size="lg">
            Back to home
          </Button>
          <Button to="/products" variant="outlineLight" size="lg">
            Browse machinery
          </Button>
        </div>
      </Container>
    </section>
  );
}
