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
    <section className="h-screen bg-black text-white">
      <div className="h-full flex flex-col items-center justify-center">
        <div className="max-w-4xl mx-auto px-6 w-full" ref={faqRef}>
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
                <article
                  key={index}
                  className="relative bg-gray-900/60 border border-gray-700 rounded-lg overflow-visible"
                >
                  <div className="p-0">
                    <button
                      className="w-full text-left p-6 relative group focus:outline-none"
                      onClick={() => setOpenIndex(open ? null : index)}
                      aria-expanded={open}
                      aria-controls={`faq-content-${index}`}
                    >
                      <div className="flex items-center justify-between">
                        <h3
                          className="text-lg font-semibold text-white group-hover:text-gray-200"
                          style={{
                            fontFamily: "'Space Grotesk', sans-serif",
                          }}
                        >
                          {faq.question}
                        </h3>

                        {/* 右侧三角：现在完全位于卡片内部（button 内），不在外面。
                            当卡片展开时我们不渲染它（即瞬间消失，不使用淡出）。
                            当卡片收起时才渲染它（立即可见）。
                        */}
                        <div
                            className={`transition-transform duration-300 ${
                              open ? "rotate-180" : ""
                            }`}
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
                      </div>
                    </button>

                    {/* 使用 scrollHeight 做高度过渡，展开时推动下方内容 */}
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
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;