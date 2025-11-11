import React, { useEffect, useRef, useState } from "react";

type FAQItem = {
  question: string;
  answer: string;
};

const faqs: FAQItem[] = [
  {
    question: "What file formats do you accept?",
    answer:
      "We accept STL, OBJ, 3MF, PLY, and other common 3D model formats. Our system automatically validates and optimizes your files for printing.",
  },
  {
    question: "How long does printing take?",
    answer:
      "Printing time varies based on model complexity and size. Typically, small models take 2-6 hours, medium models 6-24 hours, and large complex models up to 48 hours. Plus 1-2 days for processing and quality control.",
  },
  {
    question: "What materials do you offer?",
    answer:
      "We offer 15+ materials including PLA, ABS, PETG, TPU, Wood-fill, Metal-fill, Carbon Fiber, Resin, and specialty engineering plastics for professional applications.",
  },
  {
    question: "How much does shipping cost?",
    answer:
      "Shipping costs vary by location and package size. Domestic shipping starts at $5.99, with free shipping on orders over $100. International shipping available starting at $19.99.",
  },
  {
    question: "What's your quality guarantee?",
    answer:
      "We guarantee printing accuracy within ±0.1mm tolerance. If you're not satisfied with the quality, we'll reprint your model free of charge or provide a full refund.",
  },
  {
    question: "How do I prepare my 3D model for printing?",
    answer:
      "Our AI system automatically optimizes most models, but for best results ensure your model is watertight, properly scaled, and has adequate wall thickness (min 0.8mm for most materials).",
  },
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const faqRef = useRef<HTMLDivElement | null>(null);
  const contentRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (faqRef.current && !faqRef.current.contains(event.target as Node)) {
        setOpenIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const onResize = () => setOpenIndex((prev) => prev);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const getHeight = (index: number) => {
    const el = contentRefs.current[index];
    return el ? `${el.scrollHeight}px` : "0px";
  };

  return (
    <section id="faq" className="py-16 bg-black text-white">
      <style>{`
        @keyframes rotation_9018 {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .faq-card {
          position: relative;
          overflow: hidden;
          background: #1a1a1a;
          border-radius: 12px;
          box-shadow: 0px 0px 3px 1px rgba(0, 0, 0, 0.5);
          transition: all 300ms ease;
        }

        .faq-card::before {
          opacity: 0;
          content: '';
          position: absolute;
          display: block;
          width: 200%;
          height: 200%;
          background: linear-gradient(45deg, transparent 30%, rgba(6, 182, 212, 0.8) 50%, rgba(255, 255, 255, 1) 65%, rgba(6, 182, 212, 0.8) 80%, transparent 100%);
          transition: opacity 300ms;
          animation: rotation_9018 4s infinite linear;
          animation-play-state: paused;
          z-index: 0;
          filter: blur(30px);
          top: -50%;
          left: -50%;
          pointer-events: none;
        }

        .faq-card:hover::before {
          opacity: 1;
          animation-play-state: running;
        }

        .faq-card button:hover::before {
          opacity: 1;
          animation-play-state: running;
        }

        .faq-card.open::before {
          opacity: 1;
          animation-play-state: running;
        }

        .faq-card::after {
          position: absolute;
          content: '';
          display: block;
          inset: 1px;
          background: #1a1a1a;
          border-radius: 11px;
          z-index: 1;
          pointer-events: none;
        }

        .faq-card-content {
          position: relative;
          z-index: 2;
          width: 100%;
        }
      `}</style>

      <div className="max-w-4xl mx-auto px-6" ref={faqRef}>
        <div className="text-center mb-8">
          <h2
            className="text-4xl font-bold mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            <span className="text-white">Frequently Asked Questions</span>
          </h2>
          <p
            className="text-gray-400 text-lg font-light"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Get answers to the most common questions about our 3D printing
            services
          </p>
        </div>

        <div className="space-y-6">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            return (
              <div key={index} className={`faq-card ${open ? 'open' : ''}`}>
                <div className="faq-card-content">
                  <button
                    className="w-full text-left p-6 focus:outline-none"
                    onClick={() => setOpenIndex(open ? null : index)}
                    aria-expanded={open}
                    aria-controls={`faq-content-${index}`}
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <h3
                      className="text-lg font-semibold text-white hover:text-cyan-400 transition-colors flex-1"
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                      }}
                    >
                      {faq.question}
                    </h3>

                    <div
                      className={`transition-transform duration-300 flex-shrink-0 ${
                        open ? "rotate-180" : ""
                      }`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        role="img"
                        aria-label="Toggle"
                        className="text-white"
                      >
                        <path
                          d="M6 9 L12 15 L18 9"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </button>

                  <div
                    id={`faq-content-${index}`}
                    ref={(el: HTMLDivElement | null) => {
                      contentRefs.current[index] = el;
                    }}
                    className="overflow-hidden"
                    style={{
                      height: open ? getHeight(index) : "0px",
                      transition: "height 300ms ease",
                    }}
                  >
                    <div
                      className="px-6 pb-6"
                      style={{
                        opacity: open ? 1 : 0,
                        transition: "opacity 200ms ease 50ms",
                      }}
                    >
                      <p
                        className="text-gray-300 leading-relaxed font-light"
                        style={{
                          fontFamily: "'Space Grotesk', sans-serif",
                        }}
                      >
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;