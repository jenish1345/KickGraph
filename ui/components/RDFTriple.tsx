"use client";

import { motion } from "framer-motion";

interface Props {
  subject:       string
  predicate:     string
  object:        string
  delay?:        number
  subjectColor?: string
  objectColor?:  string
}

// visually represents one RDF triple: Subject --predicate--> Object
export default function RDFTriple({
  subject,
  predicate,
  object,
  delay        = 0,
  subjectColor = "#3B82F6",
  objectColor  = "#0D9488",
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      viewport={{ once: true }}
      className="flex items-center gap-3 flex-wrap"
    >
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="px-3 py-1.5 rounded-lg text-sm font-mono font-medium border"
        style={{
          borderColor: subjectColor + "50",
          background:  subjectColor + "18",
          color:       subjectColor,
        }}
      >
        {subject}
      </motion.div>

      {/* arrow connector with predicate label */}
      <div className="flex items-center gap-1.5">
        <div className="w-8 h-px bg-text-secondary/30" />
        <span className="text-xs font-mono text-accent-transfer px-2 py-0.5 rounded bg-accent-transfer/10 border border-accent-transfer/20">
          {predicate}
        </span>
        <div className="w-4 h-px bg-text-secondary/30" />
        <span className="text-text-secondary/50 text-sm">→</span>
      </div>

      <motion.div
        whileHover={{ scale: 1.05 }}
        className="px-3 py-1.5 rounded-lg text-sm font-mono font-medium border"
        style={{
          borderColor: objectColor + "50",
          background:  objectColor + "18",
          color:       objectColor,
        }}
      >
        {object}
      </motion.div>
    </motion.div>
  );
}
