import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const metadata: Metadata = { title: "FAQ" };

const questions = [
  ["How do I order a cake?", "Choose a product and an available size in the shop. Add it to your cart, choose delivery details, and sign in to finish checkout."],
  ["Can I add a message?", "Yes. You can include cake wording and a greeting card from the product page. Use Edit in the cart to make changes before checkout."],
  ["Which timezone do delivery times use?", "Delivery dates and times are shown in Western Indonesia Time (WIB)."],
  ["Does checkout collect payment?", "This storefront is a recruitment test. Checkout records delivery details with the test service. It does not collect payment."],
];

export default function FaqPage() {
  return (
    <section className="faq-page page-gutter">
      <h1 className="section-title">Frequently Asked Questions</h1>
      <Accordion>
        {questions.map(([question, answer], index) => <AccordionItem key={question} value={"faq-" + index}><AccordionTrigger>{question}</AccordionTrigger><AccordionContent>{answer}</AccordionContent></AccordionItem>)}
      </Accordion>
    </section>
  );
}
