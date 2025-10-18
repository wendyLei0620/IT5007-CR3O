import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "What file formats do you accept?",
      answer: "We accept STL, OBJ, 3MF, PLY, and other common 3D model formats. Our system automatically validates and optimizes your files for printing."
    },
    {
      question: "How long does printing take?",
      answer: "Printing time varies based on model complexity and size. Typically, small models take 2-6 hours, medium models 6-24 hours, and large complex models up to 48 hours. Plus 1-2 days for processing and quality control."
    },
    {
      question: "What materials do you offer?",
      answer: "We offer 15+ materials including PLA, ABS, PETG, TPU, Wood-fill, Metal-fill, Carbon Fiber, Resin, and specialty engineering plastics for professional applications."
    },
    {
      question: "How much does shipping cost?",
      answer: "Shipping costs vary by location and package size. Domestic shipping starts at $5.99, with free shipping on orders over $100. International shipping available starting at $19.99."
    },
    {
      question: "What's your quality guarantee?",
      answer: "We guarantee printing accuracy within ±0.1mm tolerance. If you're not satisfied with the quality, we'll reprint your model free of charge or provide a full refund."
    },
    {
      question: "How do I prepare my 3D model for printing?",
      answer: "Our AI system automatically optimizes most models, but for best results ensure your model is watertight, properly scaled, and has adequate wall thickness (min 0.8mm for most materials)."
    }
  ];

  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Frequently Asked Questions
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Get answers to the most common questions about our 3D printing services
          </p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800/50 hover:border-cyan-400/50 transition-colors duration-300"
            >
              <button
                className="w-full text-left p-6 focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white pr-8">
                    {faq.question}
                  </h3>
                  <div className="text-cyan-400">
                    {openIndex === index ? <ChevronUp /> : <ChevronDown />}
                  </div>
                </div>
              </button>
              {openIndex === index && (
                <div className="px-6 pb-6">
                  <p className="text-gray-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;