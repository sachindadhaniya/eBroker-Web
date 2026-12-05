import {
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { FiMinusCircle, FiPlusCircle } from 'react-icons/fi'


const FaqItem = ({ faq, value }) => {

    return (
        <AccordionItem
            value={faq?.id}
            className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-card transition-shadow data-[state=open]:shadow-md"
        >
            <AccordionTrigger className="group flex w-full items-center justify-between gap-3 border-none px-5 py-4 text-start text-base font-semibold text-foreground transition-colors duration-300 hover:bg-muted/40 hover:no-underline data-[state=open]:bg-primary data-[state=open]:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="max-w-full overflow-hidden whitespace-normal break-words">{faq?.translated_question || faq?.question}</span>
                <FiPlusCircle size={22} className="shrink-0 group-data-[state=open]:hidden" />
                <FiMinusCircle size={22} className="shrink-0 group-data-[state=closed]:hidden" />
            </AccordionTrigger>
            <AccordionContent className="max-w-full overflow-hidden whitespace-normal break-words px-5 py-4 text-base font-medium leading-relaxed text-muted-foreground">
                {faq?.translated_answer || faq?.answer}
                {/* <div dangerouslySetInnerHTML={{ __html: faq?.answer }} /> */}
            </AccordionContent>
        </AccordionItem>
    )
}

export default FaqItem