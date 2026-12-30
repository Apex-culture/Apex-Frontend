import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

interface RichPostTextProps {
  text: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

interface TextSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

/**
 * Safely parses inline **bold** and *italic* formatting into native <Text> nodes.
 * 100% XSS-safe (no HTML injection) and works identically on iOS, Android, and Web.
 */
function parseInlineFormatting(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const regex = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('***') && token.endsWith('***')) {
      segments.push({ text: token.slice(3, -3), bold: true, italic: true });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ text: token.slice(2, -2), bold: true });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      segments.push({ text: token.slice(1, -1), italic: true });
    } else {
      segments.push({ text: token });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ text: input }];
}

export function RichPostText({ text, style, numberOfLines }: RichPostTextProps) {
  const segments = parseInlineFormatting(text);

  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {segments.map((seg, idx) => (
        <Text
          key={idx}
          style={[
            seg.bold ? { fontWeight: '700' } : undefined,
            seg.italic ? { fontStyle: 'italic' } : undefined,
          ]}
        >
          {seg.text}
        </Text>
      ))}
    </Text>
  );
}
