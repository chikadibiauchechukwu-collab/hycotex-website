import { MessageCircle, FileText } from 'lucide-react';
import { Container } from './Container';
import { Button } from './Button';
import { generalEnquiryLink } from '@/lib/whatsapp';

interface CtaBandProps {
  title?: string;
  text?: string;
}

export function CtaBand({
  title = 'Need equipment or engineering support?',
  text = 'Tell us what you need. We will respond with a quotation or confirm price and availability directly.',
}: CtaBandProps) {
  return (
    <section className="bg-charcoal-900 text-white">
      <Container className="flex flex-col items-start justify-between gap-8 py-14 md:flex-row md:items-center">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold !text-white sm:text-3xl">{title}</h2>
          <p className="mt-3 text-charcoal-200">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to="/quotation" size="lg">
            <FileText className="h-4 w-4" aria-hidden="true" /> Request a quotation
          </Button>
          <Button href={generalEnquiryLink} variant="outlineLight" size="lg">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp us
          </Button>
        </div>
      </Container>
    </section>
  );
}
